# Low-Level Design (LLD) — Persona-Aware AI Portfolio & Career Acceleration Platform

| Field | Value |
| --- | --- |
| Version | 1.2 — implementation and verification handoff |
| Date | 2026-12-04 |
| Status | Proposed for architecture review; not implemented |
| Scope | Implementation-oriented contracts, data model, algorithms, workflows, controls and test gates |
| Business requirements | [BRD.md](./BRD.md) |
| Product requirements | [PRD.md](./PRD.md) |
| Design index | [SYSTEM_DESIGN.md](./SYSTEM_DESIGN.md) |
| Companion design | [HLD.md](./HLD.md) |
| Source baseline | [System Design v1.2](https://github.com/anupdavin/portfolio-full-stack/blob/7ea5507562afea9ac5316efc99ebd119401ca3af/SYSTEM_DESIGN.md) |

## 1. Implementation overview and module contracts

Implement the proposed HLD using Java 21, Spring Boot and model adapters, with the existing React/TypeScript frontend. The domain and application core depend on interfaces, not model SDKs or database implementation classes. The following names are proposed contracts rather than existing code.

| Module / class | Inputs / outputs | Dependency and responsibility |
| --- | --- | --- |
| ChatController | ChatRequest -> ChatResponse | Validate transport schema; resolve scoped session through server security |
| PublicChatFacade | PublicChatCommand -> ValidatedAnswer | Coordinate public use cases; only public ports |
| AudienceProfileRegistry | Audience enum -> AudienceProfile | Resolve configurable tone, evidence boosts and default depth |
| IntentRouter | Query + bounded context -> Intent | Choose allowed task; no permission elevation |
| RetrievalService | AuthorizedPublicQuery -> EvidenceBundle | Hybrid search, ranking, source eligibility |
| PromptComposer | EvidenceBundle + AudienceContext + Task -> ModelRequest | Versioned templates and bounded token budget |
| ModelGateway | ModelRequest + Deadline -> CandidateResponse | Provider adapter, native prompt cache policy, timeout, usage settlement |
| CachePort / CacheEligibilityPolicy | Versioned scoped key -> optional cached value | Cache-aside, TTL, bounded wait, invalidation |
| ResponseValidator | CandidateResponse + EvidenceBundle -> ValidatedAnswer | Enforce schema, evidence, safety and next-action allowlist |
| ToolGateway | AuthorizedToolCommand -> ToolResult | Check schema, scope, deadline, network and side-effect approval |
| KnowledgePublisher | ApprovedSourceRevision -> PublishedRevision | Idempotent ingestion, activation, revocation |
| WorkflowEngine | WorkflowCommand -> WorkflowState | Bounded state machine; approvals with optimistic locking |
| EvaluationRunner | EvaluationConfig -> EvaluationRun | Versioned test fixtures, deterministic checks and reviewed scores |
| BudgetPort / AuditPort | Scoped events -> Reservation / acknowledgement | Atomic quotas and redacted audit |

```text
adapters.web -> application.usecases -> domain + application.ports
                                        ^
                                        |
adapters.llm / persistence / mcp implement outbound ports

security policy checks at ingress, retrieval, tool execution and output.
No controller or model may construct a private scope from a public persona.
```

Illustrative orchestration pseudocode (not compiled):

```text
chat(sessionCredential, request):
    scope = policy.resolvePublicSession(sessionCredential)
    validateSchemaAndSize(request)
    budget = reserveWithinLimits(scope, request.id)
    try:
        prefs = audienceRegistry.resolve(scope.session, request)
        intent = router.classifyAllowedTask(request, prefs)
        evidence = retrieval.searchAuthorized(scope, intent, prefs)
        if evidence.insufficientForFactualQuestion: return abstain()
        candidate = model.generate(prompt.compose(intent, prefs, evidence),
                                   budget.deadline)
        answer = validator.validate(candidate, evidence, scope)
        return answer or boundedRepairOrAbstain()
    finally:
        settleOrReconcileBudget(budget)
        auditRedactedOutcome()
```

Any required authorization failure prevents execution. Validate current source eligibility again before context assembly and emission. If a source is revoked during generation, discard affected answer and retry safely within budget or abstain. Never expose unvalidated token streams.

## 2. Audience personalization and session design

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

### 2.1 Audience adaptation design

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

## 3. RAG, vector storage and retrieval

### 3.1 Ingestion and lifecycle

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

### 3.2 Online retrieval

1. Validate caller and query size; derive authorized corpus from server-side identity. Rewrite query for search only; never broaden authorization.
2. Retrieve candidates using vector similarity and full-text search, filtering active approved records in both queries. Use separate public/private data sources. Confirm authorization and active revision again before context construction.
3. Fuse ranks, e.g. reciprocal rank fusion (RRF): score(d) = sum over retrievers of 1/(k + rank(d)). Initial k=60 is a tuning assumption.
4. Rerank by semantic relevance, task/persona relevance and evidence quality; role is a soft signal. Calibrate weights and relevance thresholds on labeled held-out data rather than fixed untested percentages.
5. Deduplicate source chunks; enforce context budget, prioritize relevant evidence and preserve canonical source links. If evidence is insufficient or conflicting, abstain or clarify.
6. Generate a response with claim-to-source references. Resolve only retrieved, authorized revision IDs; check claim support and output safety. If uncertain, return limited evidence or no answer.

Initial experiment: vector-only vs full-text vs hybrid vs role-aware rerank; compare recall@5, nDCG/MRR, grounding, latency and cost per answer. Candidate count, top-k, chunk size, embedding model and confidence thresholds remain configurable pending evaluation. Embedding dimensions and distance metric must match the chosen model/index; migration requires versioned re-embedding and validation.

### 3.3 Knowledge ingestion, chunking and embeddings

| Source type | Chunking / metadata strategy |
| --- | --- |
| Resume / professional experience | Separate employment roles, skills, responsibilities and verified achievements; preserve date and source section |
| Architecture case studies | Keep problem, constraints, decisions, alternatives and outcomes linked; retain approved diagram reference |
| Public GitHub repositories | Allowlisted README/design docs and relevant public code; preserve path, commit/revision and heading |
| Certifications / skills | Small factual entries with verification status, dates and evidence URL |
| AI labs / evaluations | Versioned experiment method, dataset description, measured result and limitations; distinguish simulations |
| Client-facing capability descriptions | Business problem, relevant evidence, scope and limitations; no unapproved commercial promises |

Suggested experiment baseline: target 300–600 tokens per prose chunk, 50–100 tokens overlap only where needed, with section-aware boundaries and smaller factual chunks. These are starting values, not validated limits. Avoid splitting code blocks or separating a claim from its caveats. Retain heading/parent IDs for neighboring context where authorized. Use normalized content hashes to avoid duplicate work; updates produce immutable source revisions.

Embedding model and generation model are independent. Use an EmbeddingPort with provider, model ID, version, dimension, distance metric and normalization policy. Use compatible query/document encoders from the same configured model family. Never compare vectors from incompatible model spaces. No embedding provider/dimension is selected yet. Batch ingestion with bounded retries; reject zero, malformed or dimension-mismatched vectors. Cache only by content hash, model version and authorized corpus. Do not ingest visitor conversations or job descriptions automatically. Owner reviews source and provider data-handling terms before any content leaves the application boundary.

Re-embedding: build a new model-version index or physical table, verify retrieval quality and completeness, atomically switch active index generation, retire old artifacts per retention policy. Revoke access to withdrawn sources immediately across all index generations and caches; do not wait for physical cleanup.

### 3.4 Vector storage schema and retrieval contracts

```text
Source (source_id)
   1 --- N SourceRevision (revision_id, state, active, hash)
                1 --- N KnowledgeChunk (chunk_id, ordinal, text,
                        heading, topic, skills, persona_tags,
                        evidence_status, source_span, content_hash)
                              1 --- N ChunkEmbedding
                                      (chunk_id, model_version,
                                       embedding, created_at)

EmbeddingModelConfig (model_version, provider, model_id,
                      dimension, metric, active_generation)
IngestionJob (job_id, revision_id, status, attempts, error_code)
```

Use unique (revision_id, ordinal) and (chunk_id, model_version) keys; foreign keys; model-specific vector dimensionality and compatible indexes. One active approved revision per source. Store searchable text separately from vectors; citations reference immutable approved revision IDs and canonical URLs, not embedding IDs. Search metadata contains public-safe tags and evidence quality, not private salary, identities or permissions inferred from persona.

Illustrative SQL below assumes an example 768-dimensional embedding model and cosine distance. Replace 768 and model configuration together before implementing; this is not an approved database migration. Named parameters are bound by the server. A physical public serving corpus/table contains only approved public data and uses a separate read-only runtime database role; additionally apply active source checks. The owner ingestion credential is separate.

```sql
-- Provision extension with a migration/admin role.
CREATE EXTENSION IF NOT EXISTS vector;

-- Illustrative public serving table; one embedding generation.
CREATE TABLE public_search_chunk (
    chunk_id uuid PRIMARY KEY,
    source_revision_id uuid NOT NULL,
    source_url text NOT NULL,
    content text NOT NULL,
    persona_tags text[] NOT NULL DEFAULT '{}',
    evidence_status text NOT NULL,
    active boolean NOT NULL DEFAULT false,
    embedding_model_version text NOT NULL,
    embedding vector(768) NOT NULL,
    search_tsv tsvector GENERATED ALWAYS AS
      (to_tsvector('english', content)) STORED
);
CREATE INDEX public_chunk_fts
    ON public_search_chunk USING gin(search_tsv);
CREATE INDEX public_chunk_active_model
    ON public_search_chunk(active, embedding_model_version);
-- Optional AFTER exact-search benchmark:
-- CREATE INDEX public_chunk_hnsw ON public_search_chunk
--     USING hnsw (embedding vector_cosine_ops);

-- Vector candidates: cosine distance (smaller is closer).
SELECT chunk_id, source_revision_id, content,
       embedding <=> CAST(:query_embedding AS vector(768)) AS distance
FROM public_search_chunk
WHERE active = true
  AND embedding_model_version = :active_model_version
ORDER BY embedding <=> CAST(:query_embedding AS vector(768))
LIMIT :candidate_limit;

-- Keyword candidates from the same eligible generation.
SELECT chunk_id, source_revision_id, content,
       ts_rank_cd(search_tsv, websearch_to_tsquery('english', :query)) AS rank
FROM public_search_chunk
WHERE active = true
  AND embedding_model_version = :active_model_version
  AND search_tsv @@ websearch_to_tsquery('english', :query)
ORDER BY rank DESC, chunk_id
LIMIT :candidate_limit;
```

The sample serving-table schema is intentionally simplified; the production design must link to authoritative source/revision metadata and enforce eligibility transactionally. Run both searches against the same active corpus snapshot; confirm current approval before returning citations. Approximate indexes can return fewer eligible candidates under selective filters; benchmark against exact filtered retrieval and tune supported scan settings or fall back to exact. Never relax access checks to improve recall.

Proposed ports (Java-like contracts, not compiled code):

```java
interface EmbeddingPort {
    EmbeddingVector embed(SearchText text, EmbeddingModelId model);
}
interface PublicRetrievalPort {
    List<EvidenceCandidate> search(AuthorizedPublicQuery query);
}
interface EvidenceReranker {
    List<RankedEvidence> rank(
        List<EvidenceCandidate> candidates, AudienceContext audience);
}
interface KnowledgePublisher {
    PublishedRevision publish(ApprovedSourceRevision revision);
    void revoke(SourceRevisionId revision);
}
```

Authorization context is server-created; the public controller cannot supply private scope, and a persona is not a permission. Provide separate private retrieval interfaces and credentials. Start with PostgreSQL adapter; keep an interchangeable vector storage abstraction to avoid coupling domain use cases to SQL or a particular vendor.

### 3.5 Role-aware semantic retrieval example

Common question: "Has this engineer moved legacy applications to modern platforms?"

| Stage | HR / recruiter | Technical / solution architect | Potential client |
| --- | --- | --- | --- |
| Semantic query | Same underlying modernization intent | Same underlying modernization intent | Same underlying modernization intent |
| Candidate corpus | Shared approved professional evidence | Shared approved professional evidence | Shared approved professional evidence |
| Soft reranking | Experience, skills and verified role fit | Design choices, migration case study, security, trade-offs | Business need, capabilities, supported impact |
| Context/prompt | Concise, accessible | Technical depth and architecture rationale | Business-oriented explanation and realistic scope |
| Response | Cited career summary | Cited architectural analysis | Cited capabilities and enquiry option |

The question and explicit depth override take precedence over the audience default. No evidence is discarded simply because the persona tag differs. Do not treat vector distance as truth, confidence percentage or job-fit score. Exact terms (e.g. Java 21, OAuth2, MCP) benefit from the keyword path while paraphrases benefit from vector retrieval. RRF combines rank positions rather than uncalibrated raw vector and text scores. Optional reranker improves relevance only if benchmarked.

### 3.6 RAG evaluation, operations and release criteria

| Check | Method |
| --- | --- |
| Retrieval quality | Human-labeled queries across HR, architect, manager, CTO, client, developer and general; recall@5 target >=85%, plus precision@k and nDCG/MRR |
| Reranking value | Compare vector-only, full-text, hybrid and hybrid+persona ranking using same held-out set |
| Grounding | >=95% human-reviewed factual claims supported; 100% emitted citations resolve to approved sources |
| Role personalization | Same-question cross-persona comparison, explicit override and skip tests; >=90% persona/task relevance |
| Security | Zero observed critical leakage in defined regression suite; test withdrawn sources, malicious retrieved text, cross-session/owner isolation |
| Index quality | Embedding version/dimension, active revision consistency, duplicate chunk rate, stale-source and reindex recovery tests |
| Performance/cost | Measure p50/p95 retrieval and end-to-end latency, candidate count, embedding/model token cost, index size and resource use |
| Failure behavior | Empty/weak/conflicting results -> grounded abstention; provider/index outage -> bounded retry/fallback; never generate unsupported facts |

Targets are inherited from the PRD and remain provisional, not results. Trace retrieval strategy, active embedding/index version, selected source IDs, timing and validation decisions without raw visitor queries by default. Expose only sanitized benchmark summaries to the public AI engineering lab. Publish owner-approved source updates through staging, smoke tests and atomic activation; preserve rollback only for still-authorized revisions. Document backup/restore, version migration, revocation and deletion verification.

Technical references: [pgvector documentation](https://github.com/pgvector/pgvector), [PostgreSQL text-search indexes](https://www.postgresql.org/docs/current/textsearch-indexes.html), [PostgreSQL text-search controls](https://www.postgresql.org/docs/current/textsearch-controls.html).

### 3.7 Retrieval ranking algorithm and evidence contract

```text
searchAuthorized(scope, query, preferences):
  require scope == PUBLIC_READ for public corpus
  generation = resolveActiveEmbeddingGeneration()
  vector = embed(query.normalizedText, generation.model)
  vectorCandidates = exactOrBenchmarkedANN(vector, scope, generation)
  keywordCandidates = fullText(query.searchTerms, scope, generation)
  fused = reciprocalRankFusion(vectorCandidates, keywordCandidates)
  ranked = softAudienceRerank(fused, query.intent, preferences)
  eligible = recheckActiveApprovedRevisions(ranked)
  evidence = deduplicateAndFitContextBudget(eligible)
  return EvidenceBundle(evidence, generation, retrievalConfigVersion)
```

EvidenceCandidate includes chunk ID, source revision ID, canonical URL, content, heading/span, evidence status, retrieval rank and generation ID. Keep raw vector distance distinct from fused rank and reranker score. Missing candidates contribute zero to RRF; deterministic ties use stable chunk IDs. Keep exact semantic relevance primary; role boosts never expand permissions. Check retrieval adequacy using labeled calibration data rather than arbitrary confidence percentages. Revalidate citations at response emission. Provider/index failures return controlled unavailable or approved limited-evidence results, never fabricated claims.

## 4. Prompt, context and model engineering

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

## 5. Sequence designs and workflows

### 5.1 Public Q&A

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

### 5.2 Recruiter JD matching

```text
Paste job description (transient untrusted input)
 -> schema-validated requirements extraction
 -> retrieve verified skill evidence per requirement
 -> classify SUPPORTED / PARTIAL / NOT_EVIDENCED
 -> validate evidence and synthesize fit summary
 -> return citations + relevant contact/resume actions
```

Do not infer eligibility, fabricate experience, issue a hiring decision or claim a percentage match without a validated methodology. JD input is not added to the knowledge index and is not retained by default. No arbitrary uploaded file parsing in P0.

### 5.3 MCP-enabled technical exploration (P1)

```text
Technical intent -> select tool from public allowlist
 -> schema + identity + resource + budget checks
 -> approved MCP adapter / read-only GitHub integration
 -> validate untrusted result and source URL
 -> merge evidence -> model -> output validation -> response
```

Tool registry stores identifier, version, schema, authorized principal/resource scope, risk level, timeout and result limits. Public examples: search_projects, get_approved_architecture, get_public_repository (restricted repositories), get_sanitized_evaluation_summary. No public arbitrary HTTP, shell, write tools or private GitHub credentials. Pin trusted endpoints/configuration; reject unexpected redirects and destinations. A custom portfolio MCP server can expose approved read-only domain use cases, with access policy enforced server-side, not just in the client.

### 5.4 Private career workflow (P1)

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

## 6. API contracts (proposed v1)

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

## 7. Logical data design

```text
PUBLIC DATA STORE
Source 1 ---- N SourceRevision 1 ---- N KnowledgeChunk
KnowledgeChunk 1 ---- N ChunkEmbedding (per model version)
EmbeddingModelConfig / IngestionJob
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
| KnowledgeChunk | chunk_id, source_revision_id, ordinal, heading, text, content hash, topics, technologies, persona tags, evidence status, source span, search_tsv |
| ChunkEmbedding | chunk_id, model version, vector (model-specific dimension), created_at; unique chunk/model |
| EmbeddingModelConfig | provider, model ID/version, dimensions, metric, active generation |
| IngestionJob | revision ID, status, bounded attempts, error code; no raw secrets |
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

## 8. Security architecture and threat controls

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

## 9. Non-functional design, capacity and cost

PRD target: p95 first usable response <=5 seconds for ordinary questions under agreed conditions, not a measured result. Measure full validated-answer latency separately from status-event latency. Proposed initial limits for tuning: 4 KiB question, 16 KiB JD, bounded history (e.g. last 6 exchanges within token budget), up to 2 model repair attempts and at most 3 tool calls per public P1 workflow. These are suggested starting values, not approved constraints. Expose configurable request deadline and per-provider concurrency; fail closed if security or budget service unavailable.

Capacity planning: concurrent requests approximately arrival rate x mean service duration; size worker pools and connection pools using load tests, provider limits and measured demand. Never derive production sizing from invented traffic. Use bounded queues, backpressure, timeouts, circuit breaker and safe retry only for transient idempotent operations. Keep static portfolio independent from API failures.

Budget: reserve maximum estimated request usage atomically before provider calls; settle actual usage, reconcile timeout/unknown outcomes conservatively, cap retries and tools, block additional calls at hard limit. Track cost per conversation and qualified enquiry. No fixed monthly spend approved yet.

### 9.1 Cache policy and deadline design

#### Cache inventory and starting TTLs

These are proposed tuning defaults, not measured or approved production settings. Use expire-after-write (hard TTL), size/weight bounds and a maximum absolute lifetime. Cache hits must not extend hard TTL. Caches are optimizations, not authoritative storage.

| Cache | Scope / stored value | Initial TTL | Local maximum | MVP status |
| --- | --- | --- | --- | --- |
| prompt-template | Immutable compiled trusted base/audience/task templates, versioned | 60 min | 256 entries | P0 |
| public-source-metadata | Approved public titles/URLs and revision metadata; never use as sole authorization proof | 10 min | 2,000 | P0 |
| approved-embedding | Vectors for approved source text or curated public FAQ queries; model-versioned | 24 h | 2,000 | P0 |
| public-retrieval | Ranked chunk/revision IDs for curated public, context-free questions | 5 min | 500 | P0 |
| public-tool-result | Approved read-only GitHub/project output; validated resource and freshness | 2 min | 200 | P1 |
| exact-public-faq-answer | Validated answer + citations for curated FAQ, role/depth/version-bound | 60 s | 200 | P1, off by default |
| semantic-answer | Similarity-based prior answer reuse | N/A | N/A | Off; requires explicit evaluation and approval |
| provider-prompt-prefix | Provider-managed processing of stable trusted prefix | Provider/model-dependent | Provider-managed | P0 when supported and approved |

These local counts require heap/load testing; use maximumWeight for large vector or tool values, enforce serialized value size and do not put large raw documents in cache. No shared cache for arbitrary visitor queries, JDs, personalized chat histories, private job results, secrets, rejected/failed outputs or unapproved tool responses. Cache embedding work for owner-approved documents and explicitly curated public FAQ text only, never arbitrary visitor input. Persisted source embeddings are in pgvector and survive cache eviction. Per-request temporary memoization may be used for non-sensitive operations; session memory has its own expiry/deletion rules. The cache cannot extend data retention. Optional negative caching is off initially; do not cache access denial or provider errors.

#### Cache keys and invalidation

Canonical serialization + namespaced SHA-256 (or keyed HMAC for any approved non-public identifier; do not hash arbitrary sensitive input into shared keys). Keys must not contain raw prompt/query text or PII. Use environment, corpus scope and schema version in every namespace.

```text
template:env:schema:baseVersion:persona:personaVersion:taskVersion
embedding:env:public:modelVersion:dim:normalization:approvedContentHash
retrieval:env:public:corpusEpoch:embeddingGeneration:rankingVersion:
          policyVersion:persona:depth:task:locale:canonicalFaqId
tool:env:public:toolVersion:policyVersion:resourceRevision:argsDigest
answer:env:public:corpusEpoch:policyVersion:promptVersion:modelConfig:
       outputSchemaVersion:rankingVersion:persona:depth:task:locale:faqId
```

The FAQ ID comes from an owner-approved allowlist of exact context-free questions; do not classify arbitrary user input into a shared answer-cache hit via similarity alone. Disable answer caching for follow-up, time-sensitive, user-specific, or side-effecting workflows. Cache retrieved IDs plus scores rather than full arbitrary prompt context. Re-load authorized active chunks before using them. Store creation time, hard expiry, source revision IDs and version snapshot with cached results. Explicit style/depth overrides either appear in the key or bypass the cache.

Authoritative active corpus generation and policy version must be read from the source of truth, not trusted from stale cache metadata. Changes increment a monotonic generation/epoch transactionally with publication/revocation. Cache get and put check generation and source eligibility; recheck at output emission, discard stale in-flight work, and retry only within remaining budget. Implement eviction via transaction outbox/invalidation events if multiple nodes are introduced. Versioned key isolation and authoritative checks are mandatory even if event delivery is delayed. TTL bounds storage freshness but is not sufficient to enforce revocation. A revocation committed before the final authoritative check blocks release; already delivered bytes cannot be recalled. If eligibility check fails/unavailable, fail closed rather than serving stale evidence. Role switch never reuses role-specific answer keys; model/prompt/tool changes invalidate affected namespaces. Provider caches follow external retention rules; do not resend revoked text as part of a stable prefix.

#### Cache-aside and concurrent loading

```text
resolve(key, deadline, authorizedScope, currentVersion):
    enforce current policy and quota
    if not cacheEligible(request): return boundedLoad(deadline)
    entry = optionalCache.get(key, min(cacheReadTimeout, remaining))
    if entry and notExpired(entry) and versionMatches(entry):
        revalidate active revisions and scope
        if eligible: return entry
    result = boundedSingleFlight(key, deadline, authorizedScope)
    validate schema, source eligibility and current generation
    if approved and cacheEligible(result) and beforeDeadline:
        optionalCache.put(key, result, hardTTL)
    return result
```

Single-flight coalesces identical approved public cache misses only, with bounded waiters, per-caller authorization and deadlines; cancel or detach timed-out waiters, do not let one caller extend the loader's deadline. Optional distributed locks are unnecessary for MVP; if introduced, lease expiry, ownership token and atomic compare/delete must be tested. Add small bounded TTL jitter without extending the configured hard maximum. Eviction and invalidation failures must not fail open. Never blindly retry a model request with unknown billing or an external action. Cache failure bypasses optional cache only; if authority, rate limiter or budget ledger is unavailable, stop protected work.

#### Independent timeouts and budget propagation

| Control | Proposed default | Behavior |
| --- | --- | --- |
| Local cache read/lookup wait | 25 ms | Bypass optional cache on contention |
| Redis connect / command (if enabled) | 200 ms / 100 ms | Bypass optional cache; no unbounded reconnect on request path |
| Single-flight waiter | 250 ms | Bounded live fallback only if quota and capacity permit |
| Database pool acquisition / search statement | 250 ms / 1 s | Cancel or bounded keyword fallback if still authorized |
| Embedding provider call | 2 s | Bounded keyword-only retrieval if evidence is adequate; otherwise unavailable |
| Model request | 8 s | Cancel where supported; account for possibly billed work |
| Public read-only MCP tool | 3 s | Return partial verified evidence or unavailable |
| Ordinary public chat total deadline | 12 s | Deadline shared by all stages, including validation |
| JD / complex public workflow deadline | 30 s | Status events only; final answer validated |
| Anonymous session idle / absolute expiry | 15 min / 60 min | Revoke access, clear according to retention policy |

Numbers are initial configurable caps, not additive guarantees; every stage uses min(stage cap, remaining monotonic deadline minus required validation/cleanup allowance). Ordinary chat p95 first usable response <=5 seconds remains a separate provisional performance target, not a promise that 12-second timeouts satisfy it. Distinguish socket connect/read limits, DB statement cancellation, cache operation deadlines, cache TTL and session expiry. Retries only within remaining time/budget, for known safe transient failures; propagate cancellation where supported and reconcile ambiguous usage. Return 503 controlled unavailable or 429 for quota, preserve static content; no unvalidated streaming. Do not cache timeout/failure responses.

#### Provider-native prompt caching

Application template caching avoids rebuilding immutable instructions. Provider prompt caching is different: the provider may reuse computation for an eligible identical prefix while generating a fresh answer. It is not a Redis copy of the answer. A provider adapter declares support, model eligibility, cache controls, minimum prefix length, retention options, cache metrics and privacy constraints. Do not make provider-specific TTL or savings universal.

```text
STABLE PREFIX (eligible only when policy permits)
  trusted base instructions + approved response schema
  fixed approved tool definitions / stable examples
  optional trusted audience/task template (versioned)
-------------------- provider cache boundary --------------------
DYNAMIC SUFFIX (not explicitly selected for shared caching)
  explicit depth/style + bounded session context
  authorized live RAG evidence with revision IDs
  user query / transient JD / untrusted tool result
```

Actual serialized provider order matters: adapt to SDK/provider ordering, keep stable content byte/token identical and place variable fields/timestamps last. No prompt padding just to reach a threshold. Some providers cache automatically, so exclusion of dynamic suffix from an explicit breakpoint does not guarantee provider-side non-retention. Before launch review actual provider data controls for all transmitted content; if unsuitable do not transmit restricted content to that provider. Do not include secrets or private data in a shared prefix; private workflows use independently approved data handling and no deliberate shared prefix caching by default.

Provider examples: OpenAI supports automatic prefix caching on eligible inputs and models; inspect supported configuration and cached-token usage. Anthropic Messages API supports cache-control breakpoints for eligible prefixes; select explicit stable-prefix boundary and approved retention option. Provider API/version, retention, pricing and exact parameter mapping are deferred until provider selection. See [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [Caffeine eviction](https://github.com/ben-manes/caffeine/wiki/Eviction). Provider miss is normal: generate with fresh approved context and enforce all normal checks. Budget conservatively at uncached rate until actual usage is known.

#### Proposed implementation interfaces and configuration

```java
interface CachePort<K,V> {
    Optional<V> get(K key, Duration timeout);
    void put(K key, V value, Duration ttl, Duration timeout);
    void evict(K key);
}
interface CacheEligibilityPolicy {
    boolean eligible(CacheRequest request, AuthorizationScope scope);
}
interface PromptCachePolicy {
    PromptCachePlan plan(ModelRequest request, ProviderCapabilities capabilities);
}
```

Illustrative Spring Boot custom configuration (not built-in property names or tested code):

```yaml
portfolio:
  cache:
    provider: caffeine
    redis-enabled: false
    exact-faq-answer-enabled: false
    semantic-answer-enabled: false
    ttl:
      prompt-template: 60m
      public-source-metadata: 10m
      approved-embedding: 24h
      public-retrieval: 5m
      public-tool-result: 2m
      exact-public-faq-answer: 60s
    read-timeout: 25ms
    redis-connect-timeout: 200ms
    redis-command-timeout: 100ms
    single-flight-wait: 250ms
  ai:
    prompt-cache:
      mode: provider-supported
      stable-approved-prefix-only: true
      require-provider-privacy-review: true
    timeout:
      chat: 12s
      workflow: 30s
      embedding: 2s
      model: 8s
      tool: 3s
      db-search: 1s
```

Use cache decorator around approved application ports; Caffeine per-cache builder with expiry and weight/size bounds, injected clock/ticker for tests. Redis adapter optional; TLS/auth, key isolation and server/client timeout settings. Cache read/put timeout for an in-process cache is a request wait budget, not a guarantee of preempting arbitrary code. Prefer asynchronous bounded loader execution where calls block. Provider cache configuration is resolved server-side, not user-controlled.

#### Caching observability and test gates

Record per layer hit/miss/bypass/expiry/eviction, load latency, cache size/weight, single-flight wait, version mismatch and stale-source denial; provider cached/read/write input tokens where exposed, uncached tokens, request latency and actual billed cost. No raw keys, prompts or user queries in telemetry. Calculate cache hit rate = hits/(hits+misses), report bypass separately; compare cold vs warm latency and cost using same workload/model/prompt, report cache writes and retention effects. Do not invent savings.

Tests: fake clock expiration; hard TTL not extended by hit; max size/weight; optional-cache timeout/outage bypass; provider cache hit/miss still generates and validates; exact FAQ role/model/prompt key isolation; no shared JD or conversation cache; revoked source during concurrent load; stale invalidation event; authority unavailable fail closed; concurrent cache misses; deadline propagation and cancellation; budget reconciliation; no caching failed results; provider no-support fallback; cold vs warm evaluation equivalence. Add to CI with existing RAG/security tests.

## 10. Observability, AI evaluation and release quality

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

### 10.1 Implementation test matrix

| Area | Representative automated verification |
| --- | --- |
| Audience strategies | Same factual evidence across HR/architect/client; explicit depth override, skip and switch |
| Retrieval | Paraphrase, exact technical keyword, rank fusion, duplicate suppression, zero result, revocation and incompatible vector dimensions |
| Prompt / model | Golden datasets, schema errors, contradictory sources, bounded repair and safe refusal |
| Sessions and policy | Cross-session requests, forged audience, expired token, public-to-owner path denial |
| Tools / workflows | Disallowed tool or destination, invalid arguments, timeout, denied or expired approval, duplicate external action |
| Data lifecycle | Idempotent ingestion, active revision switch, index generation rollback, deletion and cache invalidation |
| Resilience / budgets | Provider outage, concurrent reservations, queue saturation, static fallback |
| Caching / deadlines | TTL, cache bypass, version invalidation, role isolation, provider prefix hit/miss, deadline propagation and cold/warm quality |
| UI and API | Mobile/keyboard navigation, source links, existing portfolio regression, error contracts |
| Release | Critical security tests and PRD evaluation gates pass; reproducible results and owner-approved evidence |

## 11. Proposed repository layout and phased delivery

```text
portfolio-full-stack/
  BRD.md
  PRD.md
  SYSTEM_DESIGN.md            # navigation index
  HLD.md
  LLD.md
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

This is a proposal, not a listing of existing backend files. Vite currently builds to `docs/` with `base: '/portfolio-full-stack/'`; the Pages workflow copies the emitted `index.html` to `404.html`. Keep source documentation at the root (do not put it in generated output). Use the [implementation handoff](./IMPLEMENTATION_HANDOFF.md) for the first build and cutover checks.

| Phase | Delivery and exit gate |
| --- | --- |
| P0a | Single launcher, fixture-backed role selection and static-site regression checks; execute only the W1 scope |
| P0b.1 | Replace the browser answering implementation in the non-production release candidate; add real API, approved evidence, all public personas, citations and static fallback |
| P0b.2 | Enable approved JD handling, enforce final acceptance gates and remove superseded chat assets before public cutover |
| P1a | Read-only MCP, prompt lab, retrieval experiments, bounded workflows and published measured results |
| P1b | Authenticated private career workspace, permitted job sources, draft tracking and approval controls |
| P2 | Extract stable starter/SDK, optional multi-model routing and deployment reference; justify by actual use |

### 11.1 Pilot and cutover contracts

- Keep the P0a role choice in widget memory; initialize to `general`. Map `recruiter`, `architect`, `client` and `general` to stable, synthetic starter-question fixtures. Role changes replace suggestions, not the transcript; a new chat clears both. Do not map personas to authorities. The pilot path must not load the legacy index, a model or the future API. The pilot is opt-in for review; the default build does not enter this path.
- Use one launcher with accessible name and state, explicit role labels, visible focus and keyboard operability. Skipping returns to General. Keep the existing route basename and static navigation independent of chatbot state.
- P0b.1/2: keep legacy and production Q&A paths distinct. On timeout, quota exhaustion or disabled AI, render approved static navigation instead of answering with browser-generated or hardcoded legacy content. Inspect the built artifact and test both pre-cutover and replacement paths; after cutover, verify the superseded corpus URL itself is unavailable. Purge or replace the current hosted asset as appropriate; historical copies are not automatically erased.
- For JD assessment, isolate parsing from ordinary conversation. Exclude the JD body and any text copied from it from persisted state, metrics and debugging. Test with a synthetic marker and assert it never appears in storage, history, logs, shared caches or the corpus. The provider transmission path remains disabled until the actual retention and data-handling controls are approved.

## 12. Requirement traceability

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
| Cache / deadline implementation | FR-21–23 | AC-18–21 | BR-07,08,09 |
| Pilot and cutover | FR-01–03, FR-06–07, FR-10–11 | AC-22–25 | BR-01,03,05,06,07 |

## 13. Implementation decisions pending

Provider, embedding dimensionality, physical migrations, framework/library versions, identity provider, deployment host, rate limits, budget, retention, SLO and calibrated thresholds remain proposed or undecided. Example SQL and Java contracts are illustrative; confirm against selected provider and PostgreSQL/pgvector versions before implementation. The final OpenAPI spec, migration scripts, ADRs and detailed threat model are separate future artifacts. This document is not proof of an implemented or tested system.

See [HLD §16](./HLD.md#16-decisions-risks-and-next-review) for architecture decisions and risks.
