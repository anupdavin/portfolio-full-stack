# System Design — Documentation Index

| Field | Value |
| --- | --- |
| Version | 1.4 — decision and implementation index |
| Date | 2026-12-04 |
| Status | Proposed design for review; not implemented |

Start with the BRD for business outcomes, the PRD for acceptance gates, the HLD for boundaries and the LLD for implementation contracts. Use the handoff for current repository facts, the first work order and cutover checks. A scoped work order does not change a requirement or authorize a public release.

| Document | Responsibility |
| --- | --- |
| [BRD.md](./BRD.md) | Business objectives, stakeholder needs, career outcomes |
| [PRD.md](./PRD.md) | Product requirements and acceptance criteria |
| [HLD.md — High-Level Design](./HLD.md) | C4 context/container/component architecture, security boundaries, design patterns, role-aware AI, RAG/vector architecture, integration, deployment and architecture decisions |
| [LLD.md — Low-Level Design](./LLD.md) | Component contracts, audience strategies, retrieval algorithms, schema/SQL, prompts, API, sequence diagrams, MCP authorization, workflows, limits and tests |

| [IMPLEMENTATION_HANDOFF.md](./IMPLEMENTATION_HANDOFF.md) | Current-code baseline, first reviewable work order, verification, cutover and manual agent handoff |

```text
BRD (WHY) -> PRD (WHAT) -> HLD (system architecture)
                              -> LLD (implementation contracts)
                              -> code / tests / deployment
```

## Review checkpoints

- [Business sign-off](./BRD.md#17-business-acceptance-and-sign-off) and [product acceptance scenarios](./PRD.md#13-acceptance-scenarios)
- [Delivery plan](./HLD.md#14-delivery-plan) and [pilot/cutover contracts](./LLD.md#111-pilot-and-cutover-contracts)
- [Cache architecture](./HLD.md#111-multi-level-caching-and-deadline-architecture) and [TTL/deadline design](./LLD.md#91-cache-policy-and-deadline-design)

## 7. RAG and semantic search design

This heading is retained for existing PRD links. See [HLD §7 — RAG and vector database architecture](./HLD.md#7-rag-and-vector-database-architecture) for architecture and [LLD §3 — RAG, vector storage and retrieval](./LLD.md#3-rag-vector-storage-and-retrieval) for ingestion, embeddings, schema, SQL, ranking, evaluation and operations.

## Historical baseline

The original combined [System Design v1.2](https://github.com/anupdavin/portfolio-full-stack/blob/7ea5507562afea9ac5316efc99ebd119401ca3af/SYSTEM_DESIGN.md) remains accessible in Git history. Both new documents preserve its design scope; duplicated high-level summaries are intentional where useful for navigation.

This documentation revision does not change application code or deployment configuration.
