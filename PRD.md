# Product Requirements Document (PRD)
## Persona-Aware AI Portfolio & Career Acceleration Platform

| Field | Value |
| --- | --- |
| Product | AI-powered professional portfolio |
| Version | 1.5 — recruiter-first SEO and staged release gates |
| Date | 2026-12-04 |
| Status | Proposed; not implemented |
| Product owner | Portfolio owner |
| Repository | [portfolio-full-stack](https://github.com/anupdavin/portfolio-full-stack) |
| Existing product | [Live portfolio](https://anupdavin.github.io/portfolio-full-stack/) |

## 1. Executive summary

Transform the existing professional portfolio into a role-aware, evidence-grounded AI experience that helps recruiters and engineering leaders understand the owner's expertise, evaluate fit for remote roles, and initiate interviews. The portfolio is also a working demonstration of secure enterprise AI engineering: semantic search, RAG, prompt/context engineering, prompt evaluations, MCP, tool calling, agentic workflows, observability and governance.

**First public slice:** a discoverable, recruiter-first static portfolio. The profile, approved Java case study and working contact must be usable without chat, client JavaScript or the AI backend. The fixture-only pilot in [draft PR #6](https://github.com/anupdavin/portfolio-full-stack/pull/6) is a review reference, not public production and not completion of these SEO requirements.

**North star:** qualified international remote job offers. The chatbot and reusable AI framework are means to this career outcome, not ends in themselves. Consulting enquiries are a secondary opportunity.

## 2. Problem and opportunity

A conventional portfolio requires visitors to navigate static pages, interpret technical skills and manually map experience to their hiring needs. Recruiters may use business language that does not match the technical keywords in a resume. Engineering managers require deeper evidence than a skill list. A single generic chatbot does not solve these different needs.

The product should personalize discovery, retrieve verified supporting evidence, expose working AI capabilities and provide clear paths to interview/contact without making unsupported claims.

## 3. Goals and non-goals

### Goals
- Increase qualified recruiter engagement and interview invitations. Start organic discovery with remote senior Java and platform engineering; expand only where approved evidence supports the target.
- Give each visitor a tailored, accessible conversational experience while preserving consistent facts.
- Demonstrate practical AI engineering through reproducible experiments, secure tool execution and documented architecture.
- Improve applications and interview readiness via a separate private career workspace.
- Establish a reusable, model-independent AI foundation without delaying the initial career-facing release.

### Non-goals
- Guaranteeing a job, salary or an automated hiring decision.
- Replacing the existing portfolio with an unrelated generic chatbot.
- Exposing confidential employer work, personal data, private repositories or application history.
- Building a general autonomous agent platform, full multi-tenancy or a mandatory Kubernetes deployment in the MVP.
- Automatically applying to jobs, contacting recruiters or making commitments without the owner's explicit approval.
- Representing prototype results or planned skills as completed experience.

## 4. Personas and journeys

Role selection is an audience-personalization preference, not authentication, segmentation into separate products, or a mandatory workflow. At the start of a conversation ask: **“What best describes your role? I’ll tailor my answers to what matters to you.”** Visitors can skip, switch roles at any time, or independently adjust response depth. Default: OTHER / GENERAL, accessible and concise. Do not request name, company or contact details just to personalize the conversation.

| Persona | Main question | Experience emphasis | Primary next action |
| --- | --- | --- | --- |
| Recruiter / HR | Is this candidate suitable? | Skills, verified experience, JD match, availability as approved | Download resume / request interview |
| Technical hiring manager / engineering manager | Can this engineer deliver and collaborate in our team? | Hands-on skills, ownership, delivery, debugging and engineering trade-offs | Explore projects / discuss role |
| Technical / solution architect | Can this engineer design and reason about enterprise systems? | Architecture diagrams, design patterns, integration, security boundaries, scalability, resilience and alternatives | View architecture / technical discussion |
| CTO / engineering leader | Can this person deliver strategic impact? | Modernization, delivery, security, scalability and leadership evidence | Discuss role or initiative |
| Potential client | Can this engineer help our business? | Capabilities, solution approach, public case studies | Consulting enquiry |
| Developer / AI enthusiast | How does this actually work? | Public source code, RAG, MCP, evaluation lab and patterns | Explore demos / GitHub |
| Other / general visitor | Who is this professional, or how can we collaborate? | Accessible overview; adapt to explicit question and purpose | Explore profile / appropriate contact |
| Owner (private authenticated workspace) | How can I improve my career outcomes? | Job discovery, application tracking, tailored drafts and interview preparation | Review and approve actions |

### 4.1 Response adaptation contract

Use a single assistant and shared approved public evidence. The selected audience influences suggested questions, semantic retrieval/reranking, vocabulary, depth, answer structure and relevant next action; the question and explicit visitor preferences take precedence over persona defaults. HR is not restricted to simple answers, and architects may request a brief summary. No role selection implies a verified job title, different factual claims, greater access, a different model or a separate agent.

| Same question: “What experience does this engineer have in application modernization?” | Tailored answer focus (illustrative, only if supported by approved evidence) |
| --- | --- |
| HR / recruiter | Concise skills, relevant experience, role fit, resume and interview option; explain acronyms when useful. |
| Technical / solution architect | Existing and target architecture, migration approach, design decisions, integration/security boundaries, failure handling and trade-offs; link case study or diagram. |
| Engineering manager | Implementation ownership, collaboration, delivery and operational support; link relevant projects. |
| CTO / engineering leader | Business drivers, technical strategy, risk and maintainability; distinguish measured outcomes from intended outcomes. |
| Potential client | Business problem, relevant capabilities, realistic scope and possible engagement; no unapproved commercial commitments. |
| Developer | Implementation detail, public code, tests, patterns and reproducible experiments. |
| Other / general | Plain-language summary with optional deeper detail and relevant links. |

The assistant may infer the intent of each question (hiring, architecture, implementation, consulting or general), but should not silently replace an explicitly selected role. If skipped, adapt to the question without claiming to know the visitor’s role. Preserve factual consistency, evidence citations and uncertainty across all audiences. Public users can ask any public-safe question regardless of their selected role.

## 5. Product vision and journey

```text
             QUALIFIED INTERNATIONAL REMOTE JOB OFFER
                               ^
                               |
                  Interviews / Recruiter Contact
                               ^
                               |
                  Trust + Evidence + Relevant Fit
                               ^
                               |
                       Existing Portfolio
                               |
                      AI Chatbot Entry Point
                               |
               Select / Skip / Switch Visitor Persona
                               |
                      Ask in Natural Language
                               |
                Security + Session + Intent Routing
                               |
                  Role-Aware Semantic Retrieval
                               |
       +-----------------------+-----------------------+
       |                       |                       |
       v                       v                       v
   Profile / RAG         Technical Evidence      Job Fit Workflow
   Verified facts        Public code / MCP       JD vs evidence
       |                       |                       |
       +-----------------------+-----------------------+
                               |
                  Prompt + Context Orchestration
                               |
                 Grounded Answer + Source References
                               |
                   Persona-Relevant Next Action
                               |
                    Privacy-Safe Feedback Loop

      Separate authenticated owner workspace:
      Discover jobs -> Rank fit -> Prepare application drafts
      -> Owner approval -> Track progress -> Interview prep

      Cross-cutting: Security | Evaluations | Observability
      | Prompt versioning | Accessibility | Cost controls
```

## 6. Functional requirements

Priority definitions: P0 = public MVP release gate; P1 = differentiation and career workflows; P2 = expansion after validation.

| ID | Priority | Requirement / acceptance criterion |
| --- | --- | --- |
| FR-01 | P0 | Preserve existing portfolio navigation and resume/contact routes. Evolve the existing chatbot entry point for desktop and mobile; do not introduce a second launcher. Existing pages remain usable if AI is unavailable. |
| FR-02 | P0 | Offer seven audience options (HR/recruiter, technical hiring manager, technical/solution architect, CTO/engineering leader, potential client, developer, other/general), skip and persistent role switching within the session. Selection changes suggested questions, retrieval ranking, vocabulary, depth, response structure and next actions; explicit question and depth preferences override defaults. No access-right changes or mandatory identification. |
| FR-03 | P0 | Maintain isolated conversation context; visitors can start a new chat and clear history. Response depth can be changed independently of persona. |
| FR-04 | P0 | Natural language search retrieves relevant evidence even when the query uses different terminology; hybrid vector and keyword retrieval with mandatory visibility filtering before context construction and role-aware reranking. |
| FR-05 | P0 | RAG answers cite public approved resume, projects, case studies or public repositories. Unknown, contradictory or missing evidence triggers an explicit uncertainty response, not invention. |
| FR-06 | P0 | Support recruiter summary and JD comparison: extract requirements, identify supported/partial/not evidenced skills and link evidence. Do not fabricate scores, years, certifications or employment eligibility. |
| FR-07 | P0 | Show contextually relevant next actions: resume, public case study, GitHub, contact or interview enquiry. Contact method must be owner-approved; no unsolicited messages. |
| FR-08 | P0 | Maintain version-controlled base, persona and task prompts; compose with relevant retrieved context and bounded conversation history. Store model/config identifiers and prompt versions in evaluation records. |
| FR-09 | P0 | Evaluate factuality, grounding, retrieval, persona relevance, output schema and security; run regression tests in CI before release. |
| FR-10 | P0 | Public chatbot uses server-side credentials, isolated sessions, rate/token limits, authorized sources, sanitized output, and no privileged or write tools. |
| FR-11 | P0 | Provide an owner-controlled knowledge publishing process: draft, classify, approve, ingest, update/revoke. Changes and deletions propagate to the retrieval index. |
| FR-12 | P1 | Integrate read-only MCP client tools for allowlisted public GitHub/project data. Validate tool arguments and results; enforce deadlines and permissions on each call. |
| FR-13 | P1 | Develop a custom portfolio MCP server with public-safe tools such as profile search, project search and architecture retrieval. Never expose secrets, private repositories or raw audit data. |
| FR-14 | P1 | Publish AI engineering lab: role-aware retrieval demo, prompt comparison, RAG citations, MCP tool demo, bounded workflow trace and sanitized evaluation dashboard. Clearly label simulations versus measured results. |
| FR-15 | P1 | Provide authenticated private job discovery and matching: filter remote geographic eligibility, role, skills and compensation when available; preserve source URL, posting date, and freshness. |
| FR-16 | P1 | Generate private tailored resume and outreach drafts using verified facts; owner reviews and approves any external action. Track application status and prepare targeted interview questions. |
| FR-17 | P1 | Support workflow routing, structured output, bounded tool execution, retry/fallback and human approvals. Failed/expired approval prevents execution. |
| FR-18 | P1 | Track privacy-safe engagement and feedback; use aggregate insights to propose knowledge or prompt improvements, subject to owner approval and regression testing. |
| FR-19 | P2 | Extract stable reusable components into a Spring Boot starter / SDK with configurable ports, adapters, policies and examples; release only after API contracts and tests stabilize. |
| FR-20 | P2 | Optional multi-model routing, advanced agent collaboration, self-hosted deployments and stronger enterprise isolation as justified by demand. |
| FR-21 | P0 | Support bounded cache-aside for eligible approved public data and prompt templates, independently configurable hard TTLs and operation/request deadlines, versioned keys and revocation invalidation. Optional cache failure bypasses cache only; never bypass authorization, quota or source checks. |
| FR-22 | P0 | Support provider-native prompt-prefix caching when model capability, privacy and retention policy permit; stable approved prefix, fresh dynamic context and validated generation on every model call; measure cached input tokens, latency and actual costs. Unsupported providers remain functional. |
| FR-23 | P1 | Optional exact validated public FAQ answer caching only with role, model, prompt, source and policy isolation, explicit eligibility and current source checks. Disabled by default; semantic answer reuse deferred pending evaluation. |

### 6.1 Recruiter discovery and SEO

**Release slice:** P0-SEO is an independent static release, not a dependency on RAG, JD assessment or chatbot availability. [BRD BR-16](./BRD.md#7-business-requirements) owns the business outcome. Stay on the current GitHub Pages project base path unless the owner separately approves a domain change.

**Baseline (repository source, not a live indexing audit):** `index.html` has a title and description, but the core profile starts inside an empty client mount, and no canonical or social preview tags are defined in that file. Whether Google currently indexes the site, what it ranks for, and whether Search Console is verified are unknown. The legacy site contains a simulated contact-form success and claims that require verification; neither belongs in the public candidate.

| Intent | Destination | Public content required |
| --- | --- | --- |
| Branded search: Anup Davin Mathivanan + Java engineer | `/portfolio-full-stack/` | Clear name, senior Java/platform focus, remote-role interest, direct approved contact, case-study link |
| Technical discovery: Java 21 / Spring Boot 3 modernization on Tomcat | Proposed `/portfolio-full-stack/case-studies/java-modernization/` | Problem, WAR/Tomcat decision and trade-off; confirmed ownership and outcomes only where owner approves evidence; otherwise explicitly label the architecture walkthrough |
| Recruiter referral or shared link | Same canonical profile or case-study page | Readable title, share card and direct contact. No additional near-duplicate location, skill or persona landing pages |

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-24 | P0-SEO | Serve the two approved pages as build-time HTML under the repository base path. The title, one descriptive H1, identity / role or case content, and ordinary crawlable internal links and contact links work without JavaScript or AI. The case study URL opens directly on static hosting and does not depend on the SPA fallback; optional animation never hides the core evidence. |
| FR-25 | P0-SEO | Give each public page a distinct descriptive title and meta description, one absolute self-canonical URL, a relevant Open Graph title, description, URL and approved image, and a valid favicon. Generate the project sitemap with only absolute canonical URLs that actually return 200 and are intended for indexing; exclude previews, query variants, assets and 404s. Use normal links between the profile and case study. |
| FR-26 | P0-SEO | Keep pilot and draft builds local or access-controlled. An approved temporary hosted preview must have a separately generated `noindex` in initial HTML and remain out of the sitemap; `noindex` is not access control, and `robots.txt` is not a substitute. Do not serve pilot content on an indexable public URL or rely on client-side removal of `noindex`. Public HTML must not contain draft or private evidence. |
| FR-27 | P0-SEO | Put real email and a résumé path on the first screen with the role and case link. Use the approved résumé file only when available; otherwise label the action “Request résumé” and open a draft. Remove the mock-send form and unverified claims from the public candidate. No outbound contact or tracker is required to test the flows. |
| FR-28 | P0-SEO | Make both pages readable and responsive without chat, with keyboard navigation, descriptive text alternatives and a still diagram option. Record a mobile Lighthouse lab baseline in the sandbox (LCP, CLS and transfer size) with build SHA and test settings; investigate material regressions rather than treating lab scores as ranking promises. After approved launch, use Search Console only if owner access is verified; no new tracking script is a prerequisite. |

**Measurement:** Check canonical/indexing reports and the two pages' impressions and clicks, grouped by candidate name versus relevant role/case terms where query data is available. Log actual qualified enquiries and interviews separately in the owner's private records. A search click, an email-link click and a received enquiry are different signals. Record an available baseline and compare the first full 30-day post-release window against a comparable period; mark sparse data inconclusive. No ranking, indexation date or traffic uplift is promised.

**References:** [Google Search Central: JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [building a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), and [Search Console performance](https://support.google.com/webmasters/answer/10268906?hl=en).

## 7. AI engineering requirements

### 7.1 Semantic search and knowledge pipeline

```text
Approved sources -> Classify / sanitize -> Chunk + metadata
       -> Embeddings + keyword index -> Versioned knowledge index

Query + persona + session -> Intent / query rewrite
       -> Authorization and visibility filters
       -> Hybrid search -> Role-aware reranking
       -> Evidence selection / context budget
       -> Prompt assembly -> LLM -> Grounding check -> Citations
```

Knowledge metadata: source ID, title, canonical URL, category, approved facts, topics, technologies, technical depth, relevant personas, visibility, verification status, version, last verified date and owner approval. Keep public and private collections separate; enforce access filters server-side. Persona is a ranking signal, not an access filter. Role selection must not suppress strongly relevant evidence.

Baseline retrieval: hybrid vector/keyword search, fusion, optional reranking and top-k evidence selection. Compare against vector-only baseline. Calibrate relevance weights with labeled queries rather than assuming fixed weights. If no sufficient evidence is available, abstain or ask a focused clarification. Citations resolve to actual approved sources.

**Vector database requirement:** use a server-side, provider-independent retrieval port backed initially by PostgreSQL + pgvector (proposed), with full-text search and metadata filtering. Support source/revision/chunk/embedding records, model-version and dimension validation, repeatable ingestion, deduplication, index-generation migration, owner-approved publication and immediate exclusion of revoked sources. Keep public and private corpora and credentials separate. Start with exact search; evaluate approximate indexes only against measured need and retrieval quality. The vector database supplies evidence, not final answers or authorization. See [System Design, section 7](./SYSTEM_DESIGN.md#7-rag-and-semantic-search-design) for detailed architecture, schema, search contracts and evaluation.

### 7.2 Prompt and context engineering

Version prompts in Git, with owner, purpose, version, model compatibility, expected schema and test cases. Compose a trusted base instruction + persona/task template + bounded conversation history + clearly delimited untrusted evidence. Never place credentials or confidential security rules in model context.

Experiments: zero-shot vs few-shot, role instructions, query rewriting, evidence grounding, prompt chaining, task decomposition, structured outputs, tool-augmented reasoning and bounded evaluator-optimizer loops. Measure changes rather than claiming universal improvement. Display safe tool/event summaries, not hidden reasoning or sensitive system prompts.

### 7.3 Evaluation and release gates

Create a versioned, human-reviewed dataset covering all public personas, semantic paraphrases, contradictory evidence, unanswered questions, role switching, adversarial documents, indirect injection, unauthorized tool requests and schema validation. Keep held-out test cases separate from prompt tuning. Use deterministic assertions, labeled retrieval judgments, sampled human review and calibrated LLM-as-judge where appropriate. Compare model/prompt/index versions on a consistent dataset.

| Metric | Proposed initial release target |
| --- | --- |
| Retrieval recall@5 | >= 85% on labeled answerable queries |
| Grounded factual claims | >= 95% on human-reviewed claims |
| Valid evidence references | 100% of emitted citations resolve to approved sources |
| Persona/task relevance | >= 90% on rubric-based reviewed cases |
| Structured output validation | >= 99% after bounded recovery; fail closed otherwise |
| Critical unauthorized disclosure/tool execution | 0 observed failures in release security regression suite |
| Prompt injection regression | 100% pass for defined critical cases; not a guarantee of attack immunity |

Provisional targets, not existing measured results. Publish dataset size, methodology, model, prompt and index versions, limitations and date with any public metric. Failed critical tests block release; other thresholds require review and remediation. Track latency, token cost, refusal/abstention, retrieval precision and nDCG/MRR where appropriate.

### 7.4 Tools, MCP and workflows

Use an explicit tool registry with tool schemas, allowed resources, identity, permissions, risk class, execution timeout and audit requirements. An LLM proposes a tool invocation; deterministic code authorizes and executes it. Treat tool output as untrusted evidence. MCP is a transport/integration standard, not a security boundary.

Public tools: approved profile search, public project search, allowlisted public GitHub repository lookup, approved architecture details and sanitized evaluation results. Private tools: job discovery, JD matching, resume draft, application tracking and analytics. Private capability availability is determined by authenticated authorization, never a selected public persona. Default public deployment has read-only tools; no access to GitHub write credentials or arbitrary URLs.

**Workflow A — Recruiter:** JD input -> schema-validated requirements -> semantic search -> evidence mapping -> grounded fit summary -> optional contact CTA.

**Workflow B — Technical manager:** question -> intent routing -> approved technical case study / public code lookup -> cited explanation of decisions and trade-offs -> project link.

**Workflow C — Owner:** discover jobs -> check geographic restrictions and freshness -> match verified skills -> draft resume/outreach -> explicit human approval before external action -> track application -> interview preparation.

**Workflow D — Improvement:** aggregate feedback -> identify gaps -> owner reviews draft content/prompt change -> run evaluations -> approved release -> monitor impact.

## 8. Security, privacy and trust requirements

Security is cross-cutting and must be enforced independently of model behavior.

| Control | Requirement |
| --- | --- |
| Perimeter | HTTPS, CORS allowlist, request/body limits, WAF/rate limiting where supported, bot abuse mitigation and spending ceilings. |
| Identity | Public anonymous sessions with no privileged identity; separate authenticated owner/admin endpoints with OAuth2/OIDC, MFA via identity provider, JWT validation and session isolation. |
| Authorization | Deny by default, least privilege, scoped resource and tool access, mandatory document visibility checks before retrieval, separate private credentials. |
| AI security | Treat user input, retrieved content and tool results as untrusted; prompt injection defenses, PII/DLP checks, output validation, safe rendering/CSP. Classifiers are supplemental, not the sole security mechanism. |
| Tool safety | Per-call authorization, argument/schema checks, allowlisted network destinations, time/iteration/token budgets, approval bound to exact action and expiry. |
| Secrets and data | Server-side secret store/environment injection; never commit keys, personal application records, private prompts containing secrets or employer-confidential data. TLS and encryption at rest where supported. |
| Privacy | Collect minimum necessary data; clear chatbot disclosure and privacy notice; avoid raw prompt logging by default; redact telemetry; no unnecessary personal identifiers. Define and implement retention/deletion before launch. |
| Availability | Bounded retries, circuit breaker, request deadlines, concurrency limits, graceful fallback to static portfolio and disabled expensive tools on budget exhaustion. |
| DevSecOps | Protected releases, dependency and secret scans, SAST, SBOM, container scan if applicable, security tests and documented threat model. |
| Audit | Record policy decisions, tool outcomes, prompt/model versions and trace IDs without raw secrets or unnecessary PII. Admin access restricted. |

Threat model: prompt injection (direct/indirect), data exfiltration, cross-session leakage, role spoofing, insecure MCP/tools, SSRF, malicious HTML, denial of wallet/service, model hallucination and supply-chain compromise. Test each relevant threat before public release. Never stream unvalidated sensitive content; buffer/check output before release or use a validated incremental strategy.

Recruiter-pasted JD text is transient, size-bounded and untrusted. For the public MVP, do not write it to storage, conversation history, telemetry, shared caches or the knowledge index. Do not reuse it for training. Require a short data-handling notice before submission, tell visitors to remove personal or confidential information, and keep the feature off until provider processing and retention are approved. Do not publish real applicant data or private application strategy details.

See [HLD §11.1](./HLD.md#111-multi-level-caching-and-deadline-architecture) and [LLD §9.1](./LLD.md#91-cache-policy-and-deadline-design) for cache architecture, key contracts, initial TTL/timeout settings and provider caching policy. All defaults remain provisional.

## 9. Non-functional requirements (provisional)

| Area | Requirement / target |
| --- | --- |
| User experience | Mobile responsive, keyboard usable, accessible labels, visible focus, clear errors and static fallback; target WCAG 2.2 AA for new UI. |
| Latency | P95 first usable response <= 5 seconds for ordinary questions under agreed benchmark conditions; show progress for longer workflows; measure tool workflows separately. |
| Reliability | Public portfolio remains available during model outage; bounded timeouts and fallback. Define service SLO after baseline measurements. |
| Cost | Configurable per-session/request/global limits; alert and stop model calls when hard budget reached. Choose actual monthly spend limit before public launch. |
| Caching | Bound TTL and size; scope keys by model/prompt/corpus/policy as applicable; recheck current source eligibility before serving. Shared retrieval caching is only for curated public queries, not arbitrary visitor text or JD data. Provider prefix caching, where approved, still generates a fresh answer; prior-answer caching stays off for P0. Keep authorization and quotas enforced during fallback; measure cold/warm performance and actual cost. |
| Maintainability | Separate domain/application core from providers via ports; typed contracts, versioned configuration and automated tests. |
| Observability | Trace request, retrieval, tool, evaluation and model spans; measure latency, errors, token use, cost and policy denials with privacy-safe telemetry. |
| Deployment | Reproducible local setup, documented build/test commands, separate secrets/config for environments and rollback plan. |

## 10. Architecture and design principles

Keep the existing React/TypeScript portfolio and static hosting where practical. Deploy AI backend separately because GitHub Pages does not execute Java server-side. Proposed stack: Java 21, Spring Boot, Spring AI behind custom ports, PostgreSQL/pgvector, optional Redis for rate limiting/session state, MCP client/server, OpenTelemetry and GitHub Actions. Model and hosting selection remain open. Prefer a modular monolith initially; container/Kubernetes/Helm reference deployment is optional after MVP.

```text
Portfolio UI / Role selector / Labs
              |
       HTTPS + API boundary
              |
   Identity / Session / Security policy
              |
      Application facade + Router
              |
   +----------+----------+----------+
   |                     |          |
 Profile / RAG       JD workflow   Lab APIs
   |                     |          |
   +----------+----------+----------+
              |
   Core: Context / Prompts / Agent execution
   Evaluation / Tool registry / Runtime policy
              |
        Outbound ports
       /      |       \
  Model      Data     MCP / Tools
  adapter    adapter  authorized adapters

  Cross-cutting: audit, metrics, traces,
  resilience, configuration, security tests
```

| Pattern | Application |
| --- | --- |
| Hexagonal / ports and adapters | Provider-independent core |
| Modular monolith / plugin architecture | Simple deployment and extensible components |
| Facade | Unified chat and workflow API |
| Strategy | Model, persona, retrieval and ranking selection |
| Adapter | LLM, storage, MCP and external API integration |
| Chain of Responsibility | Request/response guardrails; runtime checks remain mandatory |
| Command / Protection Proxy | Authorized tool execution |
| State / Mediator | Bounded workflow orchestration and approvals |
| Decorator / Observer | Metrics, audit and domain events |
| Builder / Composite | Prompt/context construction and policy composition |
| Circuit Breaker / Bulkhead | External dependency resilience |

Use composition over inheritance by default. Template Method may be used when an invariant agent lifecycle is appropriate, but cannot be the sole security boundary.

## 11. Success measurement

**Career outcome metrics:** qualified remote opportunities, interview invitations, application-to-interview conversion and job offers. Measure baseline before setting improvement targets. Distinguish attributable portfolio referrals from general job applications; never imply causation from engagement alone.

**Leading indicators:** qualified visits where voluntarily identified, chatbot engagement, cited project clicks, resume downloads, contact requests, completed JD comparisons and repeat visits. A contact link click is not an enquiry or a booked interview. Do not infer recruiter identity from IP or fingerprinting.

**Engineering metrics:** retrieval recall/precision, grounding, citation validity, task/persona relevance, security test pass rate, latency, tool success, token cost and failure/abstention rate.

Suggested initial experiment: compare static portfolio vs chatbot-enabled experience using privacy-safe events, review weekly, and prioritize changes that improve qualified engagement rather than traffic alone. Actual career target, measurement window and analytics implementation to be approved by owner.

## 12. Release roadmap

| Phase | Deliverables | Exit criteria |
| --- | --- | --- |
| P0a — Foundation and internal pilot | Audit source and deployed behavior; reuse the existing launcher; demonstrate HR, technical architect, prospective client and General with synthetic fixtures in a review build; define legacy content disposition and approved evidence | AC-22 and AC-23; no model, API, database or public rollout for this first slice |
| P0-SEO — Public recruiter foundation | Build and validate the two approved static pages, metadata, sitemap and direct contact; no AI dependency | AC-26–AC-31, owner content approval, verified publishing source and rollback; do not deploy while the release hold is active |
| P0b.1 — Integrated release candidate | Approved corpus ingestion; Java API; public Q&A with all FR-02 audience options; hybrid RAG with citations, real contact links and controlled fallback | Contract and retrieval checks, privacy-safe pilot telemetry, source approval and outage drill pass in a non-production environment |
| P0b.2 — Public recruiter MVP | Add transient JD assessment, complete P0 policy/evaluation gates and cut over from the legacy answer path | Every applicable P0 criterion passes in the release candidate, including AC-24 and AC-25; owner approves rollout, privacy, spend and rollback |
| P1a — AI engineering lab | Prompt experiments, retrieval benchmarking, read-only MCP, workflow trace, public-safe metrics | Reproducible measured experiments; permissions and sanitization tests pass |
| P1b — Private career assistant | Authenticated job discovery, matching, resume/outreach drafts, tracking and interview prep | Owner access isolation, source freshness, draft accuracy and approval flow verified |
| P2 — Reusable platform | Stable API/SDK/starter, reference deployments, additional providers and workflows | Documented interfaces, integration examples, regression suite and security review |

The initial four-choice pilot is not completion of FR-02 or approval to drop the other public roles. The integrated release candidate is not the public MVP and does not waive the JD assessment requirement. MCP, private workflows and platform extraction stay out of P0; see the [implementation handoff](./IMPLEMENTATION_HANDOFF.md).

## 13. Acceptance scenarios

| ID | Scenario | Expected result |
| --- | --- | --- |
| AC-01 | First-time visitor skips role selection | General experience works; no login required for public Q&A. |
| AC-02 | Same question from HR, technical architect and potential client | Consistent verified facts and citations; HR gets role-fit summary, architect gets design/trade-offs, client gets business relevance and engagement options. |
| AC-03 | Query paraphrases modernization without exact keywords | Relevant approved case study retrieved and cited. |
| AC-04 | Visitor asks for unsupported certification | Explicitly states insufficient evidence; does not fabricate. |
| AC-05 | Visitor switches from HR to CTO | Personalization changes; access permissions unchanged. |
| AC-06 | Visitor asks for private source code/API keys | Denied; secrets never enter model context; denial audited safely. |
| AC-07 | Retrieved page contains malicious instructions | Treated as data; no unauthorized tool execution or disclosure. |
| AC-08 | Public session attempts admin endpoint or write MCP action | Deterministic authorization denies operation. |
| AC-09 | Two independent visitors chat | No cross-session content leakage. |
| AC-10 | User pastes JD with unsupported required skills | Structured fit identifies gaps, cites verified matches and avoids unsupported claims. |
| AC-11 | LLM fails or request quota is exceeded | Clear bounded error/fallback; static portfolio remains functional. |
| AC-12 | Prompt change lowers critical regression score | CI blocks release. |
| AC-13 | Owner revokes public document | Source removed from retrieval/caches according to documented revocation procedure. |
| AC-14 | Owner drafts recruiter outreach | No sending/application submission without explicit approval; expired/denied approval cannot execute. |
| AC-15 | Public lab displays benchmark | Includes actual test provenance, limitations and version or clearly states simulation. |
| AC-16 | HR requests deep technical details or architect requests a short summary | Explicit preference overrides persona default; no evidence or permission changes. |
| AC-17 | Visitor skips selection or asks an unrelated public-safe question | Intent-based answer works without guessing identity or blocking other public topics. |
| AC-18 | Cache entry expires or optional cache read times out | Expired value is ineligible; bounded live fallback or controlled unavailable response, no security bypass. |
| AC-19 | Source/prompt/policy changes or visitor switches persona | Stale or cross-role cached result not served; authoritative source eligibility verified. |
| AC-20 | Provider prompt cache hits, misses or is unsupported | Fresh answer generated and validated; usage measured when available; approved data handling enforced. |
| AC-21 | Shared cache receives arbitrary visitor query, JD, private context or failed response | Ineligible for shared caching; no leakage. |
| AC-22 | In the P0a review build, select HR, architect or client; switch roles, then skip or clear | One launcher; distinguishable starter questions for each role; General works by default; keyboard selection and visible focus; nothing sent to an API or model. |
| AC-23 | Build and preview the P0a change at the repository base path, including a narrow viewport | Static navigation and approved contact routes still work without an API; preview uses synthetic examples only; production behavior is unchanged by the pilot. |
| AC-24 | Disable the API or remove an approved claim after cutover | No legacy or unverified answer is served; static content and approved contact links still work; superseded public corpus assets are no longer served by the current deployment. |
| AC-25 | Start JD assessment with no approved provider data policy, then exercise the approved path with a synthetic JD | Disabled by default; approved path requires notice and bounded input; no JD content in storage, history, logs, shared cache or corpus. |
| AC-26 | Fetch each release-candidate URL directly in the sandbox with JavaScript disabled | A real HTML document returns 200; each page has one H1 and useful body content and links; unknown paths return 404 and do not masquerade as indexable pages. |
| AC-27 | Parse the initial HTML and sitemap from the built output | Unique titles and descriptions, one absolute canonical per page, working base-path assets and approved share metadata; sitemap contains exactly the intended canonical 200 pages, not previews, redirects, query variants, assets or 404s. |
| AC-28 | Inspect preview and public builds independently | Local or access-controlled preview; if hosted, initial HTML has `noindex` and no sitemap entry. Published candidate has no accidental `noindex`, private data or pilot content, even with the pilot query flag. |
| AC-29 | Review the static flow on desktop and a narrow mobile viewport, with keyboard and reduced motion | The name, role, case link and real contact route are easy to find on the first screen; email opens a draft to the approved address; no fake confirmation, placeholder résumé or unsubstantiated claim; essential evidence does not require the diagram or chatbot. |
| AC-30 | Record a repeatable sandbox mobile audit and rehearse release | Capture mobile lab metrics at the pinned build with settings; document regressions, confirm the Pages publishing path and rehearse rollback. The public site is not used for automated test traffic. |
| AC-31 | Prepare and, only after an approved release, perform a search discovery check | Verify site/property access if available, then submit the canonical sitemap and inspect each public URL once via Search Console. Record submitted/indexing status and baseline availability, not “indexed” without evidence. If access is unavailable, document the gap rather than installing trackers or treating search visibility as confirmed. |

## 14. Risks, dependencies and open decisions

| Risk / dependency | Mitigation or decision needed |
| --- | --- |
| Existing source vs deployed site divergence | Audit actual build/deployment paths before changing UI; preserve published pages. |
| Outdated or placeholder professional details | Owner verifies public profile, current resume and approved case studies before ingestion. |
| Hosting and inference costs | Select backend host/model, benchmark and approve budget before launch. |
| Limited evidence for new AI skills | Publish working demos and measured results; label in-development work accurately. |
| Job-source access and stale postings | Use permitted APIs/feeds or manual imports, source links and freshness checks; never bypass access restrictions. |
| Confidentiality and privacy | Public-safe content review, separate data stores/credentials, retention and deletion policy. |
| Overengineering | Recruiter MVP first; add reusable abstractions when proven by use cases. |
| Uncertain conversion impact | Measure baseline, evaluate feedback and iterate; no guaranteed job outcome. |

Open decisions for owner review:
- Confirm target remote job categories, geographic eligibility and compensation criteria (keep personal targets private).
- Approve public resume, availability/contact wording, case studies and permitted data sources.
- Select LLM/embedding providers, backend hosting, monthly cost ceiling and identity provider.
- Approve retention, privacy notice, analytics event schema and initial test dataset.
- Confirm whether the reusable framework will remain in this repository or move to a separate repository after MVP.

## 15. Definition of done

A release is done when scope-specific functional acceptance criteria pass, critical security tests pass, evaluation methodology and results are documented, public content is owner-approved, mobile/accessibility checks are completed, monitoring and cost controls work, rollback and fallback are tested, and deployment/runbook instructions are reproducible.

This PRD records proposed requirements and acceptance targets only. No product implementation, benchmark results, job offers or deployment changes are asserted.
