# FORGE — Parametric Design Studio 1.0

A dependency-free, local-first CAD-style mesh modeling studio for desktop and mobile browsers. This is a functional scoped version of FORGE, not a professional B-rep CAD kernel or a full slicer.

## Launch on iPhone (free public GitHub Pages)
1. Create a public GitHub repository named FORGE. Initialize with a README so `main` exists.
2. Upload the contents of this directory to the repository root, preserving `examples/` and the `.nojekyll` file. All app assets are included. Do not upload the outer ZIP as the website.
3. Repository Settings → Pages → Deploy from a branch → main → / (root) → Save.
4. Open the deployed HTTPS website in Safari, then Share → Add to Home Screen. The PNG icon is included. No account, API key, or paid service is required by the core app. The service worker caches the app shell after an initial successful online visit.

## Launch on Windows or Linux
Unzip, open a terminal in the folder and run `python -m http.server 8000` (or `py -m http.server 8000` on Windows). Open `http://localhost:8000/` in a WebGL-capable browser. For a quick standalone desktop launch, use the separate FORGE-Desktop.html file; file-origin storage permissions vary and offline PWA installation is not available in that version.

## Controls and tools
- 3D workspace: drag to orbit, pinch or scroll to zoom, tap/click a part to select. Pan button switches to panning. ISO, TOP, FRONT and RIGHT view presets, orthographic projection, wireframe, grid and dimension overlay.
- Assembly tree: select/hide parts. Inspector: edit dimensions, position, rotation, scale, name and color; duplicate, ground and delete. A maximum of 80 parts and 200,000 triangles per project protects mobile memory.
- Create: eight editable primitive types and assembly templates. The Raspberry Pi template is only an approximate reference enclosure; exact port placement and board-specific fit are not modeled. Plates have four square holes. Enclosures use real hollow walls and rectangular vents, and lids are separate parts without modeled snap-fit or fasteners.
- Exploded assembly V2: open Advanced assembly controls for size-aware Auto, Linear (X/Y/Z), Radial (XY), Hierarchical and Manual layouts. Gap and spread controls scale separation; scope can select a nested group path. Assign group, stage, manual direction and distance in the part inspector. Play/pause the 0–100% timeline; fit automatically adjusts during separation. Numbered callouts match the BOM CSV; labels may be suppressed to avoid screen clutter. The advanced workspace exports a viewport PNG, stores up to 12 named local layout presets, and includes a 24-part demo. Section plane clips the display above a Z height. These are visual inspection modes, never changes to exported geometry.
- Boolean: exact union, difference and intersection of two unrotated rectangular box solids. Result is a mesh. Arbitrary solid booleans, constraints, curved-surface parametric sketching and STEP are not implemented.
- Design assistant: local rule-based natural-language interpretation, e.g. `Make a vented enclosure 100 x 70 x 35 mm with 4 mm walls`, `Make a washer diameter 30 mm thickness 4 mm`, `Set width to 45`, `Make selected 5 mm thicker`, `Explode assembly`. Unsupported instructions return an explanation rather than pretending to generate an arbitrary design. The selected part must have the requested parameter. Generated parts are editable.
- Optional local Ollama: the desktop assistant can request a structured command from a local, installed model on `127.0.0.1:11434`. No automatic model downloads or cloud model calls. Install a local model separately, set Ollama browser origin permissions narrowly to the origin serving FORGE if necessary, and choose its installed model name. The translation is displayed for manual approval before editing. Browser CORS and local network policies may block this optional connection; the built-in rule engine continues working. The iPhone does not host this local LLM. Official API documentation: https://docs.ollama.com/api/generate and https://docs.ollama.com/faq.
- Files: import binary/ASCII STL (up to 150k triangles/file), import/export editable FORGE JSON, export assembled STL or selected part STL, export assembled OBJ. All dimensions use mm. Separate parts are not automatically fused. Imported triangle meshes can be positioned, rotated, scaled and exported, but cannot be converted automatically to parametric geometry.
- Analysis: bounds, triangle count, signed-volume-derived solid volume, surface area and degenerate triangles. Optional edge topology check detects boundary and nonmanifold edges per part. These checks do not detect all self intersections or guarantee printability. Print weight, material length and cost are rough solid-volume calculations, not slicer output. Overlap, support, walls and purge are not estimated.
- Local data: save/autosave, editable JSON backup, undo/redo (24 revisions in memory). Local storage limits may prevent saving large imported meshes; export JSON instead.

## Verification
`node tests.mjs` runs 45 geometry, serialization, assistant, template and DOM ID checks and produces examples. `node --check` passed for the app, renderer, core and worker. The example enclosure and lid were independently loaded with trimesh: both were watertight, had consistent winding, and had positive volume. Browser navigation was blocked by the execution environment (ERR_BLOCKED_BY_ADMINISTRATOR). Actual WebGL rendering, touch behavior, offline cache, Home Screen installation and optional Ollama integration are unverified and require device testing. No live GitHub repository existed at build time; not deployed yet.

No external JavaScript dependencies or paid APIs in core FORGE. Local Ollama is optional and requires a separate local installation and compute. GitHub Pages public hosting is available subject to GitHub's terms and limits.

## V1.1 verification and limits
74 automated checks passed: the original 45 plus 29 explosion tests, including 2, 12, 24 and 80 mixed-size parts across automatic, linear, radial and hierarchical layouts, 8× spread, scoped groups, stage timing, manual direction, cached bounds, BOM and project round-trips. At full separation, automatic layouts without overrides separate included AABBs; this is not a mesh-level collision solver or a physically feasible disassembly path. Intermediate animation positions, manual overrides and partial group layouts may overlap. AABB overlap counts can overestimate actual mesh collision. Hierarchy is represented by nested path labels, not mechanically constrained subassemblies. The 80-part and 200,000-triangle limits remain. Animation playback and PNG/CSV export are included; video export is not. Browser navigation was again blocked (ERR_BLOCKED_BY_ADMINISTRATOR), so WebGL UI, PNG export and device behavior remain unverified. No paid API requirements.

## 1.2 — ChatGPT design bridge
Under Design AI, describe a design, prepare/copy the prompt, open regular ChatGPT, paste it, then paste its JSON reply into FORGE. Validate and confirm before replacing the assembly. The bridge only imports supported editable primitives, checks numeric parameters, bounds, mesh quality and part limits; no code execution. No API key, subscription upgrade, or direct account authentication. Actual design quality and physical fit still require human review.

## V1.3 prompt-first studio
Open PROMPT TO MODEL above the viewport or Prompt in the dock. Write a custom design request, send it to your regular ChatGPT via the clipboard, paste its JSON reply and validate/preview. Approve import to replace the current design (undo available). Quick commands are secondary. Optional installed local Ollama can generate a complete proposal directly, subject to browser permissions; it is not ChatGPT. No paid API. Geometry preview is isometric and sampled for large models; validation is not engineering certification.

## V1.5 iPhone-first direct AI
Open Prompt and connect a free OpenRouter account via PKCE or use a dedicated API key. No computer, paid API fallback, or ChatGPT clipboard exchange. FORGE sends only explicit design requests to the fixed `openrouter/free` router. The key is held in memory and is lost after reload; revoke keys in OpenRouter. No paid plugins or paid models are requested. Free rate limits apply. Actual provider sign-in and generation need user-device testing; mock tests do not establish live inference. Geometry validation remains bounded by supported parametric primitives, not unrestricted CAD. Automatic import is disabled if imported meshes are present; manual replacement requires approval.

## V1.6 Create flow
Tap Create, describe your design, then tap Generate. For the first use, Connect & generate starts the free-account connection and preserves the prompt across the return. After connecting, tap Generate. Manual geometry tools remain under Shapes. Free provider availability and account authorization apply.

## V1.7 connection fix
Generate no longer opens the provider sign-in page. Use a dedicated free OpenRouter key in Create → AI connection settings → Save connection. Session storage retains it across refreshes; optional Remember on this device stores it in browser local storage (not encrypted; trusted device only). Disconnect clears saved copies. Safari and installed Home Screen apps can have separate browser storage. The alternative OAuth flow remains explicit and may fail across separate browser contexts. No paid fallback.

## V1.8 generation visibility and import
Generate displays request, validation and import stages next to the button. A validated model is imported independently of the thumbnail preview. The workspace shows a receipt only after successful import, resets the section/wire view, fits and saves the model. Generation errors are shown in the prompt panel. Added a mobile-size Chromium browser regression test using a mocked free-model response; this is not live provider verification.

## V1.9 create without unnecessary questions
New standalone models are the default. The AI chooses reasonable noncritical concept dimensions and records assumptions rather than asking about every feature. Enable Modify existing assembly to include current geometry. Safety-critical and exact-fit information still requires clarification. Duplicate progress messages removed. Browser regression test uses installed Chrome where available, avoiding an unnecessary browser download.

## V2.0 direct local cup and AI diagnostics
The exact simple plain cup prompt is generated offline by a real parametric hollow cup primitive, with editable radius, height, wall and bottom thickness. It is explicitly marked Local CAD, not AI. Custom requests still use free AI; output limits, empty responses and provider refusals are distinguished. No paid model fallback. Geometry tests check closed topology and browser tests check the direct cup import without a provider call. Cup is a concept, not certified for food use.
