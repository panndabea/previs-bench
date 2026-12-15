# Literature Search Protocol — v0.1

- **Date:** 2026-12-15
- **Phase:** Exploratory literature mapping
- **Status:** Initial protocol, subject to documented human review and amendment
- **Related record:** [Research Journal 0001](../journal/2026-12-15-0001.md)

## 1. Objective

Identify existing research relevant to a small, reproducible comparison of real-time 3D systems for cinematic previsualization. Determine whether a meaningful research gap exists and use prior work to refine the workload, metrics and experimental design.

This is an exploratory scoping search, not yet a systematic review or a claim of exhaustive coverage. Earlier informal literature suggestions are candidate leads, not verified evidence. No search runs or screening results are claimed by this protocol.

## 2. Research questions for the literature search

- LQ1: How have interactive cinematic previsualization systems been implemented and evaluated?
- LQ2: How have real-time 3D rendering and animation systems been benchmarked under comparable conditions?
- LQ3: What methods exist for evaluating timeline seeking, scene-state reconstruction and playback-history independence?
- LQ4: What experimental practices support reliable and reproducible software performance measurement?

## 3. Search sources

Search ACM Digital Library, IEEE Xplore, and Google Scholar for primary research; use OpenAlex or Crossref to check bibliographic metadata, and arXiv for relevant preprints. Use official engine documentation and benchmark repositories for technical evidence, separately from scientific publications. Where access is unavailable, record the limitation and look for legitimate open versions.

## 4. Initial search strings

Adapt syntax to each database and log the exact query actually used. Search without an initial publication-year cutoff so foundational work is not excluded. Search in English initially; record the potential language bias.

| ID | Search string | Purpose |
| --- | --- | --- |
| Q01 | `("previsualization" OR "previsualisation" OR "virtual cinematography") AND (interactive OR "real-time")` | Film-specific systems |
| Q02 | `("real-time rendering" OR "3D engine" OR WebGL OR WebGPU) AND (benchmark OR performance) AND (animation OR character OR camera)` | Comparable 3D benchmarks |
| Q03 | `("multi-camera" OR "multiple viewports" OR "multi-view rendering") AND (performance OR benchmark) AND (rendering OR graphics)` | Multiple camera workloads |
| Q04 | `("timeline seeking" OR scrubbing OR "random access" OR "state reconstruction") AND (animation OR simulation OR "scene state")` | Temporal navigation |
| Q05 | `(deterministic OR reproducible OR "history independent") AND (animation OR simulation) AND (evaluation OR benchmark OR playback)` | State consistency |
| Q06 | `("software performance" OR "computer systems") AND (benchmarking OR measurement) AND (reproducibility OR methodology OR statistics)` | Experimental methodology |

Supplement database searches with backward reference tracing and forward citation searching from particularly relevant publications. Record these discovery routes too.

## 5. Eligibility and evidence types

Include sources that address at least one literature question and offer a relevant method, empirical result, technical mechanism or methodological principle. Include peer-reviewed journal and conference papers, relevant preprints, foundational work, and official technical documentation or reproducible benchmark artifacts. Label each evidence type explicitly; do not treat peer review, preprints and documentation as equivalent.

Exclude sources unrelated to the literature questions, duplicates (retain and link the most authoritative version), and unsupported promotional material as evidence of comparative performance. Do not exclude a source merely because its findings contradict a proposed hypothesis or favor another engine. Keep a reason for each screened-out candidate. An inaccessible full text is a retrieval limitation, not evidence that the paper lacks merit; retain its metadata and mark it as awaiting access.

## 6. Incremental workflow

1. Run one search query at a time; log database, exact query, date, filters, sort order, number of results available and number examined. For the initial exploratory pass, examine up to the first 30 results per query and database, documenting truncation and ranking. This convenience limit does not support claims of exhaustive coverage.
2. Record candidate bibliographic metadata and stable identifiers. Deduplicate using DOI and title; link preprint and published versions where applicable.
3. Screen title and abstract against the eligibility criteria; record inclusion, exclusion or uncertainty with reasons.
4. Review one relevant full text at a time and write a source note with precise page or section pointers, limitations and relevance. Never present an abstract-only assessment as a full-text review.
5. Update a synthesis of what is known, what remains uncertain and what can be tested. Revise the research question only with a documented rationale.

## 7. Source-note fields

Each reviewed source receives a stable identifier such as `SRC-0001` and a separate Markdown note. Record title, authors, year, venue, DOI or stable URL, evidence type and peer-review status (verified or unknown), discovery query and date, reading status (metadata / abstract / full text), research question, method, hardware and software versions where relevant, workloads, metrics, main findings, limitations, and relevance to PrevisBench. Separate the authors' reported findings from our own interpretation. Verify important claims against the source, with page or section references. Record funding or conflicts where reported and relevant.

For technical or empirical studies, consider whether workloads and baselines are comparable, measurement procedures and uncertainty are reported, conclusions follow from data, and code or data are available. For other source types, apply appropriate criteria rather than penalizing them for not being benchmarks.

Maintain bibliographic records in BibTeX as sources are verified. Link to authorized copies rather than republishing copyrighted PDFs without permission.

## 8. Traceability and amendments

Preserve dated search logs, source notes and screening decisions in Git. Document changes to this protocol, including their reasons and whether they were made before or after seeing results. Distinguish exploratory findings from later confirmatory experiments. AI assistance may support query design, summarization and note drafting; bibliographic details, interpretations and claimed reading status require human verification. This protocol was drafted with ChatGPT assistance.

## 9. Next step

Run Q01 as a first logged search, record the actual search environment and select a candidate for screening. The first source review will be a separate research step. No benchmark implementation or final engine selection is required yet.
