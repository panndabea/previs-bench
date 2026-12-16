# Public research notebook — website v0.1

Created 2026-12-16. Static English-language site inspired by the visual essays of [MLU-Explain](https://mlu-explain.github.io/) and [Distill](https://distill.pub/), with original editorial styling and illustrations. No third-party code, fonts, or images required. The selected watercolor banner can be added after it is uploaded separately.

The interactive Little Lamp illustration imports the existing P0 evaluator and literal oracle; only the five fixture timestamps are eligible for pass/fail. It does not collect timing data, execute the full history suite, render Three.js, or constitute new experimental evidence. The fault modes are deliberately incorrect demonstrations. Playback is illustrative.

To preview from repository root: `python3 -m http.server 8000`, then open http://localhost:8000/. For Pages: Settings → Pages → Deploy from a branch → main → /(root) → Save. The repository is already public; the root publishing source makes its files publicly accessible through Pages. Keep confidential files out of the published tree. No custom domain or external dependencies. Expected project URL: https://panndabea.github.io/previs-bench/ (not verified deployed).

Design and site implementation are AI-assisted; visual/browser testing and human review remain pending. Website work is separate from the experimental protocol and does not change it.
