# Implementation handoff: role-aware portfolio

Status: proposed for owner review. This is not a ready signal for a watcher or permission to implement, deploy or spend on a provider.

## Repository baseline

These are source findings on `main` at `09710615d49d5d4edadbc5c4476f66a8c1bb195c`, not a live deployment or test result.

| Checked in the repository | Consequence for the first release |
| --- | --- |
| [Router](./src/main.tsx), [layout](./src/pages/Layout.tsx) and [widget](./src/components/ChatWidget.tsx) | The site already mounts a chatbot. Reuse the launcher; do not add a second one. |
| [Widget](./src/components/ChatWidget.tsx), [browser embeddings](./src/lib/embeddings.ts), [browser generator](./src/lib/generator.ts) and [public JSON corpus](./public/chat/index.json) | The current widget can use hardcoded FAQ answers or a browser model over a publicly fetchable corpus. Do not treat either source as verified evidence. Audit owner availability, work eligibility, quantitative claims and case studies; remove or rewrite any unsupported claims before reusing them. Source-level hiding is not enough to remove a publicly served file. |
| [Package scripts](./package.json), [Vite config](./vite.config.ts) and [Pages workflow](./.github/workflows/deploy.yml) | Keep the `/portfolio-full-stack/` base and `docs/` build output; the workflow builds on pushes to `main` or manual dispatch and creates a SPA fallback. Do not infer PR build coverage from the deployment workflow. |
| [Contact link PR #3](https://github.com/anupdavin/portfolio-full-stack/pull/3) | Separate change; don't copy or merge it as part of this work order. Smoke-test whichever approved contact routes are present in the checked-out base. |

Read the [business sign-off](./BRD.md#17-business-acceptance-and-sign-off), [acceptance scenarios](./PRD.md#13-acceptance-scenarios), [architecture rollout](./HLD.md#14-delivery-plan) and [pilot contracts](./LLD.md#111-pilot-and-cutover-contracts) together.

## First work order W1

**Goal:** Produce a local/review-only selector in the current React widget so the owner can compare the HR, technical architect, prospective client and General journeys before committing to a backend.

**Scope:** Extend the existing widget and small fixture/helper modules only. Model the four choices with stable IDs, use deterministic synthetic starter questions, and let a visitor skip, switch or reset. Make the pilot opt-in for review and retain the current default build behavior. The pilot experience never invokes the browser model, fetches the old chat index or calls a future API. It is a UX review, not a production chatbot. Record any necessary deviations before implementing.

**Out of scope:** Spring Boot, pgvector, external API or hosted LLM, real resume/JD ingestion, telemetry, new deployment workflows, changes to Vite output, unrelated redesign and automatic publication. Full public persona coverage, RAG, and JD matching remain P0 requirements; W1 alone satisfies neither FR-02 in full nor permission to go live.

**Verification (proposed, not yet run):**

1. Use the Node major configured in the Pages workflow after checking that it satisfies the lockfile dependencies. Run `npm ci`, `npm run build` and `npm run lint` on the pinned base and the change; report any pre-existing lint failures separately and do not add new ones. Do not commit generated build output.
2. Preview the build at `/portfolio-full-stack/`. On desktop and narrow mobile viewports, check one launcher, role-specific starter questions, role switching, skip to General, reset, focus and keyboard use. Confirm site navigation and approved contact links remain usable.
3. In the opt-in pilot, inspect the browser network log and confirm no request to the legacy chat index, model assets or a backend API. With the pilot disabled, confirm normal site navigation and no pilot UI.
4. Record the base SHA, commands, results and known limits in the implementation PR. A second reviewer should be able to reproduce AC-22 and AC-23 from the PR without access to private data.
5. Reuse the [contact-link verification in PR #3](https://github.com/anupdavin/portfolio-full-stack/pull/3) as a non-AI regression checklist. Its Node 20 build and Chromium desktop/mobile smoke checks passed; the base and head had the same 16 lint errors. Re-run the comparison at the W1 application base rather than assuming that count is current or treating lint as green. Use a redacted test mail handler and assert the target/subject without sending a message. Keep the existing site checks separate from AI pilot assertions and report both.

## Release gates after W1

| Gate | Environments and evidence |
| --- | --- |
| P0b.1 integrated candidate | Non-production frontend and separately hosted API; use owner-approved sources; validate citations, all public personas, static fallback and cost/latency measurements; record corpus, prompt and model versions. |
| P0b.2 public cutover | Satisfy all applicable P0 checks, including AC-24 and AC-25; approve spend and provider/JD data controls; verify neither the browser generator path nor superseded corpus is served from the current deployment. Test a model outage and confirm approved static links and contact paths still work. |
| Rollback | Keep an independently usable static build with approved contacts and no superseded corpus or legacy answer route. Document the artifact and verify reverting does not re-publish withdrawn claims. |

Before cutover, also inventory superseded chat content in the current Pages output and any service worker or CDN cache that can serve it. Document what was removed and verify the old URL and fallback behavior after deployment. Removal from a live build does not erase previously published copies or Git history.

## Manual Antigravity handoff

After owner review of the spec PR and a separate instruction to implement W1, use the exact approved docs commit SHA as the specification reference. Start the implementation from the current approved application base in a separate branch or worktree; record both SHAs when they differ. Review the work order and changed files before running the agent. Keep actual credentials, hiring preferences and unapproved content out of the public repository. Return an implementation diff and verification notes as a draft PR; keep merge and deployment manual. No runner, watcher, trigger, CLI configuration or credentials are created by this document.
