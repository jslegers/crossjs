# Vendored node-canvas

[node-canvas](https://github.com/Automattic/node-canvas) 3.2.5 (MIT, see `LICENSE`):
`index.js`, `binding.gyp`, `lib/`, `src/` and `util/`. Node.js only.

Changes from upstream:

- `lib/DOMMatrix.js` comes from the newer upstream master, which fixes `m24` being reported as `m23`.
- `lib/bindings.js` also loads `prebuilds/<platform>-<arch>/canvas.node`.
- `package.json` is reduced to a version and module type; `build.cjs` is added.

## Build

Needs a C++ compiler, Python 3, `pkg-config` and the Cairo libraries. On Debian or Ubuntu:

```sh
sudo apt-get install build-essential pkg-config libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
npm run build:canvas
```

On macOS: `brew install pkg-config cairo pango libpng jpeg giflib librsvg`.

A binary links to the system's Cairo libraries, so they must also be present where it runs.
