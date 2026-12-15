# Initial Literature Synthesis — v0.1

- Date: 2026-12-15
- Phase: exploratory research
- Scope: four existing source notes, [SRC-0001](SRC-0001.md) through [SRC-0004](SRC-0004.md)
- Status: provisional, AI-assisted synthesis; human verification pending

## 1. Purpose

Connect the initial literature to candidate benchmark requirements and identify the smallest useful pilot. This is a synthesis of existing repository notes, not a new independent full-text review, systematic review, or evidence that a novel research gap has been established.

## 2. Evidence map

| Source | Reported contribution in the source note | Relevance | Limits on inference |
| --- | --- | --- | --- |
| [SRC-0001](SRC-0001.md), Galvane et al. (2018), §§2–4 | Integrated immersive workflow for staging, acting, camera manipulation and editing | Candidate representative tasks | Short demonstration; no comparative performance data or demonstrated deterministic seeking |
| [SRC-0002](SRC-0002.md), Galvane et al. (2019), §§3–5 | Task-based user evaluation, including a fixed scene and actors | Motivation for controlling the scene and defining operations | VR user study, not engine benchmark; related to SRC-0001, not independent replication |
| [SRC-0003](SRC-0003.md), Kalibera and Jones (2013), §§3–12 | Hierarchical variability, preliminary measurements and uncertainty in performance effects | Experimental measurement design | CPU/VM examples; assumptions and repetition allocations cannot simply be transferred to graphics workloads |
| [SRC-0004](SRC-0004.md), Bi et al. (2024), §§4.1–4.5 in the accessible anonymous submission | Synthetic and application-specific comparisons of web rendering frameworks and APIs | Workload construction, graphics API and environment controls | Final version and code not yet reviewed; not a current ranking or native-engine comparison |

## 3. Evidence-to-requirements traceability

All rows are proposed PrevisBench requirements, not results from an experiment or requirements asserted verbatim by the cited authors.

| ID | Candidate requirement | Motivation and provenance | Validation / remaining work |
| --- | --- | --- | --- |
| PB-R01 | Use a small scene and a scripted cinematic operation. | SRC-0001, SRC-0002: relevant workflow and controlled task design. | Specify assets, camera, animation and operation semantics. |
| PB-R02 | Verify equivalent inputs and outputs before comparing performance. | SRC-0002 fixed scene; SRC-0004 controlled and adapted workloads. | Check transforms, time, poses, resolution, materials and image differences with explicit tolerances. |
| PB-R03 | Pin and record hardware, OS, driver, runtime, engine and rendering backend. | SRC-0004 environment-specific evaluation; SRC-0003 platform-specific measurement design. | Provide machine-readable run manifest; distinguish framework, runtime and backend effects. |
| PB-R04 | Define one timing quantity and its measurement boundaries before comparing systems. | SRC-0004 average FPS and refresh-limit considerations; SRC-0003 measurement methodology. | Verify semantics of each timing API; do not compare CPU submission time with GPU completion or display intervals. |
| PB-R05 | Separate initialization, warm-up and steady-state observations. | SRC-0003, §§5–9. | Pilot time series; document phase definitions and avoid assuming warm-up removes dependence. |
| PB-R06 | Preserve run hierarchy, raw timings and exclusions. | SRC-0003 variability and uncertainty; SRC-0004 conditional aggregation motivates documenting exclusions. | Estimate variability at relevant levels and preserve valid refresh-limited results. |
| PB-R07 | Plan replication and uncertainty estimation after pilot observations and before confirmatory runs. | SRC-0003, §§9–12. | Specify independent experimental units, precision target, order and statistical assumptions before main experiment. |
| PB-R08 | Treat camera scaling and history-independent reconstruction as separate candidate investigations. | SRC-0001/SRC-0002 motivate camera and editing workflows; these properties are not established by them. | Search Q03/Q04/Q05; specify semantics and test equivalence before making novelty claims. |

## 4. Minimal pilot proposal

**Pilot question P0:** Can a single implementation execute a fixed, animated previsualization scene repeatedly while producing interpretable frame-interval measurements and consistent sampled scene states?

Start with Three.js on one machine because it is familiar from the existing project. This is an engineering convenience, not a scientific preference or selection of a winner. Use two animated actors, one fixed camera and one simple scene. Exact scene duration, assets, resolution, software versions, repetitions and sampling points are not fixed yet.

- Input: fixed assets, transforms and animation timeline; no AI, physics, user study or complex lighting.
- Operations: sequential playback and a direct seek to a specified time. Treat seeking as a correctness smoke test initially, not a latency comparison.
- Primary pilot output: timestamped frame-callback intervals within recorded runs (not GPU execution time or verified presentation time).
- Additional output: scene-state snapshots at matched animation times; record the numeric state representation and tolerances before evaluating agreement.
- Pilot success criteria: documented measurement semantics; parseable raw records; known run boundaries; observable initialization/steady-state behavior or a documented reason it cannot be distinguished; and a state-check result that can report pass or fail without suppressing discrepancies.

The pilot is a feasibility study, not a comparative experiment. It does not need to establish that Three.js is fast or deterministic in general. Godot or another comparator is added only after the workload and measurement contract are defined and a comparable timing method is demonstrated. A two-engine comparison is still a candidate, not a commitment.

## 5. Working research direction and unresolved questions

An application-specific study of interactive cinematic workloads, potentially involving non-linear timeline access and/or multiple cameras, is worth investigating. The four notes support motivation and candidate methods; they do not establish that the combination is new.

- Q03: prior work on multi-view rendering and camera scaling.
- Q04/Q05: prior work on temporal navigation, state reconstruction and playback-history independence.
- Q02/Q06: graphics-specific timing, workload equivalence and statistics for correlated measurements.
- Direct bibliographic database searches under the [search protocol](search-protocol.md) remain outstanding. Prior searches used general web discovery and follow-up leads.
- Full-text/figure access and publication-version limitations in the individual source notes remain in force. The notes must be independently checked, including the corrected statistical manuscript and final FusionRender paper, before submission or adoption of precise quantitative claims.

## 6. Next step

Run a logged Q04 search on timeline seeking and state reconstruction to test the candidate research direction before expanding the benchmark. In a separate subsequent step, write a minimal pilot measurement contract and record any scope changes with reasons.

No code, experiments, data, final hypotheses or confirmed novelty claims are produced by this synthesis.
