// Browser routes for Silko. index.html is the real application entry point.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate') return;
  if (request.headers.get('X-Silko-Internal') === '1') return;

  const url = new URL(request.url);
  const base = new URL(self.registration.scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const relative = url.pathname.slice(base.pathname.length).replace(/^\/+|\/+$/g, '');

  // CDNs such as jsDelivr serve .html as text/plain. Re-serve the app page as text/html
  // so it renders; index.svg registers this worker before navigating here.
  if (relative === 'index.html') {
    event.stopImmediatePropagation();
    const pageRequest = new Request(url.href, {
      method: 'GET',
      headers: { 'X-Silko-Internal': '1' },
      cache: 'no-cache',
      credentials: 'same-origin'
    });
    return event.respondWith(fetch(pageRequest).then(response => {
      if (!response.ok) return response;
      const headers = new Headers(response.headers);
      headers.set('Content-Type', 'text/html; charset=utf-8');
      headers.delete('content-length');
      headers.delete('content-encoding');
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }));
  }

  // index.svg is the launcher: it must load itself so it can prepare this worker.
  if (relative === 'index.svg') return;

  const rootRoute = relative === '';
  const gamesRoute = relative === 'g' || /^games\/[A-Za-z0-9_.-]+$/.test(relative);
  if (!rootRoute && !gamesRoute) return;
  event.stopImmediatePropagation();

  if (rootRoute) {
    const target = new URL('index.html', base);
    target.search = url.search;
    target.hash = url.hash;
    return event.respondWith(Response.redirect(target.href, 302));
  }

  const gameMatch = relative.match(/^games\/([A-Za-z0-9_.-]+)$/);
  if (gameMatch) {
    const target = new URL('index.html', base);
    target.searchParams.set('p', 'g');
    target.searchParams.set('id', gameMatch[1]);
    return event.respondWith(Response.redirect(target.href, 302));
  }

  // /g?embed=1 is the private Game Stash document request inside the shell.
  if (url.searchParams.get('embed') !== '1') {
    const target = new URL('index.html', base);
    target.searchParams.set('p', 'g');
    const id = url.searchParams.get('id');
    if (id) target.searchParams.set('id', id);
    return event.respondWith(Response.redirect(target.href, 302));
  }

  const appFile = new URL('games-app.html', base);
  appFile.searchParams.set('__silko_internal', '1');
  const internalRequest = new Request(appFile.href, {
    method: 'GET',
    headers: { 'X-Silko-Internal': '1' },
    cache: 'no-store',
    credentials: 'same-origin'
  });
  return event.respondWith(fetch(internalRequest).then(response => {
    if (!response.ok) return response;
    const headers = new Headers(response.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.delete('content-length');
    headers.delete('content-encoding');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }));
});
