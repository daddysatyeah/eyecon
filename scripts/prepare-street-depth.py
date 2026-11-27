"""Reproduce EYECON's CC BY 4.0 ZüriPano street photo and depth-map derivatives."""

import argparse
import hashlib
import io
import json
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
from PIL import Image, ImageEnhance


CAPTURE = 'Gubelstrasse- s004'
PANORAMA_SIZE = (4096, 2048)
STREET_SIZE = (1760, 990)
YAW_TURN = 0.416
PITCH_DEGREES = -7
HORIZONTAL_FOV = 106
DEPTH_SCALE_METERS = 200 / 65535
MAX_INVERSE_METERS = 1.0


def load_capture(source):
    file = parquet.ParquetFile(source)
    for batch in file.iter_batches(batch_size=4, columns=['id', 'rgb', 'depth', 'mask']):
        for row in batch.to_pylist():
            if row['id'] == CAPTURE:
                return {
                    channel: Image.open(io.BytesIO(row[channel]['bytes']))
                    for channel in ('rgb', 'depth', 'mask')
                }
    raise ValueError(f'{CAPTURE} missing from source shard')


def panorama_coordinates():
    width, height = STREET_SIZE
    panorama_width, panorama_height = PANORAMA_SIZE
    half_width = np.tan(np.radians(HORIZONTAL_FOV / 2))
    x, y = np.meshgrid(
        ((np.arange(width) + 0.5) / width * 2 - 1) * half_width,
        (1 - (np.arange(height) + 0.5) / height * 2) * half_width * height / width,
    )
    pitch = np.radians(PITCH_DEGREES)
    direction_y = np.cos(pitch) * y + np.sin(pitch)
    direction_z = -np.sin(pitch) * y + np.cos(pitch)
    longitude = YAW_TURN + np.arctan2(x, direction_z) / (2 * np.pi)
    latitude = np.arctan2(direction_y, np.hypot(x, direction_z)) / np.pi
    return (longitude % 1) * panorama_width - 0.5, (0.5 - latitude) * panorama_height - 0.5


def bilinear_rgb(image, u, v):
    x = np.floor(u).astype(int)
    y = np.floor(v).astype(int)
    weight_x = (u - x)[..., None]
    weight_y = (v - y)[..., None]
    width, height = PANORAMA_SIZE
    left, right = x % width, (x + 1) % width
    top, bottom = np.clip(y, 0, height - 1), np.clip(y + 1, 0, height - 1)
    rgb = np.asarray(image.convert('RGB'))
    upper = rgb[top, left] * (1 - weight_x) + rgb[top, right] * weight_x
    lower = rgb[bottom, left] * (1 - weight_x) + rgb[bottom, right] * weight_x
    return Image.fromarray(np.rint(upper * (1 - weight_y) + lower * weight_y).astype(np.uint8))


def depth_map(depth, mask, u, v):
    width, height = PANORAMA_SIZE
    x = np.rint(u).astype(int) % width
    y = np.clip(np.rint(v).astype(int), 0, height - 1)
    measured = np.asarray(depth, dtype=np.float64)[y, x] * DEPTH_SCALE_METERS
    valid = (np.asarray(mask)[y, x] != 0) & (measured > 0)
    inverse = np.zeros_like(measured)
    np.divide(1.0, measured, out=inverse, where=valid)
    if np.max(inverse) > MAX_INVERSE_METERS:
        raise ValueError('A valid sample exceeds the inverse-depth encoding range')

    encoded = np.zeros((*valid.shape, 3), dtype=np.uint8)
    encoded[..., 0] = np.rint(inverse * 255 / MAX_INVERSE_METERS).astype(np.uint8)
    encoded[..., 1] = np.where(valid, 255, 0).astype(np.uint8)
    return measured, valid, encoded


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Pinned ZüriPano test parquet shard 00002 of 00005')
    parser.add_argument('output', type=Path, help='Target directory, normally public/media')
    args = parser.parse_args()
    capture = load_capture(args.source)
    if any(image.size != PANORAMA_SIZE for image in capture.values()):
        raise ValueError('Unexpected capture dimensions')
    if capture['depth'].mode not in {'I;16', 'I'}:
        raise ValueError('Expected lossless 16-bit metric depth from the source dataset')
    u, v = panorama_coordinates()
    rgb = bilinear_rgb(capture['rgb'], u, v)
    rgb = ImageEnhance.Color(ImageEnhance.Contrast(rgb).enhance(1.05)).enhance(1.035)
    measured, valid, encoded = depth_map(capture['depth'], capture['mask'], u, v)

    args.output.mkdir(parents=True, exist_ok=True)
    for width in (1280, STREET_SIZE[0]):
        height = round(width * STREET_SIZE[1] / STREET_SIZE[0])
        variant = rgb if rgb.size == (width, height) else rgb.resize((width, height), Image.Resampling.LANCZOS)
        variant.save(args.output / f'street-depth-{width}.webp', quality=92, method=6)
    Image.fromarray(encoded).save(args.output / 'street-depth-inverse.png', optimize=True)

    samples = [(760, 769), (770, 587), (648, 410), (880, 252), (1300, 263), (20, 12)]
    print(json.dumps({
        'capture': CAPTURE,
        'sourceSHA256': hashlib.file_digest(args.source.open('rb'), 'sha256').hexdigest(),
        'validFraction': float(valid.mean()),
        'metrePercentiles': np.percentile(measured[valid], [0, 10, 50, 90, 100]).tolist(),
        'samples': [
            {'x': x, 'y': y, 'measuredMetres': round(float(measured[y, x]), 4) if valid[y, x] else None,
             'redByte': int(encoded[y, x, 0]), 'validByte': int(encoded[y, x, 1])}
            for x, y in samples
        ],
    }, indent=2))


if __name__ == '__main__':
    main()
