/* Generated build constants precede this worker. */
const scope = new URL(self.registration.scope);
const prefix = `eyecon:${scope.pathname}:`;
const shellName = `${prefix}shell-${BUILD_VERSION}`;
const mediaName = `${prefix}visited-images`;
const audioName = `${prefix}visited-audio`;
const shellUrls = new Set(SHELL_FILES.map(path => new URL(path, scope).href));
const lazyUrls = new Set(LAZY_FILES.map(path => new URL(path, scope).href));
const indexUrl = new URL('index.html', scope);
const pendingAudio = new Map();

self.addEventListener('install', event => {
  const fresh = [...shellUrls].map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(shellName).then(cache => cache.addAll(fresh)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(`${prefix}shell-`) && name !== shellName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function remember(cacheName, request, response, limit) {
  if (!response.ok || response.status !== 200 || response.type === 'opaque') return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map(key => cache.delete(key)));
}

async function imageResponse(request) {
  const stored = await (await caches.open(mediaName)).match(request);
  if (stored) return stored;
  const response = await fetch(request);
  try { await remember(mediaName, request, response.clone(), 72); } catch { /* Browser storage may be full. */ }
  return response;
}

function retainAudio(url) {
  if (!pendingAudio.has(url)) {
    pendingAudio.set(url, (async () => {
      try {
        if (await (await caches.open(audioName)).match(url)) return;
        await remember(audioName, url, await fetch(url), 24);
      } catch { /* Playback can continue when offline storage is unavailable. */ }
      finally { pendingAudio.delete(url); }
    })());
  }
  return pendingAudio.get(url);
}

async function audioResponse(event) {
  const request = event.request;
  const stored = await (await caches.open(audioName)).match(request.url);
  const range = request.headers.get('range');
  if (!stored) {
    if (!range) {
      const response = await fetch(request);
      try { await remember(audioName, request.url, response.clone(), 24); } catch { /* Cache storage is optional. */ }
      return response;
    }
    return fetch(request);
  }
  if (!range) return stored;
  const whole = await stored.blob();
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${whole.size}` } });
  const start = match[1] ? Number(match[1]) : Math.max(0, whole.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(whole.size - 1, Number(match[2])) : whole.size - 1;
  if (start >= whole.size || end < start) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${whole.size}` } });
  const body = whole.slice(start, end + 1, whole.type || 'audio/mp4');
  return new Response(body, { status: 206, headers: {
    'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${whole.size}`, 'Content-Length': String(body.size), 'Content-Type': body.type,
  } });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (request.mode === 'navigate' && [scope.pathname, indexUrl.pathname].includes(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await (await caches.open(shellName)).match(indexUrl)) ??
      new Response('EYECON is unavailable offline until the app has loaded once.', { status: 503 })));
  } else if (url.pathname.startsWith(`${scope.pathname}media/audio/`) && url.pathname.endsWith('.m4a')) {
    if (request.headers.has('range')) event.waitUntil(retainAudio(url.href));
    event.respondWith(audioResponse(event));
  } else if (url.pathname.startsWith(`${scope.pathname}media/`)) {
    event.respondWith(imageResponse(request));
  } else if (shellUrls.has(url.href)) {
    // The hashed public files are identical for every request origin. A module's
    // Origin header can differ from the request made by cache.addAll at install.
    event.respondWith((async () => (await (await caches.open(shellName)).match(url.href, { ignoreVary: true })) ?? fetch(request))());
  } else if (lazyUrls.has(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(shellName);
      const stored = await cache.match(request.url, { ignoreVary: true });
      if (stored) return stored;
      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(request, response.clone()); } catch { /* Decoding still works without offline storage. */ }
      }
      return response;
    })());
  }
});
