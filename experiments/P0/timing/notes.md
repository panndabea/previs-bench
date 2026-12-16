# P0 — Frame timing instrumentation v0.1

Date: 2026-12-16. Status: development instrument, not authorized official pilot. Contract [v0.1](../measurement-contract.md); preceding [browser observation](../../../journal/2026-12-16-0003.md).

## Question and method

Can the instrument capture interpretable callback intervals, preserve errors and export structured records while respecting the defined playback? MDN [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) explains the callback timestamp, refresh dependence and shared timestamps. [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) describes background throttling. [WebGLRenderer documentation](https://threejs.org/docs/pages/WebGLRenderer.html) identifies drawing-buffer size in physical pixels. Consulted 2026-12-16; current docs are not a version-specific proof. The quantity is a callback cadence proxy, not render duration, GPU execution, seek latency or verified presentation. Timestamp zero is the first callback. Every subsequent interval is the timestamp difference, including zero and long intervals; final callback is retained even when logical time is clamped. No UI refresh, disk export or summary calculation inside the measured playback loop. Recorder allocations and scene seek/readback are part of the overhead.

## Decisions and alternatives

- Use the existing pure evaluator, scene and literal oracle unchanged. Run the existing suite before playback; if incorrect, preserve the report and do not measure. Rendering during correctness is not needed for this logical check. No render before the first timed callback in this page, but renderer initialization and state checks precede it; this is not cold-start timing.
- Record requestAnimationFrame timestamps, not FPS alone. FPS can hide cadence variation; CPU performance.now around render measures different boundaries, and GPU timer queries need additional validation. None is automatically comparable across engines.
- Split early/post-initial at 2000 ms per contract, not an empirically validated warm-up cutoff. Median and nearest-rank p95 are descriptive per-run statistics; do not treat frames as independent repetitions.
- Keep one run per page load and use explicit user start. Record visibility/focus transitions and flag interrupted completion; cancellation and render errors preserve partial data in memory. A failed render may leave its callback row in the record; do not interpret failed runs as valid completed runs. If a browser closes or crashes, in-memory records may be lost; persistent recovery is deferred because writes during playback could perturb timing.
- Export complete JSON, manifest and two CSV tables after finishing. No automatic upload, no account identifiers required. Environment fields are incomplete by design for dry runs; GPU strings may reveal device details, so inspect before publishing. Exact deployment commit and dependency byte integrity remain unverified. Missing hardware, OS, driver, refresh rate and session metadata must be addressed before official pilot.
- Use one separate development page rather than converting the interactive visual essay into a measuring instrument. The living journal documents why; final manuscript waits until research completion.

## Executed development tests

The pure recorder, summary and CSV functions were executed in the assistant's JavaScript execution runtime using synthetic timestamps, before generating the committed modules. All 12 assertions passed: origin and missing first interval; callback difference; early boundary inclusive; post-initial fractional timestamp; last interval retained despite clamp; reject post-completion; reject decreasing timestamp; median and nearest rank p95; phase counts; empty statistics; CSV first missing value and escaping; retain zero interval. Synthetic inputs are not measured frame data. The identical definitions and self-test are supplied in recorder.mjs and test.mjs. Run from repository root with `node experiments/P0/timing/test.mjs`. Node module loading and actual browser integration have not been independently executed in this step. No real timing data or additional Three.js results claimed.

## Next action

Open the development page, run once, export complete JSON, and inspect timestamps, interval identities, final clamp, status, frame count and summaries. Repeat with a deliberately interrupted run separately if needed. Before official pilot, resolve dependency checksum, deployment revision and environment capture, confirm browser behavior and document any contract amendment. Preserve prior reports and do not interpret the development run as a performance comparison.

AI-assisted implementation and documentation; human review pending.
