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


## Evidence pass 2 — R, Julia, native C/C++, PHP and ML

This pass broadens the evidence beyond the Python/JavaScript/GIS baseline. It adds several useful signals, but does not support a single cross-ecosystem ranking.

1. **R and Julia reach:** the 2026 Stack Overflow survey records R at 4.5% and Julia at 1.5% of respondents reporting extensive work in the prior year (n=14,099). These figures are broad developer-survey reach, not specialist adoption or production footprint.
2. **R package concentration:** R Observatory reports that the top 1% of CRAN packages account for 73.8% of downloads in its rolling 30-day view; the median package has 496 downloads. Its measurement is from one widely used CRAN mirror and includes automated and mirror traffic. This is evidence of a highly skewed observed distribution, not a count of users or package quality.
3. **Native C++ libraries and dependency reality:** the JetBrains State of C++ 2025 survey (1,800 respondents) reports Boost 32%, Qt 28%, OpenCV 24%, OpenSSL 20%, zlib 17%, libcurl 15% and TensorFlow 15% among libraries used. For dependency acquisition, 36% use a system package manager and 35% include source in their build; only 11% report vcpkg and 6% Conan. Registry-only package metrics therefore materially undercount native-library usage. The survey has potential JetBrains-user skew and multiple selections.
4. **PHP workload profile:** the 2026 PhpStorm/PHP Foundation survey of approximately 6,500 PHP developers reports application logic (76%), API/service integration (68%), providing APIs/services (65%), libraries/frameworks (44%) and data processing/analytics (25%). This refines the earlier PHP hypothesis: PHP is not merely a format adapter ecosystem; API/service integration is a major practical interoperability route, while its numerical/data-science library footprint still needs separate evidence.
5. **Computer-vision ML frameworks:** the Edge AI and Vision Alliance 2026 survey chart reports PyTorch 67%, TensorFlow 46%, Ultralytics YOLO 25%, Hugging Face 22%, Keras 19%, OpenCV DNN 17% and JAX 4% for designing, training or fine-tuning neural networks. This is a specialized computer-vision/physical-AI product-developer population, not the whole ML market; the chart extract does not expose its denominator.

### Updated interpretation

- R deserves a distinct compatibility profile for statistical computing and data-frame workflows despite lower general-survey reach than JavaScript/Python.
- Julia is a plausible specialist numerical-computing target, but current evidence is too thin to rank its package ecosystem or forecast adoption. Do not equate its 1.5% general survey reach with its value in numerical/HPC niches.
- Native C/C++ integration should be assessed through system package managers, source-vendoring, compiler/build matrices, bindings and downstream products—not just Conan/vcpkg counts.
- PHP interoperability should emphasize JSON/HTTP APIs, database and service boundaries, serialization and shared geospatial/data formats; investigate numerical packages separately before asserting low value.
- ML compatibility priorities should be workflow-specific: tensor interchange, model formats, preprocessing, inference and computer-vision pipelines are more realistic comparison units than treating frameworks as interchangeable APIs.

### Remaining evidence gaps after pass 2

- Julia package registry activity, dependency graph health, release cadence and downstream use.
- CRAN evidence across additional mirrors and production deployment/use beyond download counts.
- Native C/C++ production footprint across Linux distributions, Homebrew, vcpkg, Conan, system images and vendored source.
- Broader ML adoption evidence across research, enterprise training, inference, edge deployment and model interchange.
- Production GIS deployment evidence, historical project-health timelines, commercial GIS adoption and real production WebGPU/WASM usage.

### Additional sources

- Stack Overflow Developer Survey 2026 language data: https://survey.stackoverflow.co/2026/technology/data
- R Observatory CRAN usage view: https://observe.rstats.dev/insights/use?channel=cran&eco=cran
- JetBrains, State of C++ 2025 (n=1,800): https://lp.jetbrains.com/the-state-of-cpp-2025/
- JetBrains / The PHP Foundation, State of PHP 2026 (approximately 6,500 respondents): https://lp.jetbrains.com/the-state-of-php-2026/
- Edge AI and Vision Alliance, Computer Vision and Physical AI Developer Survey 2026: https://www.edge-ai-vision.com/wp-content/uploads/2026/12/Edge_AI_and_Vision_Alliance_Member_Briefing_20261201_FINAL.pdf



## Evidence pass 3 — Julia, native distribution, production GIS and ML inference

This pass adds ecosystem infrastructure and documented deployment evidence. These sources answer different questions and must remain distinct from survey reach or package-download counts.

1. **Julia package ecosystem breadth:** the Julia project reports more than 12,000 registered packages and more than 100 million cumulative Julia downloads. These are official project headline figures, not unique users, active installations or package health. More importantly, Julia package-server maintainers describe public daily telemetry rollups by package UUID, client type, region, date, resource type and status, covering the previous year. This offers a better path for a future package-activity analysis, subject to checking log recency and interpreting requests cautiously.
2. **Native C/C++ registry coverage:** Microsoft's vcpkg May 2026 registry snapshot lists 2,824 curated ports and 521 port updates in that month, with 85 community contributors. Tested triplets include Windows, macOS, Linux and Android configurations. These are registry breadth and maintenance signals, not installs or total C/C++ usage. They complement—not replace—evidence about system package managers, source vendoring, Conan, Spack and platform repositories.
3. **Production GIS:** the PostGIS project's public-record catalogue lists 716 documented deployment entries across 92 countries. Its examples span transport, commerce, infrastructure, agriculture, national mapping, public administration, emergency response and science. The catalogue links each entry to a public source, but it is curated evidence rather than a representative market survey.
4. **Enterprise AI hosting and consumption:** the 2025 CNCF Annual Survey (report published January 2026) reports, for Q39 (n=497), managed inference endpoint APIs at 37%, self-hosting in cloud at 27%, on-premises self-hosting at 25%, local/edge deployment at 13%, and no generative-AI inference at 34%. Q40 (n=482) reports that 52% do not build or train generative-AI models. The differing denominators and multiple-selection hosting answers matter. This supports investigating consumption, serving and model interchange—not only training.
5. **ML inference tools:** the 2026 Edge AI and Vision Alliance survey reports ONNX Runtime use for neural-network inference deployment rising from 32% (2024) to 40% (2026) in its specialist computer-vision/physical-AI sample. TensorFlow is 40% in 2026; TensorRT/TensorRT-LLM is 31%. The survey denominator is not exposed in the chart extract, so treat this as directional specialist evidence, not a general-market ranking.
6. **Production serving case:** Grab's 2025 engineering account describes a platform with hundreds of ML models and online deployments, progressively consolidating inference engines behind NVIDIA Triton, with ONNX as the first migration phase. More than half of online deployments had migrated at the time described. This is a concrete production case, not an industry adoption estimate.

### Updated interpretation

- **Julia:** retain as a serious numerical/scientific compatibility candidate. Its package breadth is substantial, and its own telemetry infrastructure makes more rigorous package-level activity research feasible. Do not rank it using cumulative downloads.
- **C/C++:** registry catalogues are useful but incomplete. CrossJS should assess native interoperability through system repositories, vendored code, build systems, ABI/compiler combinations, binary artifacts and downstream bindings.
- **GIS:** the PostGIS catalogue strengthens the production relevance of database, spatial SQL and service boundaries. The strategic target set should not be restricted to client-side geometry and map rendering APIs.
- **ML:** separate model authoring/training from model consumption, interchange and inference. ONNX, model metadata, tensor semantics, preprocessing, runtime capability negotiation and serving lifecycle may offer greater cross-framework leverage than emulating each training framework wholesale.
- **Evidence discipline:** official project counts, package-server request logs, registry port counts, public deployment catalogues, surveys and individual engineering case studies must remain separate measures.

### Remaining evidence gaps after pass 3

- Current Julia package-server telemetry extraction, dependency graph health, release cadence and downstream production use.
- Native C/C++ production dependency footprints across Linux distributions, Homebrew, Spack, Conan, vcpkg, vendored source and embedded toolchains.
- Comparative GIS adoption across open-source and commercial systems, with independent production deployment data.
- Enterprise AI serving/interchange patterns outside cloud-native survey populations, especially regulated and edge deployments.
- Broad ML inference runtime adoption and independently reproducible performance/compatibility benchmarks.

### Additional sources

- Julia project ecosystem overview: https://www.julialang.org/
- Julia package-server download statistics methodology: https://discourse.julialang.org/t/announcing-package-download-stats/69073
- Microsoft vcpkg May 2026 registry snapshot: https://devblogs.microsoft.com/cppblog/whats-new-in-vcpkg-may-2026/
- PostGIS public deployment catalogue: https://www.postgis.net/casestudy/
- CNCF Annual Cloud Native Survey 2025 (published January 2026): https://www.linuxfoundation.org/hubfs/Research%20Reports/CNCF_Annual_Survey_Report_1.15.26.pdf
- Edge AI and Vision Alliance Computer Vision and Physical AI Developer Survey 2026: https://www.edge-ai-vision.com/wp-content/uploads/2026/12/Edge_AI_and_Vision_Alliance_Member_Briefing_20261201_FINAL.pdf
- Grab Engineering, model-serving platform migration (2025-10-21): https://engineering.grab.com/modernising-grab-model-serving-platform

