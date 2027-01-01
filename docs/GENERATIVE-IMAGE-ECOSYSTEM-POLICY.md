# Generative image workflow ecosystems (ComfyUI & AUTOMATIC1111)

> **Status:** high-level L5 ecosystem candidates (research seed).  
> **No implementation is shipped.** Any future work is subject to the license and clean-room rules below.

## Targets

| Target | Repository | Language | License | Role |
|--------|------------|----------|---------|------|
| ComfyUI | https://github.com/comfy-org/comfyui | Python | **GPL-3.0** | Node-graph modular diffusion pipeline GUI, API and backend |
| AUTOMATIC1111 / stable-diffusion-webui | https://github.com/AUTOMATIC1111/stable-diffusion-webui | Python | **AGPL-3.0** | Gradio-based Stable Diffusion web UI (txt2img, img2img, inpainting, extensions, …) |

Both licenses are strong copyleft and are **incompatible** with CrossJS’s MIT license. They must never be treated as reusable source.

## Non-negotiable policy

1. **Black-box / clean-room only**  
   Study only publicly documented feature sets, observable APIs, documented workflows and publicly described behavior.  
   Do **not** read, copy, translate, or derive from the proprietary/GPL/AGPL source trees for implementation.

2. **No source reuse**  
   CrossJS must not incorporate any code, data structures, algorithms, module layouts, internal class hierarchies, node definitions, Gradio wiring, or other implementation details from either project.

3. **Coincidental similarity only**  
   Any resemblance between a future CrossJS surface and either product must be the result of independently implementing the same *publicly documented feature set*, not of examining or porting their codebases. This rule applies consistently to all external ecosystem candidates.

4. **License boundary**  
   - CrossJS remains MIT.  
   - No GPL or AGPL code may enter the repository, vendor tree, or generated artifacts.  
   - Optional external process / HTTP / CLI adapters that talk *to* a user-supplied ComfyUI or A1111 instance are permitted only when they treat those systems as opaque services and do not distribute or link their code.

5. **Layer ownership**  
   - **L5 ecosystems**: the public workflow / UI / node-graph / Gradio-style surfaces (if ever claimed).  
   - **L4 interoperability**: model formats, latent/tensor interchange, ONNX/safetensors boundaries, image I/O.  
   - **L3 domain / L2 foundation**: tensors, dtypes, memory, scheduling, and any CrossJS-native generative primitives.  
   - **L0 env**: optional GPU / accelerator providers.  
   Native CrossJS generative or diffusion capabilities (if any) belong to CrossJS domain/foundation layers, not to a GPL/AGPL compatibility facade.

## Recommended research order (no code yet)

1. Inventory the *public* feature sets from official documentation, READMEs, and release notes only (node types, pipeline stages, txt2img/img2img/inpaint parameters, extension points, API endpoints).  
2. Map those features onto existing CrossJS tensor, image, and model-interchange foundations.  
3. Decide whether any CrossJS-native generative surface is warranted; if so, design it independently.  
4. Only after the above, consider a thin, optional, black-box *client* that talks to an externally running ComfyUI or A1111 instance (never shipping their code).

## Explicit non-goals

- Porting, re-implementing, or vendoring any GPL/AGPL source.  
- Claiming “ComfyUI-compatible” or “A1111-compatible” without a narrowly scoped, evidence-backed public-feature profile.  
- Making either project a required runtime dependency of CrossJS.

## Related records

- Landscape entry: `conformance/ecosystem-landscape.json` → category `generative-image-workflows`.  
- General rules: `docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md` §2 (behavioral compatibility, implementation independence) and license-risk scoring.  
- General rules: `docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md` §2 (behavioral compatibility, implementation independence and license-risk scoring).
