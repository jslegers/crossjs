# Ecosystem research baseline — evidence pass 1

**As of:** 2027-01-01. **Status:** partial evidence baseline, not a final ranking or compatibility commitment.

## Findings

1. **Cross-language reach:** the 2026 Stack Overflow Developer Survey reports JavaScript 62.0%, Python 58.0%, TypeScript 43.8%, C++ 24.3% and PHP 17.7% among 14,099 respondents. This is self-reported developer activity, not installed-base share or package demand.
2. **TypeScript momentum:** GitHub Octoverse 2025 reports TypeScript first by monthly contributor count in August 2025 (+66% YoY); Python +48% and JavaScript +24.79%. This supports first-class TypeScript contracts, but is not a production-use measure.
3. **Scientific Python:** a 2026 Probabl analysis reports more than 2 billion scikit-learn PyPI downloads in the prior year (+93% YoY) and rising download growth across a selected 40-package data-science sample. The authors explicitly state that correlation with AI coding-agent adoption is not causation.
4. **Geospatial:** the 2025 GDAL user survey (592 responses) reports Python as the most common way to use GDAL, roughly split between direct bindings and higher-level packages such as Shapely, Rasterio and GeoPandas. It reports increasing GeoParquet adoption and substantial expected future Zarr use. This supports prioritizing format and Python-ecosystem interoperability, not just geometry algorithms or rendering.
5. **Download metrics are hazardous:** PyPI's own 2026 notice says downloads are not a popularity metric and records a permanent measurement discontinuity on 2026-08-24, when metadata requests stopped counting.
6. **PHP is an integration ecosystem:** Packagist evidence for GeoPHP and Brick Geo shows a comparatively small PHP geometry-library landscape. GeoPHP wraps GEOS for extended operations and its maintainers are seeking co-maintainers. Composer cumulative installs are not active users.
7. **C/C++ matters as infrastructure:** C++ (24.3%) and C (21.8%) appear in the 2026 language survey; GDAL, GEOS, PROJ, Eigen, Arrow, VTK and OpenCV are important native foundations. Category-specific native package evidence remains incomplete.

## Evidence table

| Area | Evidence | Interpretation and limitation |
|---|---|---|
| Language reach | Stack Overflow 2026, n=14,099: JS 62.0%, Python 58.0%, TS 43.8%, C++ 24.3%, C 21.8%, PHP 17.7% | Self-selected developer survey; not production footprint |
| GitHub momentum | Octoverse 2025: TS +66%, Python +48%, JS +24.79% monthly contributors YoY | GitHub activity only |
| Scientific Python | Probabl (2026-07-21): scikit-learn >2B PyPI downloads in prior year, +93% YoY | Downloads, not unique users; other indexes omitted |
| Geospatial | GDAL survey, 592 respondents; Python dominant usage route; GeoParquet/Zarr future interest | Community survey with experienced-user bias |
| PyPI methodology | Official 2026-08-31 correction; metadata requests excluded from 2026-08-24 | Split historical series at break; never infer users from downloads |
| JS mapping | npm package pages expose dependents/downloads for OpenLayers, Cesium, MapLibre | Metrics differ by field/window and are not directly rankable |
| PHP geospatial | Packagist GeoPHP and Brick Geo package records | Cumulative installs, small denominator and maintainer-health caveats |

## Historical relevance — preliminary qualitative view

- **GDAL/OGR, PROJ, GEOS, PostGIS and QGIS:** durable foundations for formats, CRS operations, topology, spatial databases and desktop GIS. Their importance is not captured by JavaScript downloads.
- **NumPy, SciPy and pandas:** foundational scientific Python interfaces with extensive downstream reach; high-value compatibility targets for data, GIS and ML workflows.
- **PyTorch, TensorFlow, scikit-learn and JAX:** distinct ML roles, not interchangeable APIs. Initial scope should favor tensor/data interchange and selected workflows over full training-framework parity.
- **CesiumJS, OpenLayers, Leaflet and MapLibre GL JS:** different workflows (3D globe, GIS-rich maps, lightweight maps, vector-tile rendering); keep separate profiles.
- **LuciadRIA:** enterprise GIS relevance should be assessed through workflows, migration leverage and lawful documentation access, not public download metrics.
- **PHP:** assess via Composer dependents/releases, native-extension/service dependencies and shared formats rather than assuming a Python-like library market.

## Current research queue (not ranked top-N)

- Numerical/data: NumPy, pandas, SciPy, Apache Arrow, Polars, DuckDB.
- ML: scikit-learn, PyTorch, TensorFlow, JAX, ONNX Runtime/ONNX, Transformers.js.
- GIS foundations: GDAL/OGR, PROJ, GEOS, PostGIS, GeoPandas, Shapely, Rasterio.
- Web geospatial: CesiumJS, OpenLayers, Leaflet, MapLibre GL JS, deck.gl, Turf.js, LuciadRIA.
- Visualization: VTK, Three.js, D3, Plotly.
- Runtime/interchange: ECMAScript, Node.js, Web APIs, WebAssembly, WebGPU, Arrow C Data Interface, Parquet, Zarr.

This is a research queue, not a final top-five/top-ten ranking and not a 1.0.0 implementation commitment.

## Future outlook hypotheses

| Hypothesis | Signal | Confidence |
|---|---|---|
| TypeScript contracts grow in strategic importance | GitHub contributor lead and survey use | Medium-high |
| Scientific Python compatibility demand keeps growing | PyPI growth analysis; causality unresolved | Medium |
| Columnar/geospatial interchange gains importance | GDAL survey reports rising GeoParquet and expected Zarr | Medium-high |
| Browser GPU and WASM become important bridges | Standards and cross-domain demand; production adoption data missing | Medium-low |
| PHP is mainly an integration target for CrossJS | Language reach and sparse PHP GIS packages | Low-medium |
| Native C/C++ remains critical below high-level APIs | Native geospatial/scientific dependency stack | High for infrastructure role, not ranking |

These are 2–3 year hypotheses, not predictions. A five-year forecast needs additional hardware, standards, browser-support and project-governance evidence.

## Measurement protocol learned

1. Never combine developer-survey percentages, GitHub contributors, downloads, dependents, cumulative installs and website fingerprints into one score.
2. Record metric, population, denominator, date window, platform/index, publisher, method, caveats and confidence.
3. Keep developer reach, package activity and production/deployment footprint separate.
4. Split PyPI time series at 2026-08-24.
5. For native C/C++, include system package managers, downstream bindings and service dependencies.
6. Treat missing evidence as unknown/null, not zero.
7. Use public API/workflow evidence and lawful access for commercial APIs such as LuciadRIA.

## Evidence gaps

- Reproducible registry snapshots for npm, PyPI, Packagist and Conan/vcpkg.
- Native C/C++ distribution evidence for GDAL, GEOS, PROJ, Eigen, Arrow, VTK and OpenCV.
- R and Julia ecosystem relevance.
- Production GIS deployment evidence beyond developer surveys.
- Historical release timelines, bus factor, contributor concentration, security response and governance.
- Commercial GIS adoption and lawful documentation coverage.
- Real production WebGPU/WASM usage.

## Sources

- Stack Overflow Developer Survey 2026: https://survey.stackoverflow.co/2026/technology/data/languages
- GitHub Octoverse 2025: https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/
- GDAL 2025 user survey: https://gdal.org/en/stable/community/user_survey_2025.html
- Probabl, scikit-learn downloads analysis (2026-07-21): https://probabl.substack.com/p/data-deep-dive-1-scikit-learn-was
- PyPI official download-count correction (2026-08-31): https://blog.pypi.org/posts/2026-08-31-download-counts/
- Python Packaging User Guide: https://packaging.python.org/en/latest/guides/analyzing-pypi-package-downloads/
- npm: https://www.npmjs.com/package/ol ; https://www.npmjs.com/package/cesium ; https://www.npmjs.com/package/maplibre-gl
- Packagist: https://packagist.org/packages/itamair/geophp ; https://packagist.org/packages/brick/geo

**Caveat:** the sources have different populations, methods and dates. They must not be summed into a unified popularity index. This report is a dated research baseline, not a release decision.
