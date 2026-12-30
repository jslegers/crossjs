# Native Canvas backend

CrossJS keeps the browser-facing Canvas API and its Node adapter under
`src/web/canvas/`. This directory contains only the native node-canvas addon,
its Cairo/Pango build configuration, and native build helpers.

The native implementation is based on [node-canvas](https://github.com/Automattic/node-canvas)
3.2.5. The upstream MIT license and attribution are retained in `LICENSE`.

## Build

Requires a C++ compiler, Python 3, `pkg-config`, and Cairo/Pango development
libraries. On Debian or Ubuntu:

```sh
sudo apt-get install build-essential pkg-config libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
npm run build:canvas
```

On macOS: `brew install pkg-config cairo pango libpng jpeg giflib librsvg`.

The resulting addon links to the system Cairo libraries, which must also be
available at runtime. The JavaScript adapter loads this addon when present and
otherwise leaves the software Canvas fallback available.
