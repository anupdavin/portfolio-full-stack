# System Design — Documentation Index

| Field | Value |
| --- | --- |
| Version | 1.3 — split into high-level and low-level design |
| Date | 2026-12-02 |
| Status | Proposed design for review; not implemented |

The previous combined system design has been separated into two documents to distinguish architecture decisions from implementation details. The existing BRD and PRD remain authoritative for business and product requirements.

| Document | Responsibility |
| --- | --- |
| [BRD.md](./BRD.md) | Business objectives, stakeholder needs, career outcomes |
| [PRD.md](./PRD.md) | Product requirements and acceptance criteria |
| [HLD.md — High-Level Design](./HLD.md) | C4 context/container/component architecture, security boundaries, design patterns, role-aware AI, RAG/vector architecture, integration, deployment and architecture decisions |
| [LLD.md — Low-Level Design](./LLD.md) | Component contracts, audience strategies, retrieval algorithms, schema/SQL, prompts, API, sequence diagrams, MCP authorization, workflows, limits and tests |

```text
BRD (WHY) -> PRD (WHAT) -> HLD (system architecture)
                              -> LLD (implementation contracts)
                              -> code / tests / deployment
```

## 7. RAG and semantic search design

This heading is retained for existing PRD links. See [HLD §7 — RAG and vector database architecture](./HLD.md#7-rag-and-vector-database-architecture) for architecture and [LLD §3 — RAG, vector storage and retrieval](./LLD.md#3-rag-vector-storage-and-retrieval) for ingestion, embeddings, schema, SQL, ranking, evaluation and operations.

## Historical baseline

The original combined [System Design v1.2](https://github.com/anupdavin/portfolio-full-stack/blob/7ea5507562afea9ac5316efc99ebd119401ca3af/SYSTEM_DESIGN.md) remains accessible in Git history. Both new documents preserve its design scope; duplicated high-level summaries are intentional where useful for navigation.

No application code or deployment configuration changed as part of the document split.
