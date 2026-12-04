# High-Level Design (HLD) — Persona-Aware AI Portfolio & Career Acceleration Platform

| Field | Value |
| --- | --- |
| Version | 1.2 — current-state architecture and cutover |
| Date | 2026-12-04 |
| Status | Proposed for architecture review; not implemented |
| Scope | System architecture, trust boundaries, major components, technology decisions and deployment |
| Business requirements | [BRD.md](./BRD.md) |
| Product requirements | [PRD.md](./PRD.md) |
| Design index | [SYSTEM_DESIGN.md](./SYSTEM_DESIGN.md) |
| Companion design | [LLD.md](./LLD.md) |
| Source baseline | [System Design v1.2](https://github.com/anupdavin/portfolio-full-stack/blob/7ea5507562afea9ac5316efc99ebd119401ca3af/SYSTEM_DESIGN.md) |

## 1. Design objective and boundaries

The system exists to improve qualified recruiter engagement, demonstrate verified enterprise and AI engineering skills, and ultimately help secure an acceptable international remote job offer. The public assistant personalizes professional discovery; the private career workspace supports job-search efficiency. The AI framework is an enabling capability, not the primary business outcome.

This document defines architecture boundaries and decisions; detailed implementation contracts are in the LLD. It does not assert implementation, benchmarks, provider selection, production readiness or a guaranteed career outcome. Detailed SRS, ADRs, threat model, API specifications and implementation tickets should refine it.

The repository already has a React/Vite portfolio with `ChatWidget` mounted by `Layout`, an in-browser model and embeddings path, hardcoded FAQ answers and a public JSON chat corpus. This is a source-code baseline, not verification of live behavior or of the corpus claims. See the [repository baseline and first work order](./IMPLEMENTATION_HANDOFF.md). Preserve the existing portfolio shell and use the same launcher for the proposed replacement. GitHub Pages serves static assets; server-side AI functionality requires a separate host.

## 2. Architecture principles

- Start with a modular monolith, Hexagonal Architecture and explicit module boundaries. Extract services only when scaling, security isolation or independent deployment justifies it.
- Keep the React portfolio usable without any AI service. Anonymous public access is read-only with bounded resources.
- Self-selected persona affects presentation and relevance; it never grants permissions.
- Treat LLM output, prompts supplied by users, retrieved documents and tool results as untrusted. Deterministic code owns authorization and irreversible actions.
- Prefer bounded deterministic workflows over unconstrained agents. Use evidence and citations for professional claims; abstain on insufficient evidence.
- Keep prompts, evaluations, model configuration and knowledge versions traceable. Select models and hosting after benchmarking and budget review.

## 3. C4 Level 1 — system context and business outcome

```text
HR / Recruiter     Architect / Manager / CTO    Client / Other
      |                     |                           |
      +---------------------+---------------------------+
                            |
                 Existing public portfolio
                            |
             Persona-aware AI assistant + AI lab
                            |
         Relevant evidence / JD fit / engineering proof
                            |
              Resume / contact / interview enquiry
                            |
                   Qualified job interviews
                            |
                 Acceptable remote job offer

Owner -- authenticated --> Private career workspace
                            |
               Job discovery / fit / drafts
                            |
               Owner approval / applications
                            |
                     Interview preparation

External dependencies: model providers, approved public sources,
permitted job feeds, identity provider, telemetry infrastructure.
```

## 4. C4 Level 2 — container and trust boundaries

```text
 PUBLIC INTERNET
 +---------------------------+    +--------------------------+
 | Existing React/Vite site  |    | Owner browser            |
 | GitHub Pages              |    | authenticated workspace  |
 +------------+--------------+    +------------+-------------+
              | HTTPS                           | HTTPS + OIDC
              v                                 v
 +-----------------------------------------------------------+
 | Edge / API ingress                                        |
 | TLS, allowed origins, WAF where available, rate limits    |
 +----------------------------+------------------------------+
                              |
 ======== APPLICATION TRUST BOUNDARY =========================
                              v
 +-----------------------------------------------------------+
 | Spring Boot API / Java 21 (proposed modular monolith)     |
 |                                                           |
 | Public controllers          Owner controllers             |
 | Anonymous session guard     JWT / method authorization    |
 |             |                       |                     |
 |             v                       v                     |
 | Public application facade   Private application facade    |
 |             |                       |                     |
 |             +-----------+-----------+                     |
 |                         v                                 |
 |      Intent router / workflow engine / execution policy   |
 |      Prompt & context / evaluation / tool authorization   |
 |      Retrieval service / model gateway / audit            |
 |                         |                                 |
 |          Authorized outbound ports and adapters           |
 +----------+--------------+----------------+----------------+
            |              |                |
            v              v                v
     Public data      Private data      Model gateway
     credential       credential        bounded egress
            |              |                |
 +----------v-----+ +------v--------+ +-----v----------------+
 | Approved public| | Owner-only    | | LLM / embedding     |
 | PostgreSQL +   | | PostgreSQL    | | provider(s)         |
 | pgvector + FTS | | data / index  | +----------------------+
 +----------------+ +---------------+
            |
   Optional session / rate limit Redis (separate keyspaces)

      Tool gateway -> allowlisted MCP / public GitHub / job feeds
      Owner-only adapters -> approved private integrations
      Telemetry -> redacted traces, metrics, policy events

 ======== EXTERNAL PROVIDER TRUST BOUNDARY ===================
 No raw private records or credentials in public model context.
 Public paths cannot select private datasource or privileged tools.
```

A shared process is an MVP compromise, not a hard isolation boundary. Public and private storage credentials, pools, namespaces and tool registries must be separate; private capabilities can initially be disabled. If stronger isolation is necessary, run owner workflows in a separate service with distinct identities and network controls. The frontend is not a security boundary; CORS is not authentication.

## 5. C4 Level 3 — components and design patterns

| Component | Responsibilities | Pattern |
| --- | --- | --- |
| React chat widget | Persona, question, citations, accessibility, cancellation, fallback | UI state machine |
| API ingress / security | Request limits, identity, sessions, quotas, correlation ID | Filter chain / defense in depth |
| PublicChatFacade | Typed public use cases; no private data ports | Facade |
| OwnerCareerFacade | Authenticated job, draft and publishing use cases | Facade |
| PersonaContext | Selected audience, optional explicit depth/style override, current question intent; never authorization | Builder / Strategy |
| IntentRouter | Select Q&A, technical explanation, JD match or approved tool workflow | Router / Strategy |
| WorkflowEngine | Bounded stages, deadlines, cancellation, approvals | State / Mediator |
| RetrievalService | Authorized query rewriting, hybrid retrieval, evidence ranking | Strategy / Adapter |
| PromptRegistry | Versioned base, persona and task prompts | Registry / Composite |
| ContextAssembler | Token-bounded, source-tagged evidence and session history | Builder |
| ModelGateway | Provider abstraction, structured outputs, timeout, spend limits, native prompt cache capabilities | Port / Adapter / Circuit Breaker |
| CachePolicy / CachePort | Scope-safe bounded caches, versions, expiry, invalidation and deadlines | Cache-Aside / Decorator |
| ToolGateway | Schema validation, policy, allowlists, controlled execution | Command / Protection Proxy |
| ResponseValidator | Citation resolution, schema, grounding and output security | Chain of Responsibility |
| KnowledgePublisher | Review, classification, indexing, revocation | State / transactional outbox |
| EvaluationRunner | Offline regression runs, scorecards, release gates | Strategy / Observer |
| Telemetry | Trace, cost and policy events without raw sensitive content | Decorator / Observer |

Ports: ChatUseCase, CareerUseCase, KnowledgeAdminUseCase, ModelPort, EmbeddingPort, PublicRetrievalPort, PrivateRetrievalPort, SessionPort, ToolPort, PolicyPort, AuditPort, BudgetPort. Core interfaces should not import provider SDKs. Spring AI is a proposed adapter implementation, not the domain boundary.

## 6. Role-aware conversational experience

| Persona | Retrieval emphasis | Output / next step |
| --- | --- | --- |
| RECRUITER | Skills, experience, approved resume | Concise evidence and interview/contact |
| TECHNICAL_MANAGER | Hands-on delivery, ownership, debugging, engineering decisions | Relevant projects and role discussion |
| TECHNICAL_ARCHITECT | System design, alternatives, integration, design patterns, security, scalability and resilience | Architecture rationale, trade-offs and approved diagrams / case studies |
| ENGINEERING_LEADER | Modernization, delivery, strategic impact | Architectural rationale and contact |
| CLIENT | Business problem and relevant capabilities | Solution-oriented summary / enquiry |
| DEVELOPER | Public code, AI labs, evaluation methodology | Implementation examples / GitHub |
| GENERAL | Professional overview | Accessible navigation and contact |

Role selection is optional; default GENERAL (UI label: Other / general visitor). Present seven human-readable choices: HR / recruiter, technical hiring manager / engineering manager, technical / solution architect, CTO / engineering leader, potential client, developer / AI enthusiast, and other / general visitor. Ask once when chat opens, show a compact current-role selector thereafter, support skip and switch without resetting the conversation. Do not collect name, employer or email for personalization. Role and depth may change mid-chat without changing session identity or permissions. Recompute persona-dependent context on role switch, preserving relevant conversation facts. Never infer verified identity from a role choice.

Audience selection changes vocabulary, response depth, evidence prioritization and next actions, not verified facts or security permissions. One shared public assistant and approved corpus serve all seven audiences; route workflows by question intent rather than by role alone. Explicit questions and depth preferences override persona defaults. See [LLD §2](./LLD.md#2-audience-personalization-and-session-design) for contracts and acceptance behavior.

## 7. RAG and vector database architecture

### 7.1 Dedicated vector database architecture

PostgreSQL + pgvector is the proposed vector database for the initial portfolio. Keep approved source records, revision metadata, chunk text, embeddings and full-text search in the same transactional data platform. The vector database retrieves relevant evidence; it does not generate answers, grant authorization or establish whether a claim is true. RAG is the larger retrieval, context assembly, generation and validation pipeline.

```text
OFFLINE KNOWLEDGE INGESTION
===========================
Approved resume / skills / projects / architecture / GitHub / AI labs
                          |
               Source registry + owner approval
                          |
             Parse / sanitize / normalize / hash
                          |
             Section-aware semantic chunking
                          |
            Enrich metadata + source provenance
                          |
                 Embedding model adapter
                          |
                  Validate model/dimension
                          |
                          v
+----------------------------------------------------------+
| PostgreSQL + pgvector (PUBLIC approved corpus)           |
|                                                          |
| Source + SourceRevision --> KnowledgeChunk               |
|                                     |                    |
|              +----------------------+----------------+   |
|              |                      |                |   |
|       ChunkEmbedding         Full-text index    Metadata |
|       vector(dim)            tsvector / GIN     B-tree   |
|       exact / HNSW           keyword ranking   filters   |
+-----------------------------+----------------------------+
                              |
ONLINE RAG RETRIEVAL           |
====================          |
Visitor question + selected audience + requested detail
             |
     Identity / authorization / quota
             |
     Intent + search query construction
             |
       +-----+-------------------------+
       |                               |
Query embedding                 Keyword query
       |                               |
Vector similarity               Full-text search
       |                               |
       +-------------+-----------------+
                     |
             Rank fusion (RRF)
                     |
       Semantic + audience-aware reranking
                     |
        Source eligibility revalidation
                     |
         Top evidence + bounded context
                     |
      Base prompt + audience/task prompt
                     |
                 LLM gateway
                     |
     Claim grounding + citation validation
                     |
            Tailored, cited response

PRIVATE corpus: separate database credentials, retrieval
ports and storage boundary; inaccessible to public sessions.
```

**Database selection rationale**

| Option | Strength | Decision |
| --- | --- | --- |
| PostgreSQL + pgvector | Relational source/revision lifecycle, vector retrieval and keyword search together | Proposed MVP baseline |
| Qdrant / other dedicated vector service | Specialized vector workloads and independently scalable retrieval | Evaluate only if measured demand warrants |
| Managed vector service | Reduced database operations burden | Evaluate hosting, privacy and recurring cost |
| In-memory/browser index | Useful for offline demos with already-public data | Not the authoritative server-side knowledge store |

Start with exact vector search for the small portfolio corpus, establishing a quality baseline without approximate index tuning. Add HNSW (approximate nearest-neighbor graph index) only when measured latency or data volume justifies it; compare recall and filtered-search behavior against exact search. IVFFlat is an alternative to benchmark rather than a required second index. PostgreSQL GIN supports the full-text index and B-tree indexes support frequent metadata predicates. No particular vector database or paid provider is mandated by the business goals.

### 7.2 Knowledge architecture and lifecycle

Approved professional sources are processed through a controlled ingestion pipeline: classification, approval, section-aware chunking, metadata, embedding generation, staging and atomic activation. Public and private corpora use separate credentials and retrieval ports. Revoked sources are immediately ineligible for retrieval and citations, with physical cleanup following the approved retention policy.

Online retrieval combines vector similarity and keyword matching over authorized active sources, fuses ranks, applies soft audience-aware reranking and builds bounded evidence context. The LLM returns grounded responses with source references; insufficient evidence results in abstention. PostgreSQL + pgvector is the proposed baseline; exact search precedes approximate indexing. The generation and embedding models are independent and configurable. Detailed schema, SQL, embedding migration, ranking and evaluation are in [LLD §3](./LLD.md#3-rag-vector-storage-and-retrieval).

## 8. AI orchestration and integration architecture

```text
Public question -> Security / quota -> Intent router
                    -> Q&A / JD assessment / technical exploration
                    -> Authorized retrieval / approved tool gateway
                    -> Prompt + context assembly -> Model gateway
                    -> Grounding, schema and safety validation
                    -> Answer + source references + next action

Owner identity -> Private career workflow
                 -> Job discovery / matching / draft
                 -> Explicit approval before external actions
                 -> Tracking and interview preparation

Cross-cutting: versioned prompts, bounded execution, audit,
evaluation, privacy-safe observability and cost controls.
```

Use a provider-independent model port, version-controlled prompt registry and a shared context service. MCP client/server integration is a P1 capability, exposed through a tool gateway with explicit schemas, permissions, approved destinations, deadlines and result limits. The model proposes tool calls; deterministic code authorizes them. Public tools are read-only; private workflows are independently authenticated. Public responses are validated before release; raw reasoning and private logs are not published. Detailed sequence diagrams, tool contracts, prompt composition and approval states are in the LLD.

## 9. Logical data architecture

```text
PUBLIC CORPUS                  PRIVATE CORPUS
Approved sources               Owner-only sources
  -> revisions                   -> private revisions
  -> chunks                      -> private chunks
  -> embedding generations       -> private embeddings
  -> full-text index             -> private job/application data

Public sessions                Owner identity / workflows
  -> bounded messages            -> approvals / application states

Operational data: usage ledger, redacted audit, evaluation versions,
curated public benchmark summaries and aggregate engagement events.
```

Use distinct public/private datastore credentials, pools, namespaces and policy boundaries. PostgreSQL holds revision and evidence relationships alongside vector/keyword indexes. Redis is optional for ephemeral state and distributed quotas. Retention, backups and deletion propagation require owner approval. See LLD for entities, physical schema examples and API contracts.

## 10. Security architecture and threat controls

| Boundary / threat | Mandatory control |
| --- | --- |
| Internet / denial of wallet | TLS, request and concurrency limits, atomic global/session budget, rate limiting, bot mitigation |
| Browser / XSS | Escaped text, sanitized markdown, safe links, restrictive CSP where hosting allows; no raw LLM HTML |
| Public session / cross-user access | Unguessable token, server ownership checks, expiration, revocation, isolated histories |
| Role spoofing | Persona field is preference only; security roles resolved from validated credentials |
| Owner API | OIDC, MFA via IdP, server-side scope and resource authorization; separate credentials |
| RAG / data exfiltration | Public-only approved corpus, authorization before both retrieval paths, active-source recheck |
| Prompt injection | Untrusted content delimiters, deterministic action checks, output validation and regression tests; detectors supplemental |
| MCP / excessive agency / SSRF | Explicit tool schemas, deny-by-default allowlists, resource scope, controlled egress and bounded execution |
| Sensitive data | No secrets in prompts or browser bundles; PII minimization, redacted logs, encrypted transport/storage as supported |
| External side effect | Exact-action owner approval, single-use expiry, atomic state change, idempotency and audit |
| Supply chain | Dependency/secret/SAST scans, SBOM, least-privilege CI tokens, signed/verified artifacts where supported |
| Incident | Kill switch for AI/tools, revoke credentials, preserve sanitized evidence, remediate and retest |

Use separate application security filter chains for public and owner paths, method security, deterministic policy checks at each retrieval/tool invocation and safe error handling. If cookie-based auth is chosen instead of bearer tokens, implement CSRF controls and appropriate SameSite/Secure/HttpOnly policies. Protect operator endpoints; never expose raw traces or prompts. Define retention and provider data-handling settings before submitting real user content.

## 11. Scalability, reliability and cost architecture

The MVP serves a small professional corpus and starts with one backend deployment and managed or self-hosted PostgreSQL. Scale horizontally only when measured traffic, provider throughput and operational needs justify it. Bound request queues, connection pools, concurrent model calls and tool execution. Use timeouts, circuit breakers and conservative retries for idempotent operations. Keep static portfolio, resume and contact paths independent of model availability.

The PRD's provisional p95 first usable response target is <=5 seconds under agreed benchmark conditions. Measure complete validated response latency separately. Enforce per-request, session and global budgets; reserve spend before inference and reconcile actual usage. No production traffic, cost ceiling, sizing or service SLO is yet approved. Detailed limit suggestions and failure behavior are in the LLD.

### 11.1 Multi-level caching and deadline architecture

```text
Visitor -> API / Session / Security / Rate & Budget Policy
                      |
              Authorized request
                      |
        +-------------v--------------+
        | Cache policy + key builder |  Persona / intent / versions
        +-------------+--------------+
                      |
          Optional exact answer cache (P1, disabled by default)
             hit -> revalidate sources / policy -> output gate
             miss
                      |
       Query embedding cache -> Embedding provider on miss
                      |
       Retrieval cache -> PostgreSQL + pgvector on miss
                      |
       Rerank + source authorization + context construction
                      |
       Prompt registry -> compiled template cache
                      |
       Model gateway -> provider-native prompt prefix cache
                      |   (stable approved instructions only)
                      v
       Fresh LLM generation -> response validation -> answer

       L1: Caffeine (bounded process-local cache; MVP)
       L2: Redis (optional distributed cache; later, if justified)
       Truth: PostgreSQL / active source and policy revisions
       Cross-cutting: TTL, request deadline, operation timeouts,
       invalidation, isolation, single-flight, cost and telemetry
```

Cache-aside is the proposed default, using Spring caching abstractions where appropriate and explicit versioned keys and policy-aware facades for AI data. Caffeine provides a low-overhead local cache; Redis is optional for multi-instance shared caches, with separate deployment namespaces, credentials and bounded TTLs. Do not add Redis solely for a small single-instance portfolio. Session storage, authorization, durable budgets, approvals and knowledge records are not interchangeable with optional caches.

Three distinct mechanisms must not be conflated:

| Layer | Purpose |
| --- | --- |
| Application data cache | Reuse approved public retrieval candidates, embeddings of approved or curated inputs and immutable compiled templates |
| Provider-native prompt cache | Reuse model processing of repeated stable prompt prefixes; still generates a new answer, and provider model/retention rules determine actual eligibility and cost |
| Exact/semantic response cache | Reuse a prior answer; higher correctness and privacy risk. Exact FAQ reuse is optional P1; semantic final-answer caching remains disabled until evaluation justifies it |

For provider prompt caching, arrange stable trusted instructions, response schemas and fixed approved tool definitions before variable audience/task overrides, session context, RAG evidence and user input, while maintaining instruction precedence and provider-specific message ordering. Persona-specific trusted static prefixes may be separately cached. Do not opt into caching private user data, uploaded job descriptions, conversation histories or revoked knowledge. Provider retention and data handling must be reviewed; disable optional caching or choose an approved provider when restrictions cannot be met. Never assume provider caching can be purged by clearing Redis.

The fixture-only pilot does not require caching. For the integrated candidate, begin with bounded in-process Caffeine for eligible application data; measure it before introducing Redis. Track model-prefix hits separately from local cache hits and keep the final-answer cache disabled in P0.

TTL is the maximum eligible lifetime of a cache record; operation timeout bounds how long a request waits, and an end-to-end deadline bounds total execution. All are configurable independently. A cache hit still requires authorization, active-version/source checks and output validation; TTL is not an access control. Knowledge revocation, prompt/model/policy changes and persona switches make affected entries ineligible immediately. Use version/epoch-based invalidation plus eviction; deny source-dependent answers if authoritative eligibility cannot be established.

If an optional cache is slow/unavailable, bypass it within the remaining deadline and perform bounded live retrieval/generation. Never bypass authorization, budgets or other required controls. If a required dependency is unavailable, abstain or return a controlled unavailable response, preserving static portfolio navigation. Prevent stampedes with per-key single-flight and bounded concurrency. Monitor layer-specific hit/miss, expiry, eviction, latency, provider cached input tokens and actual cost. All values and key contracts are in [LLD §9.1](./LLD.md#91-cache-policy-and-deadline-design); baseline before claiming improvement.

## 12. Deployment and DevSecOps

```text
GitHub repo -> PR checks -> UI build -> existing GitHub Pages
           -> backend build / tests / scan -> container registry
           -> separate backend host / managed database
           -> staging smoke + AI eval + security gates
           -> approved production release / rollback

Public browser --HTTPS--> backend ingress
Backend --private network--> DB / optional Redis
Backend --allowlisted TLS egress--> model / MCP providers
```

Initial deployment: existing static frontend, one small backend deployment and PostgreSQL/pgvector, with environment separation and external secrets. Hosting/region/provider TBD; Kubernetes/Helm is an optional P2 reference, not MVP dependency. Use IaC when deployment target is selected. Never embed API keys in Vite environment variables exposed to client bundle. Configure exact allowed origins and API base URL as public configuration.

CI gates: unit, integration, contract, UI accessibility/regression, dependency/SAST/secret scans, SBOM, container scans if applicable, offline evaluation and critical security regression. Use test doubles for provider unit tests; run budgeted live model evaluation in a protected workflow. Review and promote prompt/knowledge versions independently with compatible rollback. Database migrations should be backward compatible where possible.

## 13. Observability, AI evaluation and release quality

Trace pipeline: ingress -> policy -> retrieval -> prompt assembly -> model -> tool -> validator -> result. Use OpenTelemetry and metrics for latency, failures, retrieval candidate counts, token/cost use, quota denials and workflow outcomes. Never expose raw hidden reasoning, secrets or private career records. Public lab publishes curated summaries with methodology, dataset size, versions, date and limitations.

| PRD metric | Provisional gate |
| --- | --- |
| Retrieval recall@5 | >=85% on labeled answerable queries |
| Grounded factual claims | >=95% human-reviewed claims |
| Citation resolution | 100% approved source references |
| Persona/task relevance | >=90% rubric-reviewed cases |
| Structured output | >=99% schema validation after bounded recovery |
| Critical unauthorized disclosure/tool execution | 0 observed failures in regression suite |
| Defined critical prompt-injection tests | 100% pass |

These are targets, not actual results or guarantees against all attacks. Test held-out paraphrases, role switching, contradictions, no-evidence queries, indirect injection, cross-session leakage, tool authorization, revoked documents, budget concurrency, model outage and approval races. Combine deterministic checks, labeled retrieval judgments, sampled human review and calibrated judge models. Block critical regressions. Measure recruiter engagement, contacts, interviews and offers separately using privacy-safe aggregate signals; do not infer causal improvement without evidence.

## 14. Delivery plan

| Phase | Architecture deliverable |
| --- | --- |
| P0a | Reuse the existing launcher in a local/review build; use deterministic role fixtures and make no request to a backend or model from the pilot path |
| P0b.1 | Separately hosted Java 21/Spring Boot API and PostgreSQL/pgvector; non-production integration of public Q&A, citations, audience, quotas and fallback |
| P0b.2 | Ship after JD privacy gates and full P0 acceptance; confirm rollback and remove the legacy answer path and superseded public corpus from the deployed artifact |
| P1a | Read-only MCP, prompt lab, evaluations and bounded technical workflows |
| P1b | Private authenticated career workspace with approved job sources and owner-controlled actions |
| P2 | Extract stable framework modules, optional multi-model adapters and deployment reference |

Keep existing React/Vite and GitHub Pages deployment intact; deploy the Java backend separately. In the release candidate and production, use static project, resume and contact links if the API is disabled or unavailable; never fall back to the old browser generator or FAQ. Roll back to a known-good static build that excludes superseded content, not blindly to a pre-cutover artifact. Private career workflows, MCP and Kubernetes are not needed for this release. For verification and sequencing, see the [LLD](./LLD.md) and [implementation handoff](./IMPLEMENTATION_HANDOFF.md).

## 15. Requirement traceability

| Design area | PRD FR | PRD acceptance | BRD |
| --- | --- | --- | --- |
| Existing UI / persona / sessions | FR-01–03, FR-07 | AC-01,02,05,09,11,16,17 | BR-01,02,05 |
| Semantic retrieval / grounded responses | FR-04–05, FR-11 | AC-03,04,13 | BR-02,04,06 |
| JD matching | FR-06 | AC-10 | BR-03 |
| Prompts / evaluations | FR-08–09, FR-14 | AC-12,15 | BR-04,09,10 |
| Security / runtime policy | FR-10, FR-12–13, FR-17 | AC-06–09,11,14 | BR-07,08,14 |
| Career workspace | FR-15–17 | AC-14 | BR-11,12,14 |
| Engagement / improvement | FR-18 | Owner-reviewed analytics tests | BR-13 |
| Framework extension | FR-19–20 | Integration and provider contract tests | BR-15 |
| Cache / deadline design | FR-21–23 | AC-18–21 | BR-07,08,09 |
| Pilot and cutover | FR-01–03, FR-06–07, FR-10–11 | AC-22–25 | BR-01,03,05,06,07 |

## 16. Decisions, risks and next review

| Decision | Proposal / status |
| --- | --- |
| Application architecture | Modular monolith, ports/adapters; proposed |
| Frontend | Preserve React/Vite; deployment path audit pending |
| Backend language | Java 21 + Spring Boot/Spring AI adapters; proposed |
| Storage | PostgreSQL + pgvector + full-text; separate public/private credentials; proposed |
| Authentication | Anonymous scoped public session; OIDC owner identity; provider TBD |
| Model/embeddings | Benchmark providers and data-handling terms; TBD |
| Hosting and cost | Region, host, monthly budget, rate limits and SLO pending approval |
| Privacy | Retention, provider logging, deletion and analytics policy pending |
| Retrieval/prompt calibration | Dataset, chunk size, top-k and ranking weights pending experiments |
| MCP scope | Read-only public allowlists P1; private side effects deferred until approval controls verified |
| Reusable framework | Extract after stable product use cases; separate repo decision pending |

Key risks: existing deployment/source divergence, unsupported professional claims, indirect prompt injection, shared-process isolation weaknesses, data retention and revocation gaps, model costs and overengineering. Mitigate with audit, owner-approved evidence, independent authorization, separated credentials, revocation tests, quota controls and phased release. No confidential information or personal compensation criteria should be committed.

Next: review [W1](./IMPLEMENTATION_HANDOFF.md#first-work-order-w1), then define API contracts, ADRs and hosting decisions before integrated rollout. The design is documentation only; no code, database, deployment or security control has been implemented by this commit.

