# Systems Unfolded — engineering journey

A technical engineering log for the portfolio's Engineering Hub. This document records implementation decisions and verifiable milestones; it is not a publication queue, operational database, or claim of production deployment.

## 2026-12-17 — Establish an evidence-first Engineering Hub

**Objective:** develop a reproducible learning and engineering portfolio for cloud systems, platform engineering and secure software delivery.

- Added the Engineering Hub route on an isolated feature branch, with searchable content categories for articles, architecture, labs and films.
- Kept the production site and its main-branch deployment workflow unchanged. The public release manifest remains empty until individual content is approved.
- Introduced a build-only pull-request workflow. The initial checkout failed at an existing gitlink that had no registered submodule URL. The validation workflow was changed to fetch the exact public PR merge commit without recursive submodule checkout or persistent credentials.
- The subsequent run passed dependency installation, the TypeScript/Vite build, the empty release-manifest gate and a static SPA fallback check. See [validation run](https://github.com/anupdavin/portfolio-full-stack/actions/runs/49961696567). Full browser regression and production deployment remain separate gates.

### Architectural decisions

1. **Separate public and private boundaries.** Only reviewed, sanitized artifacts belong in the public portfolio; operational state, unreleased drafts and personal or commercial records remain outside the repository.
2. **Evidence before claims.** Each lab should identify its environment, reproduce the procedure and explicitly distinguish observations from illustrative architecture.
3. **Build before release.** Keep changes isolated until automated validation and owner review; do not assume build success proves interactive functionality.
4. **Provider independence.** Keep distribution interfaces separate from research and content production. External integrations are deferred; they must not block learning or experiments.

### Learning milestones (work in progress)

- HTTPS request lifecycle: a bounded local experiment was completed; distinguish loopback timing from real DNS, cloud or production performance.
- JVM/container memory: bounded local JVM experimentation was completed; a full technical article requires separate review. No actual Kubernetes OOM or eviction was induced.

### Next steps

- Validate the technical articles and reusable diagrams, documenting reproducibility and limitations.
- Verify the Engineering Hub in a browser before any deployment.
- Continue cloud, Linux, networking, container, Kubernetes and DevSecOps research, turning validated labs into reviewed case studies.
- Keep the journey updated with dated decisions, test evidence, setbacks and resolutions. Publish content only after explicit release approval.

## Log convention

Add dated entries with: objective, design decision, evidence, observed limitation, and next step. Do not include secrets, account identifiers, unreleased drafts, employer information, private control state or commercial records. Report blocked and unverified items honestly.
