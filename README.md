# Silko browser build

## Launch

After uploading the files in this archive to the **root** of `Azurli4/Silko` on the `main` branch, open:

`https://cdn.jsdelivr.net/gh/Azurli4/Silko@main/index.svg`

The `index.svg` file is the main launcher: it loads every companion file, registers the service worker, and opens the app (open `index.svg` on the CDN instead, since jsDelivr serves `.html` as plain text).

## Important CDN detail

The trailing-slash URL `https://cdn.jsdelivr.net/gh/Azurli4/Silko@main/` is a jsDelivr directory listing, not a website root that automatically selects `index.html`. Open the direct `index.html` file URL above. A mirror entry is available at `https://gcore.jsdelivr.net/gh/Azurli4/Silko@main/index.html`.

## Browser loading

The app loads its companion HTML, CSS, JavaScript, and image assets with normal HTTPS browser requests. It does not need to save or extract the project files onto the visitor's device. Keep all files from this archive together in the same repository directory.

Build cache version: `20261218-4`.

## Enhanced build

- Shared frosted-glass surfaces across the browser shell and Games app.
- A consistent ringed-planet Silko mark and matching favicon.
- Game progress stored locally per game; save export/import is available in Games settings for supported local and session storage entries.
- Game catalogue responses and recently fetched game documents/resources can be cached for improved reload reliability.
- Resource loading tries the configured proxy and then a direct request when permitted; cached copies may be used when available. Games can also use their local/direct launch path when proxy loading fails.
- The warning overlay uses the requested “Gooner Detected” label and an updated siren.

Offline availability depends on whether a game's document and required resources were previously cached. Some games still require an internet connection or may reject embedding. Browser storage can also be cleared by the browser or device.


## Local Wisp proxy

Silko is configured to use this Wisp WebSocket endpoint as its only Wisp server:

`ws://127.0.0.1:8080/`

Start your Wisp server on the same device that is running the browser, listening on port `8080` at the root path. `127.0.0.1` always refers to the device running the browser, not a remote hosting server. If Wisp is unavailable, the browser proxy reports the connection failure and Games can still attempt their cached or direct/local launch paths.
