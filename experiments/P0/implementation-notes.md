# P0 — Logical evaluator, development check 001

Date: 2026-12-16. Contract: [v0.1](measurement-contract.md).

This step implements the pure logical reference evaluator, literal independent oracle and four history checks. No external dependencies. To repeat locally from repository root: `node experiments/P0/test.mjs` (modern Node.js with ES modules). The script prints per-case JSON and exits nonzero on unexpected results.

Development check performed in ChatGPT's JavaScript execution runtime using the same evaluator and suite function definitions and literal fixture used to generate the committed modules: 20/20 oracle cases and 5/5 history-agreement checks passed. Negative controls: changing the event condition from >= to > produced 16/20 passing oracle cases; adding 0.01 to every actor x produced 0/20 passing oracle cases. The negative controls are intentionally faulty functions, not alternative engines. Node module loading and CLI execution were not verified in this runtime.

The pure evaluator returns a new state each time. The logical history harness observes its returned values, not actual Three.js transforms or a light object. This is a software development check, not the five browser reloads or frame-timing phase in the measurement contract. No pilot data or graphics measurements were collected. The history checks alone do not prove general determinism; the offset negative control demonstrates why a separate oracle is needed. The numeric tolerance and event boundary follow the existing contract. Out-of-domain inputs are rejected as a defensive implementation choice, but no behavior outside the contract domain is tested here.

Next step: review the fixture and run the actual modules locally; then attach the evaluator to a minimal Three.js scene and test observed world transforms and intensity before implementing timing. AI-assisted implementation and checks; independent human review pending.
