# ZüriPano street scene

The myopia and hyperopia demonstrations use `Gubelstrasse- s004`, a photographed street in Zürich. The PaGeR authors released the aligned panorama, metric distance and validity mask as part of ZüriPano. They captured the source with a Leica RTC360 laser scanner. The released panorama and both data channels measure 4096 × 2048 pixels. [ZüriPano dataset and license](https://huggingface.co/datasets/prs-eth/ZuriPano) · [PaGeR research project](https://pager360.github.io/)

## Attribution and derivatives

ZüriPano by Vukašin Božić, Isidora Slavković, Dominik Narnhofer, Nando Metzger, Denis Rozumny, Konrad Schindler, and Nikolai Kalischek. The photo and depth derivatives are licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). EYECON applies a perspective reprojection, a slight contrast and colour adjustment to the RGB, and WebP compression. The depth export encodes reciprocal distance and preserves unknown samples from the source mask.

| Project asset | Dimensions | Use |
| --- | --- | --- |
| `street-depth-1280.webp` | 1280 × 720 | Responsive photograph |
| `street-depth-1760.webp` | 1760 × 990 | Full prepared rectilinear photograph |
| `street-depth-inverse.png` | 1760 × 990 | Registered inverse-distance and validity map, lossless RGB |

The preparation script reads a single row from the pinned Parquet shard and projects all channels using the same camera rays. The rectilinear horizontal field is 106°, the yaw is 0.416 turns relative to the panorama’s left edge, and camera pitch is 7° downward. RGB uses bilinear interpolation and the smaller photo uses Lanczos downsampling. Depth and validity use the same nearest source pixel. The distinct widths describe the prepared image, whose field is narrower than the full 4K equirectangular source. The local simulator keeps the same photographic frame throughout comparison. [Pinned source shard](https://huggingface.co/datasets/prs-eth/ZuriPano/blob/cecf270f8b9b1b6cb620a3769adf61ae81c56d66/data/test-00002-of-00005.parquet) · [Preparation script](../scripts/prepare-street-depth.py)

## Encoding and verification

The dataset decodes from an unsigned 16-bit depth sample multiplied by `200 / 65535` metres. The derivative stores `round(255 / distanceMetres)` in red, `255` for valid and `0` for unknown in green, and zero in blue. On valid pixels the red channel divided by 255 is an estimate of inverse metres to within half a quantization step. Samples marked unknown carry zero red and green. Leaving unknown pixels outside the depth transform preserves the difference between an observed far surface and a missing return.

The input shard SHA-256 was `178fcb4163b816df629370a3bda084cf8a0d45997459f588f4672e3126b00f66`, matching the published source. The prepared view has 66.21% measured-valid pixels. Their minimum, 10th, 50th, 90th and maximum distances were 2.316 m, 2.768 m, 4.501 m, 34.479 m and 140.554 m, respectively. The visible field contains a curb and scooter in the foreground, a long street sightline and a distant building. View coordinates are zero-based from the upper left.

| Pixel `(x, y)` | Source distance | Encoded red | Encoded green |
| --- | ---: | ---: | ---: |
| `(760, 769)` | 3.3600 m | 76 | 255 |
| `(770, 587)` | 6.2898 m | 41 | 255 |
| `(880, 252)` | 22.3270 m | 11 | 255 |
| `(648, 410)` | Unknown | 0 | 0 |

The projected RGB and validity map were visually inspected against each other. Sky, glass and some thin object boundaries contain no reliable return. Measurements constrain the scene geometry. Appearance also depends on the authored optical kernel, selected focus example, display and observer.
