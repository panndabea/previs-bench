# P0 — Three.js scene adapter, development step 002

Date: 2026-12-16. Contract: [v0.1](measurement-contract.md).

## Verified prior implementation

The exact three original JavaScript files at commit 40f30bf50e58c5c9470e211f4c2a5b49a364d4e5 were reproduced in a local execution environment and their Git blob hashes checked against the repository:

- evaluator.mjs: ee794693532a957fcdf1b2de9f0b73f206dff18c
- oracle.mjs: 655faf93e7353fb4e72711833d615f55288187b9
- test.mjs: 93c614f4e1f2a471e1c441cf84e2d424e80a2f26

Node.js v22.16.0 executed test.mjs with exit code 0; 20/20 oracle and 5/5 history checks passed. The deliberately incorrect boundary variant passed 16/20 cases; the position-offset variant passed 0/20. These are development results, not browser measurements.

## New implementation

The suite function is moved unchanged into suite.mjs, so the CLI and browser share the same checks without importing Node-specific side effects. The scene adapter applies the existing pure evaluator to real Three.js Mesh and PointLight objects, updates world matrices, and reads actual world x and light intensity. Fixed stage/camera, integer time and oracle fixture follow the contract. The browser development page renders once at initialization, on slider changes and after the suite; the prescribed history loop does not render. WebGL failure is explicitly reported and state-only checks remain available if Three.js loaded.

Version choice: pin Three.js 0.180.0 (r180) via jsDelivr for this development page, not a claim that this is the latest or best release. Materials, background, ambient intensity 0.6, antialias false, no tone mapping and sRGB output are explicit engineering choices. See official [Object3D](https://threejs.org/docs/pages/Object3D.html), [PointLight](https://threejs.org/docs/pages/PointLight.html), [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) and [npm version listing](https://www.npmjs.com/package/three?activeTab=versions). Current documentation was consulted for API semantics, not treated as version-specific validation.

## Access and verification limitations

Attempt to install three@0.180.0 via npm in the local test environment failed with EAI_AGAIN (DNS lookup of registry.npmjs.org). Thus no actual Three.js execution, rendering, browser verification or pilot data are claimed in this step. The CDN version is pinned but the dependency has not been vendored or checksummed; resolve this before official measurements. No changes to the oracle or timing contract. The new browser dry run is separate from the five official reloads and has no timing capture. Record browser outcomes in a subsequent development step before any measurement phase.

Preview locally from repository root with `python3 -m http.server 8000`; open http://localhost:8000/experiments/P0/ . Alternatively use GitHub Pages after deployment is verified. Internet access required for the pinned module. Run the logical CLI with `node experiments/P0/test.mjs`.

AI-assisted implementation; independent human review pending.
