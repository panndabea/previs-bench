# P0 — The Little Lamp Experiment

## Measurement contract v0.1

- Date: 2026-12-16 (Europe/Berlin)
- Status: draft, specified before implementation and data collection; researcher review pending
- Scope: single Three.js implementation, one machine, no cross-engine comparison
- Motivation: [initial synthesis](../../literature/synthesis.md), [temporal navigation search](../../literature/searches/2026-12-15-0002.md), [SRC-0005](../../literature/SRC-0005.md), and measurement principles in [SRC-0003](../../literature/SRC-0003.md).
- Scope amendment: replace the two animated actors in the initial synthesis with one primitive actor proxy and one lamp. This isolates continuous motion and a discrete event without asset loading, skeletal animation or blending. It is not a representative production workload.

## 1. Pilot question

Can a minimal scripted scene be evaluated along different timeline histories, agree with a separately specified expected state, and generate interpretable frame-callback timing records?

This is a feasibility question, not a claim about a new algorithm, engine ranking, statistical significance, or all possible scenes.

## 2. Scene and timeline

Use integer milliseconds for logical timeline time t, with inclusive domain [0, 10000]. No looping, physics, randomness, external assets, AI, skeletal animation or easing.

- Actor: one cube proxy, size 1 × 1 × 1 scene units; center at (x, 0.5, 0); world x = t / 1000, linear motion from 0 to 10 scene units; fixed orientation and scale; no transformed parent.
- Stage: fixed plane centered at (5, 0, 0), size 14 × 6 scene units (XZ plane).
- Lamp: one point light at (5, 3, 0), white; intensity 0 before t = 5000 and 1 at and after t = 5000, in the engine's configured intensity units. Fixed ambient illumination may be used for visibility; it is not part of the event. Logical lamp state is observed from the actual light intensity, not inferred from requested time.
- Camera: one fixed perspective camera at (5, 8, 14), looking at (5, 0.5, 0), vertical FOV 45 degrees, near 0.1, far 100; target render buffer 960 × 540, pixel ratio 1.
- Renderer: propose Three.js WebGLRenderer; pin version, browser, exact settings and environment in the implementation/run manifest before collection. No shadows or post-processing. Scene appearance is illustrative; no pixel equivalence claim.
- Event semantics: LIGHT_ON takes effect at t = 5000 inclusive. Reset restores t = 0, x = 0, lamp intensity = 0. Only integer in-domain targets are tested in this version. Error/clamping semantics outside the domain are not in scope.

The unit is a scene unit, not a calibrated physical meter. The camera, stage and lamp positions are fixed inputs. Only the actor world x and lamp intensity are tested as outputs in v0.1.

## 3. Correctness contract

The oracle is the following frozen table, specified before implementation. Encode these literal expected values in a test fixture separate from the evaluator. Do not generate the expected values by invoking the evaluator or reusing its event/animation helpers.

| Target t (ms) | Expected actor world x (scene units) | Expected actual light intensity | Expected lamp state |
| ---: | ---: | ---: | --- |
| 0 | 0.00 | 0 | OFF |
| 4990 | 4.99 | 0 | OFF |
| 5000 | 5.00 | 1 | ON |
| 5010 | 5.01 | 1 | ON |
| 10000 | 10.00 | 1 | ON |

For each target, reset to the initial state independently and execute each of four prescribed histories using the same evaluator interface:

| ID | History |
| --- | --- |
| H01 | Evaluate every 10 ms from 0 up to and including target t (scripted forward stepping; no wall-clock dependency). |
| H02 | Seek directly from reset to t. |
| H03 | Step from 0 to 10000 in 10 ms increments, then seek backward to t (no backward movement at t = 10000). |
| H04 | Seek in order to 10000, 0, 5010, 4990, 5000, then to t. |

At t = 0 and 10000 some paths are degenerate; keep them as boundary checks, not distinct independent seeking mechanisms. These histories exercise the evaluator, not user interaction. Read actual actor world x after world matrices are updated and actual lamp intensity after the operation returns. Do not substitute input values or expected state for observations.

Pass a case if all observed numeric outputs are finite, absolute x error <= 1e-6 scene units, and intensity equals the expected integer exactly. Derive ON/OFF from the observed intensity; any other intensity is a failure. Record values at full available precision. For history agreement at each target, require max(x)-min(x) <= 1e-6 and equal expected intensities across all four histories. Report oracle agreement and history agreement separately, without treating agreement alone as correctness.

One suite has 5 targets × 4 histories = 20 oracle cases and 5 history-agreement checks. Run the suite in each of five fresh page loads (100 oracle cases, 25 history checks if all complete); these are repeated checks, not 100 independent statistical trials. No tolerance changes after observing results without a versioned amendment and rerun.

## 4. Frame-callback timing contract (separate phase)

After correctness checks, reset the scene and start a fresh continuous forward playback phase. No correctness stepping loop, seeking, UI interaction, logging to disk or developer tools during the measured playback. Record monotonic requestAnimationFrame callback timestamps in milliseconds in memory, then export after completion.

Use the first callback timestamp as origin. Evaluate logical time as min(10000, floor(elapsed callback timestamp in ms)), render once per callback, and stop after the first callback reaching 10000. No interval exists for the first callback. For each later callback, record current timestamp minus previous timestamp. Retain the final interval even if the last logical time is clamped.

Primary timing quantity: interval between successive requestAnimationFrame callback timestamps, in ms. This is a browser scheduling/frame-cadence proxy, not verified display presentation, CPU render duration, GPU execution time, or seek latency. Verify API semantics and renderer settings against official documentation before implementing. Collect no cross-engine timing comparisons.

Record all callbacks, including slow ones. Label intervals ending at elapsed time <= 2000 ms as initial/early and those ending later as post-initial. This fixed split is descriptive, not a validated warm-up cutoff. Record page visibility and focus changes; flag interrupted or hidden runs, retain their raw data and report separately. Do not silently drop valid long intervals or cap values. If an unrecoverable error prevents completion, record reason and partial data.

Proposed convenience sample: five fresh page loads in one session, same machine/configuration. Run one correctness suite and one playback recording per load, in fixed order. The rendering phase is after correctness checks, so it is not a cold-start measurement; the early period may already be warmed. Do not infer independence from a reload. No confirmatory power claim, CI or hypothesis test from this design.

## 5. Data and reporting

Proposed machine-readable files for each run:

- manifest.json: contract version, source commit, run/session IDs, date/time zone, hardware, OS, GPU/driver where observable, browser and Three.js versions, renderer configuration, drawing buffer and refresh rate if known, visibility/focus, execution order, status and missing metadata reasons.
- correctness.csv: run_id, history_id, target_ms, expected_x, observed_x, expected_intensity, observed_intensity, absolute_x_error, oracle_pass; preserve failed cases and reasons. A separate summary records history-agreement checks.
- frames.csv: run_id, frame_index, callback_timestamp_ms, elapsed_ms, logical_time_ms, interval_ms (blank for first callback), phase; retain full recorded precision.
- run summary: completed/failed/interrupted status; count and pass/fail of each check; per-run interval count, median, 95th percentile (nearest-rank definition), minimum, maximum, and time series. Report early/post-initial subsets only when nonempty. Do not pool sequential frames as independent repetitions.

## 6. Pilot completion and interpretation

A completed pilot requires documented environment/configuration, parseable raw records, complete case accounting (including failures), explicit timing semantics and per-run descriptive reports. If any expected-state case fails, report the discrepancy and investigate in a separate commit. Completion does not require successful correctness outcomes; correctness success requires all prescribed oracle and history-agreement checks to pass. Performance numbers have no pass/fail threshold in P0.

Any deviation is dated and recorded before a rerun. Preserve original data and distinguish dry runs, pilot runs and future confirmatory experiments. This contract does not establish a research gap; Q05 and other protocol searches, independent literature review, and graphics-specific measurement validation remain open.

## 7. Next step

Create a minimal, separately versioned test fixture and pure timeline evaluator; review the fixture before wiring Three.js rendering and measurement. No code has been implemented or executed and no empirical data have been collected in this step.

AI assistance: draft prepared with ChatGPT; choices of scene, time units, sample count, camera, tolerance and reporting are engineering proposals for human review, not literature-derived constants.
