# System Design — Persona-Aware AI Portfolio & Career Acceleration Platform

| Field | Value |
| --- | --- |
| Version | 1.1 — audience personalization refinement |
| Date | 2026-12-02 |
| Status | Draft for architecture review; not implemented |
| Business requirements | [BRD](./BRD.md) |
| Product requirements | [PRD](./PRD.md) |
| Existing application | [Portfolio](https://anupdavin.github.io/portfolio-full-stack/) |

## 1. Design objective and boundaries

The system exists to improve qualified recruiter engagement, demonstrate verified enterprise and AI engineering skills, and ultimately help secure an acceptable international remote job offer. The public assistant personalizes professional discovery; the private career workspace supports job-search efficiency. The AI framework is an enabling capability, not the primary business outcome.

This document provides high-level architecture and initial low-level contracts. It does not assert implementation, benchmarks, provider selection, production readiness or a guaranteed career outcome. Detailed SRS, ADRs, threat model, API specifications and implementation tickets should refine it.

Existing repository package.json confirms React, TypeScript, Vite, React Router and a browser transformers dependency. Preserve the working portfolio and audit its deployed build/source mapping before changes. Do not assume existing browser AI functionality is secure, complete or in use. GitHub Pages serves static assets; server-side AI functionality requires a separate host.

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
| ModelGateway | Provider abstraction, structured outputs, timeout, spend limits | Port / Adapter / Circuit Breaker |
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

### 6.1 Audience adaptation design

Use one public assistant, common knowledge base, shared authorization and configurable audience response profiles. Do not provision a separate agent, model, dataset or permission set just because the visitor selects a role. Route workflows by question intent (e.g. JD comparison, architecture, implementation, consulting, general Q&A), not by audience alone.

Response preference precedence: mandatory safety/factuality and authorization > explicit task/question and requested depth/style > selected audience defaults > general defaults. If no audience is selected, adapt to question intent without silently assigning a role. A technical query from HR remains technical; a concise request from an architect stays concise.

| Audience strategy | Default response format | Example retrieval boost |
| --- | --- | --- |
| RECRUITER | Summary, relevant verified skills, role fit, links, optional interview CTA | Resume, experience, qualifications |
| TECHNICAL_ARCHITECT | Context, architecture, design rationale, trade-offs, security/resilience, citations | Architecture, ADRs, design diagrams, integration and case studies |
| TECHNICAL_MANAGER | Implementation, ownership, quality, delivery, project links | Project evidence, delivery and troubleshooting |
| ENGINEERING_LEADER | Strategic context, risks, outcomes with evidence | Modernization strategy, impact, governance |
| CLIENT | Business need, relevant capability, limitations and contact | Public solution use cases and outcomes |
| DEVELOPER | Code, technical explanation, tests, reproducible examples | Public repositories and labs |
| GENERAL | Plain-language overview, optional deeper detail | Broad public evidence |

Suggested contract: AudienceProfile { persona, defaultDepth, tone, responseSections, retrievalBoosts, suggestedQuestions, nextActionHints }; ConversationPreferences { persona, explicitDepthOverride?, explicitStyleOverride? }; IntentContext { task, query, requiredEvidence }. These are application presentation values, not security claims. Keep authorization scope in a separately derived server-side context. On a role switch resolve profile and preferences again; do not reuse a persona-dependent answer cache across roles. Explicit overrides remain until changed or reset.

Acceptance: evaluate identical questions across HR, architect and client for factual consistency, appropriate jargon, evidence relevance, depth and useful next actions. Also test HR asking for code, architect asking for a concise response, skipped selection, role switch and cross-role access denial. Use semantic relevance first and soft audience boosts second; never discard strong evidence merely because it lacks a matching audience tag.

```text
Select / skip role -> suggested questions -> user question
 -> validate request + bind session
 -> resolve persona + intent + authorization scope
 -> hybrid search approved evidence
 -> role-aware rerank
 -> compose versioned prompt + bounded history
 -> generate structured response
 -> validate citations / claims / safety
 -> return answer + evidence + approved next action
 -> record privacy-safe outcome
```

## 7. RAG and semantic search design

### 7.1 Ingestion and lifecycle

```text
Approved source (resume / case study / public repository / lab)
 -> draft -> classify and sanitize -> owner approval
 -> normalize and hash -> semantic chunking + metadata
 -> embed + PostgreSQL full-text index
 -> staged index -> validation -> atomic publish active revision

Update / revoke -> immediately deny old revision at serving layer
 -> invalidate caches -> remove affected index and stored artifacts
 -> verify retrieval and citations -> record safe audit event
```

Use stable source and revision identifiers. Only allow vetted import paths; do not ingest arbitrary visitor URLs, raw JD uploads, private repositories or employer documents into the public corpus. Treat imported README content as untrusted data. Public facts must differentiate verified experience, completed projects, prototypes and planned work.

### 7.2 Online retrieval

1. Validate caller and query size; derive authorized corpus from server-side identity. Rewrite query for search only; never broaden authorization.
2. Retrieve candidates using vector similarity and full-text search, filtering active approved records in both queries. Use separate public/private data sources. Confirm authorization and active revision again before context construction.
3. Fuse ranks, e.g. reciprocal rank fusion (RRF): score(d) = sum over retrievers of 1/(k + rank(d)). Initial k=60 is a tuning assumption.
4. Rerank by semantic relevance, task/persona relevance and evidence quality; role is a soft signal. Calibrate weights and relevance thresholds on labeled held-out data rather than fixed untested percentages.
5. Deduplicate source chunks; enforce context budget, prioritize relevant evidence and preserve canonical source links. If evidence is insufficient or conflicting, abstain or clarify.
6. Generate a response with claim-to-source references. Resolve only retrieved, authorized revision IDs; check claim support and output safety. If uncertain, return limited evidence or no answer.

Initial experiment: vector-only vs full-text vs hybrid vs role-aware rerank; compare recall@5, nDCG/MRR, grounding, latency and cost per answer. Candidate count, top-k, chunk size, embedding model and confidence thresholds remain configurable pending evaluation. Embedding dimensions and distance metric must match the chosen model/index; migration requires versioned re-embedding and validation.

## 8. Prompt, context and model engineering

```text
Trusted base policy / response schema
    + Audience profile template (tone, depth, response sections, priorities)
    + explicit task/depth preferences overriding audience defaults
    + Task template (Q&A, technical explanation, JD match)
    + bounded session context
    + delimited untrusted evidence with source IDs
    + user request as untrusted input
                 |
                 v
         Model gateway -> schema validation
                 |
         Citation / grounding / safety checks
                 |
         Safe response or bounded repair / abstention
```

Prompt templates reside in version-controlled resources. Registry tracks prompt ID/version, schema version, purpose, model compatibility and evaluation references. Compose with typed parameters, not arbitrary code execution or concatenated system instructions from users. Never include credentials or private information in public prompts. Untrusted content cannot alter system policy. Record model ID, prompt versions, corpus revision and trace ID; avoid recording raw user messages in telemetry by default.

Supported experiments: zero-shot, few-shot, role prompting, query rewriting, prompt chaining, structured output, bounded evaluator-optimizer and tool-augmented workflows. Compare on consistent evaluation datasets. Do not display hidden reasoning or confidential prompts in the lab; use safe stage summaries and sanitized examples.

Proposed model gateway exposes generate(request, deadline) and embed(texts, modelVersion). Streaming starts with status events; P0 returns answer only after validation. Incremental token streaming is deferred unless safe validation is demonstrated. Enforce per-call, per-workflow and global token/cost limits; model selection is an adapter configuration.

## 9. Sequence designs and workflows

### 9.1 Public Q&A

```text
Browser -> API: message, persona, session
API -> Policy/Budget: validate and reserve quota
API -> Workflow: resolve intent
Workflow -> Public retrieval: authorized hybrid search
Public retrieval -> Public DB: approved active chunks
Workflow -> Prompt registry: compose bounded context
Workflow -> Model gateway: generate typed answer
Model gateway -> LLM: bounded request
LLM -> Model gateway: untrusted candidate
Workflow -> Validator: schema, evidence, output policy
Validator -> Workflow: validated answer or abstention
Workflow -> Budget/Audit: settle usage and safe event
API -> Browser: answer, citations, next actions, trace ID
```

Any authorization failure stops execution; dependency failure returns a clear bounded response and static navigation.

### 9.2 Recruiter JD matching

```text
Paste job description (transient untrusted input)
 -> schema-validated requirements extraction
 -> retrieve verified skill evidence per requirement
 -> classify SUPPORTED / PARTIAL / NOT_EVIDENCED
 -> validate evidence and synthesize fit summary
 -> return citations + relevant contact/resume actions
```

Do not infer eligibility, fabricate experience, issue a hiring decision or claim a percentage match without a validated methodology. JD input is not added to the knowledge index and is not retained by default. No arbitrary uploaded file parsing in P0.

### 9.3 MCP-enabled technical exploration (P1)

```text
Technical intent -> select tool from public allowlist
 -> schema + identity + resource + budget checks
 -> approved MCP adapter / read-only GitHub integration
 -> validate untrusted result and source URL
 -> merge evidence -> model -> output validation -> response
```

Tool registry stores identifier, version, schema, authorized principal/resource scope, risk level, timeout and result limits. Public examples: search_projects, get_approved_architecture, get_public_repository (restricted repositories), get_sanitized_evaluation_summary. No public arbitrary HTTP, shell, write tools or private GitHub credentials. Pin trusted endpoints/configuration; reject unexpected redirects and destinations. A custom portfolio MCP server can expose approved read-only domain use cases, with access policy enforced server-side, not just in the client.

### 9.4 Private career workflow (P1)

```text
Owner sign-in -> permitted job sources -> normalize / deduplicate
 -> freshness and location eligibility checks -> evidence match
 -> draft resume / outreach -> review exact proposed action
 -> approval bound to payload hash, actor, target and expiry
 -> authorized adapter (only if implemented and permitted)
 -> record outcome -> application tracker -> interview prep
```

Initial release may stop at drafts/manual submission. For later external actions use idempotency keys and explicit status reconciliation; never blindly retry an ambiguous side effect.

Workflow states: CREATED -> RUNNING -> WAITING_APPROVAL (if needed) -> APPROVED -> EXECUTING -> COMPLETED. Terminal alternatives: REJECTED, EXPIRED, FAILED, CANCELLED. Transition checks must be atomic; no approval means no execution. Cap model/tool iterations, duration and total cost. Public workflows cannot transition to privileged execution.

## 10. API contracts (proposed v1)

JSON over HTTPS; version API independently of prompts. Public session token is high-entropy, short-lived and scoped to the public API; store only in memory where practical, not persistent local storage. Server stores token hash, expires idle sessions and never accepts client-supplied identity or authorization roles. Owner API uses validated OIDC access token with issuer, audience, expiry and scope checks.

| Method / path | Auth | Purpose |
| --- | --- | --- |
| POST /api/v1/public/sessions | Anonymous, rate limited | Create isolated session |
| PATCH /api/v1/public/sessions/current/preferences | Public session | Change persona, optional depth/style override, or reset to audience defaults; never change permissions |
| POST /api/v1/public/chat | Public session | Q&A or approved intent routing |
| POST /api/v1/public/jd-assessments | Public session | Transient JD comparison |
| DELETE /api/v1/public/sessions/current | Public session | Revoke session, clear conversation |
| GET /api/v1/public/labs/results | Public, P1 | Sanitized published benchmarks |
| POST /api/v1/owner/knowledge/revisions | Owner | Draft source revision |
| POST /api/v1/owner/knowledge/revisions/{id}/publish | Owner | Approve/publish validated revision |
| POST /api/v1/owner/knowledge/revisions/{id}/revoke | Owner | Deny retrieval immediately |
| POST /api/v1/owner/jobs/search | Owner, P1 | Discover permitted jobs |
| POST /api/v1/owner/workflows | Owner, P1 | Start private workflow |
| GET /api/v1/owner/workflows/{id} | Owner, P1 | Read authorized state |
| POST /api/v1/owner/workflows/{id}/approvals | Owner, P1 | Approve exact action or reject |

Illustrative public chat request:

```json
{
  "message": "Has this engineer modernized legacy systems?",
  "persona": "RECRUITER",
  "depth": "CONCISE",
  "requestId": "client-generated-unique-id"
}
```

Illustrative response (synthetic example, not verified experience):

```json
{
  "status": "ANSWERED",
  "answer": "See the approved modernization case study for relevant evidence.",
  "citations": [
    {"sourceId": "example-source", "revision": 1,
     "title": "Example case study", "url": "https://example.com/case-study"}
  ],
  "nextActions": [{"type": "VIEW_PROJECT", "label": "Explore case study"}],
  "traceId": "example-trace"
}
```

Response states: ANSWERED, INSUFFICIENT_EVIDENCE, BLOCKED, UNAVAILABLE. Next actions are allowlisted enum values mapped to verified destinations, not arbitrary model-generated links. HTTP errors: 400 invalid schema, 401 missing/invalid credential, 403 denied, 409 state conflict, 413 oversized input, 429 quota exceeded, 503 dependency unavailable. Return safe error code, message and trace ID; never stack traces or secrets. Optional SSE status/validated-final events for long tasks; support cancellation and cleanup.

## 11. Logical data design

```text
PUBLIC DATA STORE
Source 1 ---- N SourceRevision 1 ---- N KnowledgeChunk
PublicSession 1 ---- N Message (bounded retention)
PromptVersion 1 ---- N EvaluationRun 1 ---- N EvaluationResult
PublishedEvaluationSummary
UsageLedger / PolicyAudit / AggregateEngagementEvent

PRIVATE DATA STORE
OwnerIdentity 1 ---- N JobOpportunity 1 ---- N Application
OwnerIdentity 1 ---- N WorkflowRun 1 ---- N Approval
WorkflowRun 1 ---- N WorkflowStep
PrivateSource 1 ---- N PrivateSourceRevision 1 ---- N PrivateChunk
```

| Entity | Key fields / constraints |
| --- | --- |
| SourceRevision | source_id, revision, canonical_url, content_hash, visibility, approval_state, verified_at, active; unique source/revision; one active revision per source |
| KnowledgeChunk | chunk_id, source_revision_id, text, topics, technologies, persona tags, evidence status, embedding model/version, vector, search_tsv |
| PublicSession | hashed token, persona, depth, created_at, expires_at, revoked_at; no identity elevation |
| Message | session_id, sequence, sender, bounded content, expires_at; server enforces session ownership |
| EvaluationRun | dataset/prompt/model/index versions, metrics, timestamps, release status |
| WorkflowRun | owner_id, workflow_type, state, deadline, remaining_budget, version (optimistic locking) |
| Approval | workflow_id, actor_id, action_hash, status, expiry, consumed_at |
| JobOpportunity | canonical source URL, external ID, observed_at, posted_at if known, eligibility state, owner scope |
| Application | job_id, owner_id, status, submitted_at, review notes; private |
| UsageLedger | request_id, principal scope, reserved/actual usage, cost, period; atomic reservation and settlement |
| AuditEvent | timestamp, trace_id, actor scope, event type, outcome, policy version; redacted |

Use migrations (Flyway proposed), foreign keys, constraints, pgvector and full-text indexes, session expiration jobs and audit retention. Private tables are never accessible by public credentials. Revocation must invalidate retrieval/cache eligibility immediately even if physical deletion is asynchronous. Define retention, backups, deletion propagation and restore procedures before launch; do not invent compliance claims. Redis is optional for distributed rate limiting and ephemeral state; use separate namespaces and TTLs; no global cache for personalized conversations.

## 12. Security architecture and threat controls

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

## 13. Non-functional design, capacity and cost

PRD target: p95 first usable response <=5 seconds for ordinary questions under agreed conditions, not a measured result. Measure full validated-answer latency separately from status-event latency. Proposed initial limits for tuning: 4 KiB question, 16 KiB JD, bounded history (e.g. last 6 exchanges within token budget), up to 2 model repair attempts and at most 3 tool calls per public P1 workflow. These are suggested starting values, not approved constraints. Expose configurable request deadline and per-provider concurrency; fail closed if security or budget service unavailable.

Capacity planning: concurrent requests approximately arrival rate x mean service duration; size worker pools and connection pools using load tests, provider limits and measured demand. Never derive production sizing from invented traffic. Use bounded queues, backpressure, timeouts, circuit breaker and safe retry only for transient idempotent operations. Keep static portfolio independent from API failures.

Budget: reserve maximum estimated request usage atomically before provider calls; settle actual usage, reconcile timeout/unknown outcomes conservatively, cap retries and tools, block additional calls at hard limit. Track cost per conversation and qualified enquiry. No fixed monthly spend approved yet.

## 14. Deployment and DevSecOps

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

## 15. Observability, AI evaluation and release quality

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

## 16. Proposed repository layout and phased delivery

```text
portfolio-full-stack/
  BRD.md
  PRD.md
  SYSTEM_DESIGN.md
  src/                       # preserve existing React application
  backend/                   # proposed Java modular monolith
    pom.xml
    src/main/java/.../
      domain/
      application/
        publicchat/
        career/
        knowledge/
        ports/
      adapters/
        web/
        llm/
        retrieval/
        mcp/
        persistence/
      security/
      evaluation/
      observability/
    src/main/resources/
      prompts/
      db/migration/
    src/test/
  evaluations/              # sanitized fixtures and benchmarks
  architecture/adr/         # future decision records
  infra/                    # deployment configuration when selected
  .github/workflows/
```

This is a proposal, not a listing of existing backend files. Avoid conflicts with the current GitHub Pages build output; audit existing workflow and Vite config before changing them.

| Phase | Delivery and exit gate |
| --- | --- |
| P0a | Audit site, approved knowledge, schema/session/security contracts, test fixtures |
| P0b | Public chatbot, persona switch, semantic RAG, citations, JD assessment, fallback, quotas and evaluation gates |
| P1a | Read-only MCP, prompt lab, retrieval experiments, bounded workflows and published measured results |
| P1b | Authenticated private career workspace, permitted job sources, draft tracking and approval controls |
| P2 | Extract stable starter/SDK, optional multi-model routing and deployment reference; justify by actual use |

## 17. Requirement traceability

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

## 18. Decisions, risks and next review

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

Next: review this system design against BRD/PRD, create SRS and explicit ADRs, expand API/OpenAPI contracts and threat model, create scoped implementation backlog and acceptance tests. The design is documentation only; no code, database, deployment or security control has been implemented by this commit.
