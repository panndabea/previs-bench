# P0 — Independent report validator v0.1

Date: 2026-12-16. Research step 018. Status: development software; no actual timing report received. Related: [contract](../measurement-contract.md), [instrument notes](notes.md).

## Question and decision

Can the exported report be checked against the contract independently of the recorder? The validator imports the existing frozen oracle but not recorder.mjs or suite.mjs. It recomputes intervals from raw callback timestamps, phase labels, logical time, terminal boundary, median, nearest-rank p95, min/max/count and oracle/history verdicts. It checks case coverage, renderer dimensions and recorded focus/visibility status. It separates internally consistent reports from completed development runs. Failed or interrupted reports must be retained, not silently excluded or repaired. Missing provenance fields produce warnings; passing validation is not authorization for official pilot measurements.

## Alternatives and trade-offs

Manual review is useful for context but does not scale or reliably detect small arithmetic mistakes. Reusing the recorder's summary function is convenient but can reproduce the same bug. An independent implementation with synthetic hand-specified fixtures reduces shared-code risk but cannot eliminate shared conceptual errors. A Python reimplementation or formal schema could add cross-language assurance later, at the cost of more maintenance. For now a local browser tool plus Node CLI keeps the workflow accessible without a server or third-party dependency. Browser file size limit 20 MiB; use CLI for larger reports. The source report is never rewritten.

## Verification

The validator function and self-test were executed in the assistant JavaScript runtime with a separately specified synthetic report (five callback timestamps and literal statistics, plus the same oracle values). 14/14 scenarios passed: valid synthetic report; changed interval; wrong summary; missing terminal frame; wrong phase; duplicate frame index; false correctness verdict; duplicate correctness case; focus interruption mislabeled complete; wrong renderer buffer; record after terminal; valid interrupted classification; valid partial interrupted report; wrong target oracle. Invalid variants deliberately alter one or more fields; these are synthetic tests of the validator, not measured evidence. The generated Node module/CLI and browser UI have not been independently executed. The validator assumes the existing v0.1 export schema, finite JS numbers and exact equality for recomputed values from the same raw JSON. It is not a general JSON schema validator or cryptographic proof of authenticity. It cannot verify callbacks were not omitted, that browser rendering occurred, hardware provenance, all possible event losses, or absence of external interference. It does not evaluate performance or scientific novelty.

## Reproduce

From repository root: `node experiments/P0/timing/validator-test.mjs` and `node experiments/P0/timing/validate.mjs path/to/report.json`. The latter exits nonzero for invalid structure/consistency, not merely for interrupted status. The browser companion is validation.html; it reads files locally. The actual exported timing dry run is still needed. Review missing environment and dependency information separately before official pilot collection.

AI-assisted implementation and documentation; human review pending. No new empirical observations.
