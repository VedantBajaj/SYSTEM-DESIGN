const USERS_KEY = "sdq_users_v1";
const SESSION_KEY = "sdq_current_user";
const THEME_KEY = "sdq_theme_v1";

const TOPIC_DATA = {
  "load-balancing": data("Load balancing is the traffic-control layer that distributes incoming requests across multiple servers so your app remains fast, available, and scalable.", ["Story: Imagine your app as a theme park gate. At 9 AM, 50 visitors arrive. At 10 AM, 50,000 arrive. Without a traffic manager, one gate collapses while others are idle.","A load balancer acts like a smart gate controller. It receives every request first, checks available servers, and forwards traffic using routing policies (round robin, least connections, weighted).","When one server becomes slow or unhealthy, health checks detect it and the balancer removes it from rotation. This is failover in action.","L4 balancing works at transport level (TCP/UDP, IP/port). It is very fast and protocol-agnostic. L7 balancing works at HTTP layer and enables path-based routing (/api vs /images), host-based routing, canary releases, and sticky sessions.","In production, load balancing is paired with autoscaling, observability, and retries/timeouts to build resilient systems that survive spikes and partial failures."], kw(["Load Balancer","A reverse-proxy layer in front of your servers that receives incoming traffic and forwards each request to a healthy backend. It improves availability, latency, and horizontal scalability by avoiding single-node overload."],["Round Robin","A simple algorithm that sends requests in sequence across servers (A→B→C→A...). Best when servers are similar in capacity and request cost is roughly uniform."],["Least Connections","Routes new requests to the server with the fewest active connections. Useful when request durations vary (for example long-lived API calls) so equal rotation is not fair."],["Weighted Routing","Assigns each server a weight based on capacity (CPU/RAM/network). Higher-weight servers receive a larger traffic share, which reduces pressure on weaker instances."],["Health Check","Periodic checks (HTTP/TCP) used to decide if a node is safe for traffic. Failed thresholds mark node unhealthy; successful recovery checks reintroduce it gradually."],["Failover","Automatic rerouting of traffic when a node or zone fails. Good failover reduces user-visible errors and is usually paired with retries, circuit breakers, and multi-AZ deployment."],["Sticky Session","Pins a user's requests to the same backend instance (often via cookie/IP hash). Helpful for stateful apps, but can cause uneven load; stateless sessions are usually preferred at scale."],["L4 Balancing","Transport-layer balancing (TCP/UDP, IP/port). Very fast and low overhead, ideal for high-throughput traffic when request content inspection is not required."],["L7 Balancing","Application-layer balancing (HTTP/HTTPS). Enables path/header/host/cookie-based routing, canary splits, auth policies, and richer observability; more flexible but slightly heavier."],["Blue/Green Deployment","Two production stacks: one live (blue), one new (green). Traffic is switched when green is validated, allowing safer rollback by flipping back to blue."],["Canary Release","Progressive rollout where a small percentage of traffic (e.g., 1-5%) hits the new version first. If metrics stay healthy, rollout increases gradually to 100%."],["P95/P99 Latency","Tail-latency percentiles showing worst-user experience for slowest 5%/1% of requests. Critical for load-balancer tuning because average latency can hide painful outliers."])),
  "caching": data("Caching is a performance layer that stores frequently requested data in fast memory so your system avoids repeating expensive database or API reads.", ["Story: Arjun runs an online bookstore. During exam season, thousands of students request the same top-20 books page repeatedly.","Without cache, every request hits the database, causing slow pages and rising DB CPU. With cache, hot data is served from memory in milliseconds.","Cache-aside pattern: app checks cache first, fetches DB on miss, then writes result back to cache for next request.","Freshness strategy: choose TTL carefully and invalidate cache on critical writes (price/inventory updates).",
"Failure strategy: prevent cache stampede with request coalescing (single-flight), jittered TTL, and background warmups for hot keys.","Production monitoring: track hit ratio, miss ratio, stale-read rate, DB offload, and p95 latency to ensure cache is actually helping."], kw(["Cache","Fast in-memory store for reused data"],["Cache Hit","Requested data found in cache (fast path)"],["Cache Miss","Data absent/expired; fetch from slower source"],["Cache-Aside","Read-through pattern where app controls cache fetch/write"],["TTL (Time To Live)","Expiration window after which cached data is invalid"],["Invalidation","Explicitly deleting/updating stale cache entries"],["Write-Through","Write updates cache and database together"],["Write-Behind","Write to cache first, persist asynchronously later"],["Stampede","Many simultaneous misses for hot key overload backend"],["Single-Flight","Only one request refills cache while others wait"],["Warmup","Pre-populating cache before peak traffic"],["Eviction Policy","Rule to remove items when cache is full (LRU/LFU/etc)"])),
  "database-indexing": data("Database indexing organizes data access paths so queries find rows quickly without scanning entire tables.", ["Story: Nia runs a learning app with 40 million quiz records. Searching by user and date becomes painfully slow.","Without indexes, DB performs full scans (reads huge row ranges) and latency spikes as data grows.","With proper indexes (single/composite), query planner can jump directly to relevant rows, cutting read time dramatically.","Tradeoff: each index speeds reads but adds write overhead (insert/update/delete must update index structures).",
"Design rule: create indexes based on real query patterns, not assumptions; validate with EXPLAIN plans.","Advanced concepts: covering index (avoid table lookup), left-prefix rule in composite indexes, and index selectivity."], kw(["Index","Auxiliary data structure that accelerates row lookup"],["B-Tree","Balanced tree used by most relational indexes"],["Composite Index","Index on multiple columns in defined order"],["Left-Prefix Rule","Composite index is most effective from leftmost columns"],["Covering Index","Query served entirely from index without table hit"],["Selectivity","How uniquely a column filters rows"],["Full Table Scan","Reading most/all rows to answer query"],["EXPLAIN Plan","DB output showing query execution strategy"],["Clustered Index","Physical row order aligned with index key"],["Non-Clustered Index","Separate index structure pointing to rows"],["Write Amplification","Extra write cost caused by maintaining indexes"],["Hot Index","Index pages receiving concentrated writes"])),
  "database-replication": data("Database replication keeps multiple synchronized copies of data to improve high availability, disaster recovery, and read scalability.", ["Story: Zara's app uses one database. During peak traffic, read queries overwhelm it and outages become frequent.","Replication introduces a primary (writer) and one or more replicas (readers). Reads can be offloaded to replicas while writes stay consistent on primary.","Async replication is common for performance, but replicas may lag behind the primary for a short time.","For critical reads after writes, route to primary or use read-after-write consistency rules.","During primary failure, failover promotes a replica to primary; this requires orchestration, health checks, and careful split-brain prevention.","Production monitoring focuses on replication lag, replica health, failover time (RTO), and data-loss window (RPO)."], kw(["Primary","Source database handling writes"],["Replica","Secondary copy serving reads"],["Read Replica","Replica used to scale read workload"],["Replication Lag","Delay between primary write and replica apply"],["Synchronous Replication","Primary confirms write only after replica ack"],["Asynchronous Replication","Primary returns before replica catches up"],["Failover","Promote healthy replica when primary fails"],["RPO","Maximum acceptable data loss window"],["RTO","Maximum acceptable recovery time"],["Split Brain","Two primaries active simultaneously (dangerous)"],["Read-after-Write Consistency","User should immediately read own latest write"],["Quorum","Minimum nodes required for safe consensus/commit"])),
  "api-gateway": data("An API Gateway is the unified entry layer for client requests, handling routing, authentication, rate limiting, and cross-cutting policies before traffic reaches backend services.", ["Story: Riya's app has mobile, web, and partner clients calling 12 microservices directly. Client code becomes complex and inconsistent.","With API Gateway, clients call one endpoint. Gateway routes requests to correct service, applies auth, rate limits, and response shaping.","Gateway can aggregate multiple downstream calls into one response, reducing client round trips and improving UX latency.","Security controls (JWT validation, API keys, WAF rules) are centralized, reducing duplicated logic across services.","Resilience features include retries, circuit breaking, timeout policies, and request validation.","Monitor gateway metrics: request rate, auth failures, 4xx/5xx, upstream latency, and throttling events."], kw(["API Gateway","Central entry point for APIs"],["Routing","Forward request to correct backend service"],["Authentication","Verify caller identity (token/key/session)"],["Authorization","Check caller permissions for requested action"],["Rate Limiting","Restrict request volume per client/time window"],["Throttling","Slow/reject excess traffic to protect backend"],["Request Aggregation","Combine multiple service calls into one response"],["Circuit Breaker","Stops calling failing upstream temporarily"],["Timeout Policy","Maximum wait time before failing request"],["API Key","Client identifier/credential for API access"],["JWT Validation","Verify signed access token claims"],["Edge Policy","Cross-cutting gateway rules (security, transform, logging)"])),
  "message-queues": data("Message queues enable asynchronous processing by buffering tasks between producers and consumers, improving reliability and smoothing traffic spikes.", ["Story: Dev's app sends order-confirmation emails synchronously. During sale events, checkout becomes slow because email service is overloaded.","By introducing a queue, checkout only enqueues a message and returns quickly. Worker services process emails in background.","Queues decouple systems: producer doesn't need consumer to be instantly available.","Reliability patterns include retries with backoff, idempotent consumers, visibility timeout, and dead-letter queues for poison messages.","Ordering and delivery semantics matter: at-least-once is common, so consumers must handle duplicates safely.","Monitor queue depth, consumer lag, processing rate, retry count, and DLQ growth to avoid silent backlogs."], kw(["Producer","Service that publishes message to queue"],["Queue","Buffered channel that stores tasks/messages"],["Consumer","Worker that pulls and processes messages"],["Asynchronous Processing","Work happens later, not in user request path"],["Ack/Nack","Consumer confirms success/failure for a message"],["Visibility Timeout","Temporary lock period before message reappears"],["Retry with Backoff","Reprocess failures with increasing delay"],["Dead Letter Queue (DLQ)","Store repeatedly failing/poison messages"],["Idempotency","Safe repeated processing without duplicate side effects"],["At-Least-Once Delivery","Message may be delivered more than once"],["Consumer Lag","Delay between produced and consumed messages"],["Poison Message","Message that always fails processing"])),
  "pub-sub": data("Pub/Sub event-driven architecture lets publishers emit events once while multiple independent subscribers react asynchronously, enabling loose coupling and scalable workflows.", ["Story: A food delivery app emits an 'OrderPlaced' event. Billing, inventory, notifications, and analytics all need this signal.","Without pub/sub, checkout service must call every downstream service directly, creating tight coupling and brittle dependencies.","With pub/sub, checkout publishes one event to a topic; subscribers process independently at their own pace.","Fan-out allows adding new subscribers (fraud detection, recommendation, audit) without changing publisher code.","Reliability requires durable event storage, replay strategy, consumer idempotency, and schema versioning.","Monitor end-to-end event latency, consumer lag, failed events, retry behavior, and dead-letter streams."], kw(["Publisher","Service that emits event"],["Subscriber","Service that receives/handles event"],["Topic","Named event stream/channel"],["Event","Immutable fact that something happened"],["Fan-out","One event delivered to many subscribers"],["Event Bus","Infrastructure carrying events between services"],["Consumer Group","Set of consumers sharing workload"],["Offset","Position of consumer in event stream"],["Replay","Reprocess historical events from offset"],["Schema Evolution","Changing event format safely over time"],["Idempotent Consumer","Safe handling of duplicate event delivery"],["Eventual Consistency","System converges to consistent state over time"])),
  "rate-limiting": data("Rate limiting controls how many requests a client can make in a time window to protect APIs, preserve fairness, and prevent abuse or accidental overload.", ["Story: Aman launches a public API. One buggy client sends 20,000 requests/min and slows service for everyone else.","Rate limiting enforces per-client quotas so no single user can monopolize backend resources.","Common algorithms: fixed window, sliding window, token bucket, and leaky bucket (each with burst/fairness tradeoffs).",
"When limits are exceeded, gateway returns 429 Too Many Requests (often with Retry-After header).","Rate limiting can be applied by API key, user id, IP, route, tenant plan, or global edge policy.","Monitor limit-hit rate, blocked abusive traffic, false positives, and p95 latency impact after policy changes."], kw(["Rate Limit","Maximum allowed requests per interval"],["Throttle","Actively slowing/rejecting excess traffic"],["429 Too Many Requests","HTTP status returned when limit exceeded"],["Retry-After","Header suggesting when client can retry"],["Token Bucket","Allows bursts while enforcing average rate"],["Leaky Bucket","Processes traffic at steady drain rate"],["Fixed Window","Simple counter reset every window"],["Sliding Window","More accurate rolling-window counting"],["Quota","Allocated request budget per identity/plan"],["Burst","Short spike above average sustained rate"],["Global Limit","System-wide protection cap"],["Per-Route Limit","Different limits per API endpoint"])),
  "database-sharding": data("Database sharding partitions large datasets across multiple database nodes so storage and traffic scale horizontally beyond a single-machine limit.", ["Story: Kavya's social app reaches 120M users. One database is overloaded and scaling vertically is no longer enough.","Sharding splits data into multiple shards using a shard key (like user_id hash, region, tenant).",
"A good shard key distributes reads/writes evenly; a bad key creates hotspots where one shard gets overloaded.","Cross-shard joins and global transactions are harder, so query patterns must be designed with shard boundaries in mind.","As growth continues, resharding/migration strategy is essential to rebalance load without long downtime.","Monitor per-shard QPS, storage growth, p95 latency, hotspot skew, and cross-shard query cost."], kw(["Shard","One partition/database holding subset of data"],["Shard Key","Attribute used to route each row to a shard"],["Hash Sharding","Distributes keys pseudo-randomly for even load"],["Range Sharding","Partitions by value ranges (time/id bands)"],["Directory/Lookup Sharding","External map decides shard location"],["Hotspot","Disproportionate load on one shard"],["Resharding","Repartitioning data as scale changes"],["Cross-Shard Query","Query requiring data from multiple shards"],["Shard Router","Service/library that routes requests to correct shard"],["Tenant Sharding","Separate shards by customer/tenant"],["Fan-out Read","Query sent to many shards then merged"],["Rebalancing","Moving data/chunks to equalize shard load"])),
  "consistency-cap": data("Consistency & CAP explains core tradeoffs in distributed systems: during network partitions, systems must prioritize consistency or availability while always tolerating partition reality.", ["Story: Two data centers serve the same app. A network split occurs between regions.","If both sides continue accepting writes independently, users may read conflicting data (availability high, consistency weak).","If one side pauses writes to avoid divergence, data stays correct but some users get temporary unavailability (consistency high).","CAP is not a daily toggle; it's a design stance for failure mode behavior during partition events.","Modern systems often choose nuanced models: strong consistency for money/state critical paths, eventual consistency for feeds/notifications.","Engineers should define per-domain consistency requirements, conflict strategy, and client expectations (read-your-writes, monotonic reads, staleness budget)."], kw(["CAP Theorem","In a partition, system chooses consistency or availability"],["Consistency (C)","All clients see same latest value"],["Availability (A)","Every request gets a response"],["Partition Tolerance (P)","System keeps operating despite network split"],["Strong Consistency","Read returns latest committed write"],["Eventual Consistency","Replicas converge over time"],["Read-Your-Writes","Client immediately sees own recent write"],["Monotonic Reads","Client never observes older state after newer state"],["Staleness Window","Time during which reads may be outdated"],["Conflict Resolution","Rule to merge divergent writes"],["Quorum Read/Write","Require majority nodes for operation"],["Split Brain","Independent partitions accept conflicting writes"])),
  "cdn": data("CDN & Edge architecture serves static and cacheable content from geographically distributed points-of-presence so users get lower latency and origin servers handle less load.", ["Story: Isha launches a video/course platform. Users in distant regions report slow page loads and image delays.","Without CDN, every request goes to one origin region, causing long round trips and high origin bandwidth cost.","With CDN, content is cached at edge locations near users, reducing latency and improving reliability during traffic spikes.","Cache-control headers define freshness behavior (max-age, s-maxage, stale-while-revalidate) and must match content update patterns.","Versioned static assets + selective purge strategy prevent stale content while preserving cache efficiency.","Monitor cache-hit ratio, edge latency, origin offload, egress cost, and purge propagation time."], kw(["CDN","Global content delivery network with edge caches"],["Edge PoP","Point-of-presence close to user"],["Origin","Source server where content is generated/stored"],["Cache Hit","Content served directly from edge cache"],["Cache Miss","Edge fetches from origin before serving"],["Cache-Control","HTTP header controlling caching behavior"],["TTL","How long edge can keep object fresh"],["Purge/Invalidation","Force remove outdated cached content"],["Stale-While-Revalidate","Serve stale briefly while refreshing in background"],["Signed URL/Token","Secured temporary access to edge content"],["Geo Routing","Serving content based on user geography"],["Origin Shield","Extra caching layer to protect origin"])),
  "observability": data("Observability gives engineers deep visibility into distributed systems using logs, metrics, and traces to detect, diagnose, and resolve production issues quickly.", ["Story: Priya's checkout error rate rises, but dashboards show CPU looks fine. Without observability, team cannot find root cause.","Metrics show what is wrong (latency/error spikes), logs explain why (error details/context), traces show where it breaks across service hops.","Good observability starts with SLO-driven instrumentation: define what healthy user experience means, then measure it.","Use structured logs with correlation IDs so one request can be followed across services.","Alerting should focus on user-impact signals (error budget burn, p95 latency, saturation) rather than noisy infra-only thresholds.","Fast incident response depends on trace sampling, service dependency maps, and clear runbooks."], kw(["Observability","Ability to infer internal state from system outputs"],["Logs","Timestamped event records with context"],["Metrics","Numeric time-series (latency, RPS, errors)"],["Tracing","End-to-end request timeline across services"],["Span","Single operation inside a distributed trace"],["Correlation ID","Identifier tying related logs/events together"],["SLI","Measured indicator of service health"],["SLO","Target threshold for reliability/performance"],["Error Budget","Allowed SLO breach amount over period"],["p95/p99 Latency","Tail latency percentiles"],["Alert Fatigue","Too many noisy alerts reduce response quality"],["Runbook","Step-by-step incident handling guide"])),
  "authentication": data("Authentication and authorization ensure the right users access the right resources with secure, auditable identity and permission controls.", ["Story: Neha's SaaS app has admin and normal users. A missing permission check lets regular users view admin reports.","Authentication (AuthN) proves identity via password, MFA, SSO, tokens, or sessions.","Authorization (AuthZ) enforces what actions that identity can perform (RBAC/ABAC/scopes).",
"Use least privilege, short-lived tokens, secure refresh flow, and centralized policy checks.","Store secrets safely, hash passwords with modern algorithms (Argon2/bcrypt), and rotate signing keys.","Monitor failed logins, suspicious token reuse, privilege escalations, and anomaly-based access patterns."], kw(["AuthN","Identity verification step"],["AuthZ","Permission enforcement step"],["Session","Server-tracked authenticated state"],["JWT","Signed token carrying identity claims"],["Refresh Token","Credential to obtain new short-lived access token"],["RBAC","Role-based permission model"],["ABAC","Attribute-based access control"],["MFA","Multi-factor authentication for stronger security"],["Least Privilege","Grant minimum required permissions"],["Token Expiry","Validity window limiting misuse"],["Key Rotation","Periodic signing key replacement"],["OIDC/OAuth2","Standard protocols for delegated auth/identity"])),
  "microservices": data("Microservices vs Monolith is a system-structure decision balancing development speed, operational complexity, scaling needs, and team autonomy.", ["Story: Rahul's startup begins with a monolith and ships quickly. As teams grow, release coordination becomes bottlenecked.","Monolith advantages: simpler local development, fewer network hops, easier transactions, lower operational overhead.","Microservices advantages: independent deploys, team ownership boundaries, selective scaling of hot components.","Microservice costs: distributed tracing complexity, network failures, data consistency challenges, CI/CD and platform burden.","A healthy path is modular monolith first, then extract services where boundaries are clear and pain is measurable.","Service boundaries should map to business capabilities, not arbitrary technical layers."], kw(["Monolith","Single deployable codebase/service"],["Microservice","Independently deployable service around capability"],["Bounded Context","Business domain boundary for ownership"],["Service Contract","API/interface agreement between services"],["Distributed Transaction","Cross-service state change coordination"],["Saga Pattern","Compensating actions for multi-step workflows"],["API Versioning","Managing contract evolution safely"],["Team Topology","Org structure aligned with system boundaries"],["Platform Engineering","Shared infra/tooling enabling service teams"],["Service Sprawl","Too many tiny services with high overhead"],["Strangler Pattern","Gradually replacing monolith parts"],["Modular Monolith","Single deployable with strong internal modules"]))
};

function data(intro, deep, keywords){ return {intro, deep, keywords}; }
function kw(...items){ return items.map(([k,v])=>[k,v]); }

function buildTopic(id, title, level){
  const t = TOPIC_DATA[id];

  const base = {
    id, title, level,
    nodeGif: `assets/topic-${id}.gif`,
    flowGif: `assets/flow-${id}.gif`,
    intro: t.intro,
    kidExplain: [
      `${title} means building smart rules so your app stays fast even with many users.`,
      `Think of it like organizing traffic in a big city so roads don't jam.`
    ],
    deepDive: t.deep,
    keywords: t.keywords,
    scenarios: [1,2].map(i => ({
      q: `${title}: Scenario ${i} — choose the best production decision.`,
      image: `assets/scn-${id}-${i}.gif`,
      options: [
        { t: "Use measurable, scalable design with monitoring", ok: true, why: "Best engineering decision." },
        { t: "Apply random quick fixes", ok: false, why: "Unreliable and risky." },
        { t: "Ignore until outage", ok: false, why: "High production risk." }
      ]
    })),
    quiz: [
      { q: `${title} helps mostly with:`, options: ["Performance/reliability/scale", "Color themes", "Removing tests"], answer: 0 },
      { q: "Best architecture decision style:", options: ["Data-driven tradeoffs", "Guesswork", "No observability"], answer: 0 },
      { q: "Production changes should be:", options: ["Measured + monitored", "Blind + urgent", "Untracked"], answer: 0 }
    ],
    interview: [
      { q: `Explain ${title} simply.`, a: `${title} is about ${t.intro.toLowerCase()} with clear tradeoffs and reliability goals.` },
      { q: `What can go wrong in ${title}?`, a: "Poor defaults, lack of monitoring, and scaling assumptions that fail under real traffic." },
      { q: `How do you validate design?`, a: "Define SLOs, measure metrics, run load/failure tests, and iterate based on data." }
    ]
  };

  if (id === "load-balancing") {
    base.kidExplain = [
      "Story time: Mia runs a lemonade app. At first, only her friends use it. One small server works fine.",
      "Then a famous streamer shares Mia's app. Suddenly thousands of people click at once.",
      "Without a load balancer, one server gets all requests and crashes. Users see errors.",
      "With a load balancer, traffic is split across many servers. If one fails, users are routed to healthy ones.",
      "Result: the app stays fast, stable, and ready for traffic spikes."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Traffic suddenly jumps from 200 req/min to 12,000 req/min.",
        image: "assets/scn-load-balancing-1.gif",
        options: [
          { t: "Add load balancer + scale out 5 app instances", ok: true, why: "Correct: distribute load and increase capacity." },
          { t: "Increase server timeout only", ok: false, why: "Timeout increase does not add capacity." },
          { t: "Ask users to retry later", ok: false, why: "Bad user experience and no real fix." }
        ]
      },
      {
        q: "Story Chapter 2: One backend starts returning 500 errors intermittently.",
        image: "assets/scn-load-balancing-2.gif",
        options: [
          { t: "Enable health checks and remove failing instance", ok: true, why: "Correct failover behavior." },
          { t: "Continue routing equally", ok: false, why: "Users will keep hitting bad node." },
          { t: "Restart every node", ok: false, why: "Unnecessary blast radius." }
        ]
      },
      {
        q: "Story Chapter 3: New version is risky. You want safe rollout.",
        image: "assets/scn-load-balancing-3.gif",
        options: [
          { t: "Use canary routing: 5% traffic first", ok: true, why: "Safest production rollout strategy." },
          { t: "Ship to 100% instantly", ok: false, why: "High outage risk." },
          { t: "Disable monitoring during deploy", ok: false, why: "Never deploy blind." }
        ]
      }
    ];

    base.quiz = [
      { q: "Main purpose of load balancer?", options: ["Distribute traffic + improve availability", "Replace database", "Remove monitoring"], answer: 0 },
      { q: "L7 balancing can route by:", options: ["HTTP path/header", "CPU temperature", "Disk serial number"], answer: 0 },
      { q: "If one server is stronger, best policy is:", options: ["Weighted routing", "Pure random", "Always first server"], answer: 0 },
      { q: "Health checks are used to:", options: ["Remove unhealthy nodes", "Increase CSS speed", "Compress images"], answer: 0 }
    ];

    base.interview = [
      { q: "Explain load balancing in one minute.", a: "A load balancer is the traffic-control layer in front of your app servers. It improves reliability and latency by spreading requests across multiple healthy instances. It also enables failover, safer deploys (canary/blue-green), and horizontal scaling." },
      { q: "L4 vs L7 tradeoff?", a: "L4 is faster and simpler (IP/port). L7 is application-aware (path/header/cookie), enabling smarter routing and policy control. Most modern web systems use L7 at the edge plus L4 in some internal/high-throughput paths." },
      { q: "What metrics prove your load-balancing design works?", a: "Track request rate, per-instance error rate, p95/p99 latency, healthy host count, connection count, and traffic skew across nodes. A good design shows low error rate, stable tail latency, and balanced distribution." }
    ];
  }

  if (id === "database-indexing") {
    base.kidExplain = [
      "Story time: Nia has a giant notebook with millions of names.",
      "If she searches line-by-line every time, it takes forever.",
      "So she creates a smart alphabet index at the front.",
      "Now she jumps directly near the right page and finds answers quickly.",
      "Database index works exactly like that for queries."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Query by user_id is slow on 40M rows.",
        image: "assets/scn-database-indexing-1.gif",
        options: [
          { t: "Add index on user_id and verify with EXPLAIN", ok: true, why: "Correct first optimization." },
          { t: "Increase timeout only", ok: false, why: "Doesn't reduce scan cost." },
          { t: "Add random indexes on all columns", ok: false, why: "Can harm writes and still miss query pattern." }
        ]
      },
      {
        q: "Story Chapter 2: Query filters by user_id + created_at.",
        image: "assets/scn-database-indexing-2.gif",
        options: [
          { t: "Create composite index (user_id, created_at)", ok: true, why: "Matches filter order and improves plan." },
          { t: "Index created_at only", ok: false, why: "May not match leading filter pattern." },
          { t: "No index, use cache only", ok: false, why: "Base query must still be efficient." }
        ]
      },
      {
        q: "Story Chapter 3: Writes became slower after adding many indexes.",
        image: "assets/scn-database-indexing-3.gif",
        options: [
          { t: "Drop unused indexes and keep query-driven ones", ok: true, why: "Balances read speed and write cost." },
          { t: "Keep adding indexes", ok: false, why: "Write amplification worsens." },
          { t: "Disable all indexes", ok: false, why: "Read latency explodes." }
        ]
      }
    ];

    base.quiz = [
      { q: "Primary purpose of index?", options: ["Speed query lookup", "Encrypt data", "Replace backups"], answer: 0 },
      { q: "Composite index order matters because:", options: ["Left-prefix rule", "Storage color", "CPU model"], answer: 0 },
      { q: "Too many indexes can:", options: ["Slow writes", "Always speed everything", "Remove need for EXPLAIN"], answer: 0 },
      { q: "Best way to validate index usage:", options: ["EXPLAIN query plan", "Guesswork", "Increase timeout"], answer: 0 }
    ];

    base.interview = [
      { q: "How do indexes improve performance?", a: "Indexes reduce scan scope by providing ordered lookup paths, allowing the optimizer to fetch fewer rows and lower latency." },
      { q: "When do indexes hurt?", a: "On write-heavy workloads, too many indexes increase write amplification, memory usage, and lock contention." },
      { q: "How do you choose a composite index?", a: "Use real query patterns: place high-selectivity/leading filter columns first and validate with EXPLAIN + production metrics." }
    ];
  }

  if (id === "cdn") {
    base.kidExplain = [
      "Story time: One bakery makes cakes for the whole world from one kitchen.",
      "Customers far away wait too long for delivery.",
      "So bakery opens small local pickup points in many cities.",
      "Now people get cakes faster from nearest point.",
      "CDN works the same way for website files and media."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Global users report slow image/page load.",
        image: "assets/scn-cdn-1.gif",
        options: [
          { t: "Serve static assets via CDN edge cache", ok: true, why: "Correct global latency optimization." },
          { t: "Only scale origin CPU", ok: false, why: "Does not reduce long network distance." },
          { t: "Disable caching", ok: false, why: "Increases origin load and latency." }
        ]
      },
      {
        q: "Story Chapter 2: Updated JS file still old for some users.",
        image: "assets/scn-cdn-2.gif",
        options: [
          { t: "Use versioned asset names + targeted purge", ok: true, why: "Correct stale-cache mitigation." },
          { t: "Set infinite TTL for mutable files", ok: false, why: "Stale content risk." },
          { t: "Restart all users' browsers", ok: false, why: "Not practical." }
        ]
      },
      {
        q: "Story Chapter 3: Origin receives too many miss requests.",
        image: "assets/scn-cdn-3.gif",
        options: [
          { t: "Tune cache-control + enable origin shield", ok: true, why: "Correct origin protection strategy." },
          { t: "Bypass CDN for all traffic", ok: false, why: "Removes edge benefit." },
          { t: "Shorten all TTLs blindly", ok: false, why: "Can increase misses/cost." }
        ]
      }
    ];

    base.quiz = [
      { q: "Main CDN benefit:", options: ["Lower latency + origin offload", "Replace database", "No headers needed"], answer: 0 },
      { q: "Cache hit means:", options: ["Served from edge", "Origin crashed", "Token expired"], answer: 0 },
      { q: "Best way to avoid stale static files:", options: ["Versioned assets + purge", "Infinite mutable TTL", "Disable CDN"], answer: 0 },
      { q: "Origin shield is used to:", options: ["Reduce origin request fan-in", "Encrypt passwords", "Manage sessions"], answer: 0 }
    ];

    base.interview = [
      { q: "How does CDN improve performance?", a: "It reduces user-to-content distance by serving cacheable assets from nearby edge nodes, lowering latency and improving throughput." },
      { q: "How do you handle cache invalidation safely?", a: "Use immutable versioned filenames for static assets, targeted purges for mutable content, and well-defined cache-control policies." },
      { q: "Which CDN metrics matter most?", a: "Cache-hit ratio, edge latency, origin offload, egress cost, and invalidation propagation speed." }
    ];
  }

  if (id === "consistency-cap") {
    base.kidExplain = [
      "Story time: Two school notice boards should show same homework.",
      "If wire between buildings breaks, each board may show different updates.",
      "You can either pause updates to keep same message, or allow updates and sync later.",
      "That is the consistency vs availability tradeoff during partition.",
      "CAP helps choose the right behavior for each product need."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Payment ledger must never show conflicting balances.",
        image: "assets/scn-consistency-cap-1.gif",
        options: [
          { t: "Prefer consistency during partition", ok: true, why: "Correct for financial integrity." },
          { t: "Always prioritize availability", ok: false, why: "Risk of conflicting balances." },
          { t: "Ignore partition handling", ok: false, why: "Unsafe design." }
        ]
      },
      {
        q: "Story Chapter 2: Social feed can tolerate slight delay.",
        image: "assets/scn-consistency-cap-2.gif",
        options: [
          { t: "Use eventual consistency for high availability", ok: true, why: "Correct for non-critical feed freshness." },
          { t: "Block all reads until global sync", ok: false, why: "Unnecessary UX degradation." },
          { t: "Use strict serializable transactions everywhere", ok: false, why: "Too costly for this case." }
        ]
      },
      {
        q: "Story Chapter 3: Region split caused divergent writes.",
        image: "assets/scn-consistency-cap-3.gif",
        options: [
          { t: "Apply conflict-resolution + quorum strategy", ok: true, why: "Correct distributed recovery approach." },
          { t: "Accept both versions forever", ok: false, why: "Inconsistent state persists." },
          { t: "Delete one side randomly", ok: false, why: "Data loss risk." }
        ]
      }
    ];

    base.quiz = [
      { q: "In CAP, partition tolerance means:", options: ["System continues despite network split", "No retries needed", "No replication"], answer: 0 },
      { q: "Strong consistency ensures:", options: ["Latest committed value on read", "Lowest latency always", "No failures"], answer: 0 },
      { q: "Eventual consistency is suitable when:", options: ["Temporary staleness is acceptable", "Financial ledger writes", "No replication exists"], answer: 0 },
      { q: "Quorum read/write helps:", options: ["Balance consistency and availability", "Disable partition handling", "Avoid monitoring"], answer: 0 }
    ];

    base.interview = [
      { q: "Is CAP a choice between any two at all times?", a: "No. CAP specifically describes behavior during network partition. Under partition, systems choose consistency or availability while partition tolerance is mandatory." },
      { q: "How do you pick consistency level per feature?", a: "Map business criticality and user tolerance: use stronger consistency for money/inventory/auth state, eventual models for feeds/analytics/notifications." },
      { q: "How do you reduce user pain with eventual consistency?", a: "Use read-your-writes where needed, bounded staleness, clear UX states, and robust conflict-resolution semantics." }
    ];
  }

  if (id === "observability") {
    base.kidExplain = [
      "Story time: A school bus is late, but nobody knows where it is.",
      "So the school adds GPS, checkpoints, and status notes.",
      "Now they can see what happened, where, and why.",
      "Observability does this for software systems.",
      "It helps teams fix problems fast."
    ];

    base.scenarios = [
      { q: "Story Chapter 1: Checkout errors increase, cause unknown.", image: "assets/scn-observability-1.gif", options: [
        { t: "Use logs + metrics + traces with correlation IDs", ok: true, why: "Correct root-cause workflow." },
        { t: "Restart everything blindly", ok: false, why: "Not data-driven." },
        { t: "Ignore until outage grows", ok: false, why: "Risky." }
      ]},
      { q: "Story Chapter 2: Too many noisy alerts wake team nightly.", image: "assets/scn-observability-2.gif", options: [
        { t: "Alert on SLO burn/user impact signals", ok: true, why: "Correct alert quality strategy." },
        { t: "Alert on every log line", ok: false, why: "Causes alert fatigue." },
        { t: "Disable all alerts", ok: false, why: "Unsafe." }
      ]},
      { q: "Story Chapter 3: Slow request crosses 6 services.", image: "assets/scn-observability-3.gif", options: [
        { t: "Use distributed tracing and span analysis", ok: true, why: "Correct for cross-service latency." },
        { t: "Only check CPU graph", ok: false, why: "Insufficient context." },
        { t: "Increase timeout only", ok: false, why: "Treats symptom, not cause." }
      ]}
    ];

    base.quiz = [
      { q: "Observability pillars are:", options: ["Logs, metrics, traces", "Cache, queue, shard", "CPU, RAM, disk only"], answer: 0 },
      { q: "SLO is:", options: ["Target reliability/performance objective", "Database schema", "Auth token"], answer: 0 },
      { q: "Correlation ID helps with:", options: ["Following request across services", "Compressing images", "Rate limiting"], answer: 0 },
      { q: "Best alerting style:", options: ["User-impact based", "Everything all the time", "No alerts"], answer: 0 }
    ];

    base.interview = [
      { q: "How would you improve observability in a microservice system?", a: "Introduce structured logging, unified metrics taxonomy, distributed tracing with context propagation, and SLO-driven alerting with actionable runbooks." },
      { q: "Why are p95/p99 metrics important?", a: "Averages hide tail pain. Percentiles reveal worst-user experience and are better indicators of real production quality." },
      { q: "How do you reduce alert fatigue?", a: "Tune thresholds to SLOs, deduplicate alerts, add routing/escalation policy, and ensure every alert has clear actionability." }
    ];
  }

  if (id === "authentication") {
    base.kidExplain = [
      "Story time: School has ID cards and room access rules.",
      "First guard checks who you are. Then teacher checks if you can enter lab.",
      "First part is authentication, second is authorization.",
      "Both are needed for secure systems.",
      "This keeps private data safe."
    ];

    base.scenarios = [
      { q: "Story Chapter 1: User logs in from new device.", image: "assets/scn-authentication-1.gif", options: [
        { t: "Use MFA challenge after password", ok: true, why: "Correct security hardening." },
        { t: "Password only forever", ok: false, why: "Weaker protection." },
        { t: "Skip identity checks", ok: false, why: "Unsafe." }
      ]},
      { q: "Story Chapter 2: Regular user accesses admin endpoint.", image: "assets/scn-authentication-2.gif", options: [
        { t: "Enforce AuthZ policy (RBAC/ABAC)", ok: true, why: "Correct permission enforcement." },
        { t: "Allow all authenticated users", ok: false, why: "Privilege escalation risk." },
        { t: "Hide button only in UI", ok: false, why: "Backend still vulnerable." }
      ]},
      { q: "Story Chapter 3: Stolen token replay attempt.", image: "assets/scn-authentication-3.gif", options: [
        { t: "Use short-lived tokens + rotation + anomaly checks", ok: true, why: "Correct mitigation strategy." },
        { t: "Never expire tokens", ok: false, why: "High blast radius." },
        { t: "Ignore suspicious access pattern", ok: false, why: "Security incident risk." }
      ]}
    ];

    base.quiz = [
      { q: "Authentication means:", options: ["Who you are", "What you can do", "Where data is stored"], answer: 0 },
      { q: "Authorization means:", options: ["What you can do", "How DNS works", "Cache policy"], answer: 0 },
      { q: "MFA improves:", options: ["Account security", "Image quality", "Query speed"], answer: 0 },
      { q: "Least privilege means:", options: ["Minimum required access", "Admin for all", "No checks"], answer: 0 }
    ];

    base.interview = [
      { q: "AuthN vs AuthZ in one line?", a: "AuthN verifies identity; AuthZ enforces permissions after identity is known." },
      { q: "Why short-lived access tokens?", a: "They reduce damage from token theft and force periodic revalidation via secure refresh flows." },
      { q: "How do you secure admin endpoints?", a: "Defense in depth: strong AuthN (MFA/SSO), explicit AuthZ checks server-side, audit logs, and anomaly detection." }
    ];
  }

  if (id === "microservices") {
    base.kidExplain = [
      "Story time: One big kitchen cooks every dish.",
      "As orders grow, kitchen gets crowded and slow.",
      "You split into smaller kitchens by cuisine with clear responsibilities.",
      "That is microservices. But now kitchens must coordinate carefully.",
      "Choose split only when benefits beat complexity."
    ];

    base.scenarios = [
      { q: "Story Chapter 1: Team ships slowly due to monolith coupling.", image: "assets/scn-microservices-1.gif", options: [
        { t: "Start modular monolith + extract clear bounded contexts", ok: true, why: "Pragmatic evolution path." },
        { t: "Split everything into 50 services immediately", ok: false, why: "High complexity shock." },
        { t: "Freeze architecture forever", ok: false, why: "Blocks growth." }
      ]},
      { q: "Story Chapter 2: Cross-service order workflow needs reliability.", image: "assets/scn-microservices-2.gif", options: [
        { t: "Use saga pattern with compensating actions", ok: true, why: "Correct distributed workflow strategy." },
        { t: "Use one giant distributed lock", ok: false, why: "Scalability bottleneck." },
        { t: "Ignore partial failures", ok: false, why: "Data inconsistency risk." }
      ]},
      { q: "Story Chapter 3: Service sprawl hurts ops productivity.", image: "assets/scn-microservices-3.gif", options: [
        { t: "Invest in platform tooling and clear boundaries", ok: true, why: "Correct long-term maintainability." },
        { t: "Add more services without standards", ok: false, why: "Sprawl worsens." },
        { t: "Disable observability", ok: false, why: "Ops blindness." }
      ]}
    ];

    base.quiz = [
      { q: "Microservices are best when:", options: ["Team/domain boundaries justify split", "Project is tiny and simple", "No platform support"], answer: 0 },
      { q: "Monolith advantage:", options: ["Lower initial complexity", "Always infinite scale", "No deployment needed"], answer: 0 },
      { q: "Saga pattern is for:", options: ["Distributed workflow consistency", "Caching images", "Rate limiting"], answer: 0 },
      { q: "Bad microservice smell:", options: ["Service sprawl with unclear ownership", "Clear boundaries", "Shared observability"], answer: 0 }
    ];

    base.interview = [
      { q: "Monolith vs microservices — how do you decide?", a: "Start with business boundaries, team size, deployment pain, and scaling hotspots. Prefer modular monolith early; extract services where measurable autonomy/scalability benefits exist." },
      { q: "Biggest microservices operational challenges?", a: "Distributed tracing, service discovery, contract versioning, failure handling, and platform maturity for CI/CD, observability, and security." },
      { q: "How do you avoid service sprawl?", a: "Use domain-driven boundaries, ownership clarity, architecture reviews, and platform guardrails before approving new service creation." }
    ];
  }

  if (id === "database-sharding") {
    base.kidExplain = [
      "Story time: Kavya has one huge toy warehouse and everyone queues at one door.",
      "She opens multiple warehouses and assigns toys by toy-code.",
      "Now each warehouse handles a smaller piece of work.",
      "Traffic is spread out, so the system becomes faster.",
      "That is sharding: split big data into smaller DB parts."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Single DB maxes out CPU and storage.",
        image: "assets/scn-database-sharding-1.gif",
        options: [
          { t: "Introduce sharding with stable shard key", ok: true, why: "Correct horizontal scaling step." },
          { t: "Only increase query timeout", ok: false, why: "Does not add capacity." },
          { t: "Remove all indexes", ok: false, why: "Can worsen performance." }
        ]
      },
      {
        q: "Story Chapter 2: One shard receives most writes (hotspot).",
        image: "assets/scn-database-sharding-2.gif",
        options: [
          { t: "Re-evaluate shard key and rebalance data", ok: true, why: "Correct hotspot mitigation." },
          { t: "Ignore hotspot until outage", ok: false, why: "High risk." },
          { t: "Send all traffic to hot shard", ok: false, why: "Makes bottleneck worse." }
        ]
      },
      {
        q: "Story Chapter 3: Need fast global analytics across all shards.",
        image: "assets/scn-database-sharding-3.gif",
        options: [
          { t: "Use pre-aggregation/search index pipeline", ok: true, why: "Correct for heavy global queries." },
          { t: "Run full cross-shard joins for every request", ok: false, why: "Too expensive at scale." },
          { t: "Collapse everything back to one DB", ok: false, why: "Loses scaling gains." }
        ]
      }
    ];

    base.quiz = [
      { q: "Main reason to shard:", options: ["Horizontal scale for data/load", "Replace cache", "Reduce auth cost"], answer: 0 },
      { q: "Bad shard key causes:", options: ["Hotspots", "Faster writes always", "No replication needed"], answer: 0 },
      { q: "Cross-shard queries are usually:", options: ["More complex/expensive", "Free and instant", "Always unnecessary"], answer: 0 },
      { q: "Resharding means:", options: ["Repartition data across shards", "Deleting backups", "Removing primary key"], answer: 0 }
    ];

    base.interview = [
      { q: "When should you shard a database?", a: "When one DB instance cannot meet storage/throughput limits even after indexing, query tuning, replication, and vertical scaling attempts." },
      { q: "How do you choose shard key?", a: "Choose keys that align with access patterns and distribute load evenly while minimizing cross-shard operations." },
      { q: "What are biggest sharding risks?", a: "Hotspots, difficult cross-shard joins/transactions, operational complexity, and challenging reshard migrations." }
    ];
  }

  if (id === "rate-limiting") {
    base.kidExplain = [
      "Story time: A water park has one slide and too many kids rushing at once.",
      "A guard allows only a safe number per minute.",
      "If too many try, they wait and re-enter later.",
      "That guard is like rate limiting for your API.",
      "It keeps the system fair and prevents overload."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: One API key floods requests and slows everyone.",
        image: "assets/scn-rate-limiting-1.gif",
        options: [
          { t: "Apply per-key token bucket limit", ok: true, why: "Correct fairness and protection control." },
          { t: "Allow unlimited traffic", ok: false, why: "Causes resource starvation." },
          { t: "Block all users globally", ok: false, why: "Overly disruptive." }
        ]
      },
      {
        q: "Story Chapter 2: Need to allow short bursts but cap sustained abuse.",
        image: "assets/scn-rate-limiting-2.gif",
        options: [
          { t: "Use token bucket with burst capacity", ok: true, why: "Best burst-friendly strategy." },
          { t: "Use strict fixed window only", ok: false, why: "May be too rigid at boundaries." },
          { t: "Remove all limits", ok: false, why: "Unsafe." }
        ]
      },
      {
        q: "Story Chapter 3: Clients hit limits and retry aggressively.",
        image: "assets/scn-rate-limiting-3.gif",
        options: [
          { t: "Return 429 with Retry-After + backoff guidance", ok: true, why: "Correct protocol behavior." },
          { t: "Return 500 errors", ok: false, why: "Wrong signal to client." },
          { t: "Silently drop requests", ok: false, why: "Difficult for clients to recover." }
        ]
      }
    ];

    base.quiz = [
      { q: "Main purpose of rate limiting:", options: ["Fairness + protection", "Bigger payloads", "Skip auth"], answer: 0 },
      { q: "HTTP status for exceeded limit:", options: ["429", "201", "301"], answer: 0 },
      { q: "Burst-friendly algorithm:", options: ["Token bucket", "No limit", "Random sleep"], answer: 0 },
      { q: "Retry-After header helps clients:", options: ["Retry responsibly", "Disable TLS", "Change DB"], answer: 0 }
    ];

    base.interview = [
      { q: "How do you design rate limits for multi-tenant APIs?", a: "Define tier-based quotas, per-route limits, and global safety caps. Use identity-aware keys (tenant/user/API key) and monitor noisy-neighbor patterns." },
      { q: "Token bucket vs sliding window?", a: "Token bucket supports bursts with average rate enforcement; sliding window gives smoother fairness and tighter rolling-time accuracy." },
      { q: "What should clients do on 429?", a: "Honor Retry-After, apply exponential backoff + jitter, and avoid synchronized retry storms." }
    ];
  }

  if (id === "pub-sub") {
    base.kidExplain = [
      "Story time: One bell rings in school, and many classes react differently.",
      "Sports class goes to field, music class goes to hall, library class stays quiet.",
      "Bell rings once, many actions happen independently.",
      "That bell is like an event; classes are subscribers.",
      "This is pub/sub: one publish, many subscribers."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: OrderPlaced must notify billing, inventory, and notifications.",
        image: "assets/scn-pub-sub-1.gif",
        options: [
          { t: "Publish one event to topic; let services subscribe", ok: true, why: "Correct decoupled event-driven approach." },
          { t: "Make checkout call all services directly", ok: false, why: "Creates tight coupling and fragility." },
          { t: "Skip eventing, run everything in one service", ok: false, why: "Poor scalability and ownership." }
        ]
      },
      {
        q: "Story Chapter 2: New fraud-detection service needs order events.",
        image: "assets/scn-pub-sub-2.gif",
        options: [
          { t: "Add new subscriber to existing topic", ok: true, why: "Correct extensibility benefit." },
          { t: "Rewrite publisher logic", ok: false, why: "Unnecessary coupling." },
          { t: "Duplicate order API calls manually", ok: false, why: "Hard to maintain." }
        ]
      },
      {
        q: "Story Chapter 3: Event delivered twice to one consumer.",
        image: "assets/scn-pub-sub-3.gif",
        options: [
          { t: "Use idempotent consumer + dedupe key", ok: true, why: "Correct reliability handling." },
          { t: "Assume exactly-once always", ok: false, why: "Unsafe assumption." },
          { t: "Drop duplicate checks", ok: false, why: "Can cause side effects." }
        ]
      }
    ];

    base.quiz = [
      { q: "Pub/Sub means:", options: ["One publisher, many subscribers", "One DB shard", "No retries"], answer: 0 },
      { q: "Main benefit of pub/sub:", options: ["Loose coupling + extensibility", "No monitoring needed", "No failures possible"], answer: 0 },
      { q: "Event replay is used to:", options: ["Reprocess historical events", "Delete queue", "Rotate logs only"], answer: 0 },
      { q: "Consumer safety requires:", options: ["Idempotency", "Infinite sync calls", "No offsets"], answer: 0 }
    ];

    base.interview = [
      { q: "When should you choose pub/sub?", a: "When one domain event needs to trigger multiple independent downstream actions and you want to avoid tight service-to-service coupling." },
      { q: "What are common pub/sub pitfalls?", a: "Unversioned event schemas, missing idempotency, unclear ownership of topics, and poor lag/failure monitoring." },
      { q: "How do you make event-driven systems reliable?", a: "Use durable topics, consumer offsets, retries + DLQ, schema governance, and observability for lag, throughput, and failure rates." }
    ];
  }

  if (id === "message-queues") {
    base.kidExplain = [
      "Story time: Dev has one person doing checkout and email at the same time.",
      "When too many orders come, that person gets stuck and checkout slows down.",
      "So Dev uses a task basket (queue). Checkout drops tasks into basket quickly.",
      "Helpers (workers) pick tasks one by one in background.",
      "Result: app stays fast, and tasks still get done reliably."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Checkout slows because email service is slow.",
        image: "assets/scn-message-queues-1.gif",
        options: [
          { t: "Push email task to queue and process async", ok: true, why: "Correct decoupling strategy." },
          { t: "Keep sync email in checkout path", ok: false, why: "Hurts user latency." },
          { t: "Disable confirmation emails", ok: false, why: "Bad product behavior." }
        ]
      },
      {
        q: "Story Chapter 2: Some messages fail repeatedly.",
        image: "assets/scn-message-queues-2.gif",
        options: [
          { t: "Retry with backoff and send poison messages to DLQ", ok: true, why: "Correct reliability pattern." },
          { t: "Retry infinitely with no delay", ok: false, why: "Can overload system." },
          { t: "Drop failed messages silently", ok: false, why: "Data loss risk." }
        ]
      },
      {
        q: "Story Chapter 3: Duplicate message processed twice.",
        image: "assets/scn-message-queues-3.gif",
        options: [
          { t: "Make consumer idempotent", ok: true, why: "Correct for at-least-once delivery." },
          { t: "Assume duplicates never happen", ok: false, why: "Unsafe assumption." },
          { t: "Disable acknowledgments", ok: false, why: "Breaks delivery control." }
        ]
      }
    ];

    base.quiz = [
      { q: "Why use message queue?", options: ["Async decoupling and buffering", "Replace database", "Avoid monitoring"], answer: 0 },
      { q: "DLQ is used for:", options: ["Repeatedly failing messages", "Fast cache reads", "Session auth"], answer: 0 },
      { q: "At-least-once delivery implies:", options: ["Duplicates can happen", "No retries", "Strict exactly-once always"], answer: 0 },
      { q: "Safe consumer design requires:", options: ["Idempotency", "Random retries", "No ACKs"], answer: 0 }
    ];

    base.interview = [
      { q: "When should you introduce a queue?", a: "When synchronous dependencies increase latency or failure coupling, and workloads can be processed asynchronously with eventual consistency." },
      { q: "How do you handle failed messages?", a: "Use bounded retries with exponential backoff, move poison messages to DLQ, and add alerting/replay workflows." },
      { q: "Why is idempotency important?", a: "Most queue systems are at-least-once; idempotent consumers prevent duplicate side effects during retries or redelivery." }
    ];
  }

  if (id === "api-gateway") {
    base.kidExplain = [
      "Story time: Riya has many shops (services), and customers get confused which door to use.",
      "She builds one smart front desk (API Gateway).",
      "Now every customer comes to one desk, and the desk sends them to right shop.",
      "The desk checks identity, controls crowd, and keeps bad traffic out.",
      "Result: cleaner system, safer APIs, happier clients."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Mobile app must call 5 services for one screen.",
        image: "assets/scn-api-gateway-1.gif",
        options: [
          { t: "Use gateway aggregation endpoint", ok: true, why: "Correct: fewer client round trips." },
          { t: "Call every service directly from app", ok: false, why: "Complex and fragile client logic." },
          { t: "Duplicate data manually in app", ok: false, why: "Hard to maintain." }
        ]
      },
      {
        q: "Story Chapter 2: Abuse traffic spikes from one client.",
        image: "assets/scn-api-gateway-2.gif",
        options: [
          { t: "Apply rate limiting + throttling at gateway", ok: true, why: "Correct backend protection." },
          { t: "Let all requests pass", ok: false, why: "Can overload services." },
          { t: "Shut down all APIs", ok: false, why: "Too disruptive." }
        ]
      },
      {
        q: "Story Chapter 3: One downstream service is failing intermittently.",
        image: "assets/scn-api-gateway-3.gif",
        options: [
          { t: "Use timeout + circuit breaker + fallback", ok: true, why: "Correct resilience pattern." },
          { t: "Retry forever", ok: false, why: "Amplifies failure." },
          { t: "Disable monitoring", ok: false, why: "Removes visibility." }
        ]
      }
    ];

    base.quiz = [
      { q: "Primary purpose of API Gateway:", options: ["Unified entry + policy control", "Replace database", "Remove auth"], answer: 0 },
      { q: "Gateway rate limiting helps:", options: ["Protect backend from abuse", "Increase payload size", "Skip auth"], answer: 0 },
      { q: "Request aggregation means:", options: ["Combine multiple service responses", "Delete logs", "Add random retries"], answer: 0 },
      { q: "Circuit breaker is used for:", options: ["Handling failing upstream safely", "Image compression", "Session storage"], answer: 0 }
    ];

    base.interview = [
      { q: "Why use API Gateway in microservices?", a: "It centralizes routing, auth, rate limiting, and observability so clients interact with one stable entrypoint instead of many internal services." },
      { q: "What are key risks of putting too much logic in gateway?", a: "Gateway bloat can create bottlenecks and tight coupling. Keep business logic in services; keep gateway focused on edge concerns." },
      { q: "How do you measure gateway health?", a: "Monitor p95 latency, auth failures, 4xx/5xx split, upstream timeout rate, and throttling events per client/service route." }
    ];
  }

  if (id === "database-replication") {
    base.kidExplain = [
      "Story time: Zara has one important notebook (database).",
      "Too many students keep asking to read from it, so the notebook gets overloaded.",
      "She creates clean copies of the notebook and gives them to helpers.",
      "New changes are written in the main notebook, then copied to helper notebooks.",
      "Now reads are fast, and if one notebook is lost, another can take over."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: Read traffic is 10x, primary DB CPU is high.",
        image: "assets/scn-database-replication-1.gif",
        options: [
          { t: "Add read replicas and route read queries", ok: true, why: "Correct read-scaling approach." },
          { t: "Route all reads+writes to one DB", ok: false, why: "Keeps same bottleneck." },
          { t: "Disable monitoring", ok: false, why: "Never remove visibility." }
        ]
      },
      {
        q: "Story Chapter 2: Users complain about stale reads right after update.",
        image: "assets/scn-database-replication-2.gif",
        options: [
          { t: "Use read-after-write policy (read from primary briefly)", ok: true, why: "Correct consistency handling." },
          { t: "Ignore replica lag", ok: false, why: "Breaks user trust." },
          { t: "Turn off replication", ok: false, why: "Loses HA/read scale." }
        ]
      },
      {
        q: "Story Chapter 3: Primary fails during peak traffic.",
        image: "assets/scn-database-replication-3.gif",
        options: [
          { t: "Promote healthy replica using failover automation", ok: true, why: "Correct HA response." },
          { t: "Wait manually for hours", ok: false, why: "High downtime." },
          { t: "Bring up second primary without coordination", ok: false, why: "Split-brain risk." }
        ]
      }
    ];

    base.quiz = [
      { q: "Main benefit of replication:", options: ["Availability + read scale", "Smaller UI bundle", "No backups needed"], answer: 0 },
      { q: "Replication lag means:", options: ["Replica behind primary", "Disk is full", "Network down forever"], answer: 0 },
      { q: "For strict read-after-write, best choice:", options: ["Read from primary briefly", "Always random replica", "No consistency policy"], answer: 0 },
      { q: "Failover should avoid:", options: ["Split brain", "Health checks", "Monitoring"], answer: 0 }
    ];

    base.interview = [
      { q: "Why use replication?", a: "Replication improves high availability and read scalability by maintaining synchronized copies of primary data across nodes." },
      { q: "Sync vs async replication?", a: "Synchronous gives stronger consistency but higher write latency; asynchronous is faster but may expose replica lag." },
      { q: "What metrics matter most?", a: "Replication lag, replica health, failover time (RTO), recovery point objective (RPO), and read/write latency under failover tests." }
    ];
  }

  if (id === "caching") {
    base.kidExplain = [
      "Story time: Arjun runs a bookstore app. During exam week, thousands of students open the same bestseller page.",
      "Without cache, every request asks the database again and again. Pages become slow.",
      "With cache, the app stores popular results in fast memory and serves them instantly.",
      "When prices or stock change, old cached data must be updated/invalidated so users see correct info.",
      "Result: fast pages, lower DB load, and stable performance during spikes."
    ];

    base.scenarios = [
      {
        q: "Story Chapter 1: 80% of traffic is repeated reads for the same 50 book pages.",
        image: "assets/scn-caching-1.gif",
        options: [
          { t: "Use cache-aside with TTL for hot pages", ok: true, why: "Correct: ideal read-heavy caching strategy." },
          { t: "Query DB on every request", ok: false, why: "Unnecessary backend load and latency." },
          { t: "Cache forever without expiry", ok: false, why: "High stale-data risk." }
        ]
      },
      {
        q: "Story Chapter 2: Price update must reflect quickly across app.",
        image: "assets/scn-caching-2.gif",
        options: [
          { t: "Invalidate/update cache on write", ok: true, why: "Correct consistency approach." },
          { t: "Long TTL only", ok: false, why: "Stale values remain visible." },
          { t: "Disable all caching", ok: false, why: "Over-correction, hurts performance." }
        ]
      },
      {
        q: "Story Chapter 3: Hot key expires and thousands of requests miss together.",
        image: "assets/scn-caching-3.gif",
        options: [
          { t: "Use single-flight + jittered TTL + warmup", ok: true, why: "Correct anti-stampede design." },
          { t: "Increase DB timeout", ok: false, why: "Does not prevent surge." },
          { t: "Retry aggressively from all clients", ok: false, why: "Amplifies overload." }
        ]
      }
    ];

    base.quiz = [
      { q: "What is a cache hit?", options: ["Data found in cache", "DB connection closed", "Timeout happened"], answer: 0 },
      { q: "Best pattern for read-heavy APIs?", options: ["Cache-aside", "No-cache always", "Write-behind only"], answer: 0 },
      { q: "What helps prevent cache stampede?", options: ["Single-flight + jitter", "Disable TTL", "More retries"], answer: 0 },
      { q: "When data changes, what keeps cache correct?", options: ["Invalidation/update on write", "Never evict", "Only increase memory"], answer: 0 }
    ];

    base.interview = [
      { q: "Explain caching in one minute.", a: "Caching stores frequently accessed data in a low-latency layer (usually memory) so repeated requests avoid expensive backend reads. Done right, it improves response time and reduces infrastructure cost." },
      { q: "Cache-aside vs write-through?", a: "Cache-aside fills cache on read miss and is simple for read-heavy workloads. Write-through updates cache and DB during writes for better freshness consistency." },
      { q: "How do you evaluate cache effectiveness?", a: "Track hit ratio, miss ratio, stale-read incidents, DB offload, and p95/p99 latency. If hit ratio rises and DB load drops while freshness stays acceptable, cache strategy is working." }
    ];
  }

  return base;
}

const TOPICS = [
  buildTopic("load-balancing", "Load Balancing", "beginner"),
  buildTopic("caching", "Caching", "beginner"),
  buildTopic("database-indexing", "Database Indexing", "beginner"),
  buildTopic("database-replication", "Database Replication", "intermediate"),
  buildTopic("api-gateway", "API Gateway", "intermediate"),
  buildTopic("message-queues", "Message Queues", "intermediate"),
  buildTopic("pub-sub", "Pub/Sub Event-Driven", "intermediate"),
  buildTopic("rate-limiting", "Rate Limiting", "intermediate"),
  buildTopic("database-sharding", "Database Sharding", "advanced"),
  buildTopic("consistency-cap", "Consistency & CAP", "advanced"),
  buildTopic("cdn", "CDN & Edge", "advanced"),
  buildTopic("observability", "Observability", "advanced"),
  buildTopic("authentication", "AuthN/AuthZ", "advanced"),
  buildTopic("microservices", "Microservices vs Monolith", "advanced")
];

const dashboardView = el("dashboardView"), topicView = el("topicView");
const themeSelect = el("themeSelect"), themeBtn = el("themeBtn");
const userNameLabel = el("userNameLabel"), totalScoreEl = el("totalScore"), topicsDoneEl = el("topicsDone"), streakEl = el("streak"), topicFlowMap = el("topicFlowMap");
const backBtn = el("backBtn"), backBtnBottom = el("backBtnBottom"), topicTitle = el("topicTitle"), topicIntro = el("topicIntro"), kidExplain = el("kidExplain"), topicFlowContainer = el("topicFlowContainer"), deepDive = el("deepDive"), insightCards = el("insightCards"), copyAllInsightsBtn = el("copyAllInsightsBtn"), copyAllInsightsMsg = el("copyAllInsightsMsg"), keywordWrap = el("keywordWrap"), scenarioWrap = el("scenarioWrap"), quizWrap = el("quizWrap"), quizMsg = el("quizMsg"), interviewWrap = el("interviewWrap"), topicListFront = el("topicListFront"), frontTitle = el("frontTitle"), frontDesc1 = el("frontDesc1"), frontDesc2 = el("frontDesc2"), frontTopicsHeading = el("frontTopicsHeading");

let currentUser = null;
let currentTopicId = null;
let lastTopicsJsonHash = '';
let FRONT_PAGE = {
  title: "What is System Design?",
  desc1: "System design means planning how an app should work when lots of users come at once. It decides how requests move, where data is stored, how to avoid crashes, and how to scale safely.",
  desc2: "In simple words: build the app like a smart city — good roads (network), traffic control (load balancer), fast stores (cache), and distributed zones (sharding).",
  topicsHeading: "Topics covered in this learning flow"
};
init();

async function init(){
  try { 
    if (window.mermaid) {
      mermaid.initialize({ 
        startOnLoad: false, 
        theme: 'dark',
        themeVariables: {
          fontFamily: 'Inter, Segoe UI, sans-serif',
          fontSize: '16px'
        },
        flowchart: { curve: 'basis' }
      }); 
    } 
  } catch(e) {}
  try { bindTheme(); } catch(e) {}
  if (backBtn) backBtn.onclick = ()=>show('dashboard');
  if (backBtnBottom) backBtnBottom.onclick = ()=>show('dashboard');
  
  try { await loadTopicsFromJson(); } catch(e) {}
  
  try { initStarfield(); } catch(e) {}
  try { initCodeRain(); } catch(e) {}
  try { initInteractiveBackground(); } catch(e) {}
  try { init3DInteractions(); } catch(e) {}
  try { applyFrontPageContent(); } catch(e) {}
  try { renderFrontTopicList(); } catch(e) {}
  try { startContentAutoReload(); } catch(e) {}

  try {
    currentUser = "Learner";
    const users = getUsers();
    if(!users[currentUser]) {
      users[currentUser] = { stats: { score: 0, completed: [], streak: 1 } };
      saveUsers(users);
    }
  } catch(e) { console.error('User initialization error', e); }
  
  openDashboard();
}

function bindTheme(){
  const options = ['galaxy','mint','sunset'];
  let saved = 'galaxy';
  try { saved = localStorage.getItem(THEME_KEY) || 'galaxy'; } catch(e) {}
  if (themeSelect) themeSelect.value=saved;
  applyTheme(saved);

  if (themeSelect) {
    themeSelect.onchange=()=>{
      applyTheme(themeSelect.value);
      try { localStorage.setItem(THEME_KEY,themeSelect.value); } catch(e) {}
    };
  }

  if (themeBtn) {
    themeBtn.onclick = () => {
      if (!themeSelect) return;
      const i = options.indexOf(themeSelect.value);
      const next = options[(i + 1) % options.length];
      themeSelect.value = next;
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch(e) {}
    };
  }
}
function applyTheme(t){ document.documentElement.setAttribute('data-theme', t); }

async function _applyLoadedContent(parsed){
  let extracted = null;
  if (Array.isArray(parsed) && parsed.length) extracted = parsed;
  else if (parsed && Array.isArray(parsed.topics) && parsed.topics.length) extracted = parsed.topics;
  else if (parsed && parsed.topics && Array.isArray(parsed.topics.value) && parsed.topics.value.length) extracted = parsed.topics.value;
  
  if (extracted) {
    TOPICS.splice(0, TOPICS.length, ...extracted);
    if (parsed && parsed.frontPage && typeof parsed.frontPage === 'object') {
      FRONT_PAGE = { ...FRONT_PAGE, ...parsed.frontPage };
    }
    return true;
  }

  return false;
}

async function loadTopicsFromJson(){
  try {
    const res = await fetch(`./topics-content.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    const ok = _applyLoadedContent(parsed);
    if (!ok) throw new Error('topics-content.json must be an array or { frontPage, topics[] }');
    try { lastTopicsJsonHash = JSON.stringify(parsed); } catch {}
  } catch (e) {
    console.error('Failed to load topics-content.json. JSON is now required as source of truth.', e);
  }
}

function applyFrontPageContent(){
  if (frontTitle) frontTitle.textContent = FRONT_PAGE.title || 'What is System Design?';
  if (frontDesc1) frontDesc1.textContent = FRONT_PAGE.desc1 || '';
  if (frontDesc2) frontDesc2.textContent = FRONT_PAGE.desc2 || '';
  if (frontTopicsHeading) frontTopicsHeading.textContent = FRONT_PAGE.topicsHeading || 'Topics covered in this learning flow';
}

function renderFrontTopicList(){
  if (!topicListFront) return;
  topicListFront.innerHTML = TOPICS.map((t, i) => `<li>${i + 1}) ${t.title}</li>`).join('');
}

function openDashboard(){ renderDashboard(); show('dashboard'); }
function renderDashboard(){
  try {
    const user = getUsers()[currentUser] || { stats: { score: 0, completed: [], streak: 1 } }; 
    if (userNameLabel) userNameLabel.textContent=currentUser; 
    if (totalScoreEl) totalScoreEl.textContent=user.stats?.score || 0; 
    if (topicsDoneEl) topicsDoneEl.textContent=user.stats?.completed?.length || 0; 
    if (streakEl) streakEl.textContent=user.stats?.streak || 1;
  } catch(e) { console.error('Dashboard user stats error', e); }

  const groups = ["beginner","intermediate","advanced"];
  const label = { beginner: "Beginner Lane", intermediate: "Intermediate Lane", advanced: "Advanced Lane" };

  if (!topicFlowMap) return;
  topicFlowMap.innerHTML = groups.map(g => {
    const items = TOPICS.filter(t => t.level === g).map((t, idx, arr) => `
      <div class='flow-topic'>
        <div class='topic-node-gif' data-mmd='${t.nodeGif || ''}'>Loading diagram...</div>
        <h4>${t.title || 'Unknown'}</h4>
        <button data-topic='${t.id}'>Learn ${t.title || 'Unknown'}</button>
      </div>
      ${idx < arr.length - 1 ? "<div class='flow-step-arrow'>↓</div>" : ""}
    `).join('');
    return `<div class='lane'><h4>${label[g]}</h4>${items}</div>`;
  }).join('');

  topicFlowMap.querySelectorAll('button').forEach(b => b.onclick = () => openTopic(b.dataset.topic));
  topicFlowMap.querySelectorAll('.topic-node-gif').forEach(async el => {
    try {
      if (!el.dataset.mmd) { el.textContent = 'No diagram'; return; }
      const res = await fetch(`${el.dataset.mmd}?v=${Date.now()}`);
      if(res.ok) {
        el.innerHTML = `<pre class="mermaid">${await res.text()}</pre>`;
        if (window.mermaid) mermaid.init(undefined, el.querySelectorAll('.mermaid'));
      } else { el.textContent = 'Diagram not found'; }
    } catch(e) { console.error('Topic Node Diagram Error:', e); el.textContent = 'Diagram error'; }
  });
}

function openTopic(topicId){
  const t=TOPICS.find(x=>x.id===topicId); if(!t) return;
  currentTopicId = topicId;
  topicTitle.textContent=`${t.title || 'Unknown'} (${capitalize(t.level || 'Unknown')})`;
  topicIntro.textContent=t.intro || '';
  if(Array.isArray(t.kidExplain)) kidExplain.innerHTML=t.kidExplain.map(p=>`<p>${p}</p>`).join('');
  if(Array.isArray(t.deepDive)) deepDive.innerHTML=t.deepDive.map(p=>`<p>${p}</p>`).join('');
  renderTopicInsights(t);
  if(Array.isArray(t.keywords)) keywordWrap.innerHTML=t.keywords.map(([k,v])=>`<div class='keyword-item'><strong>${k}</strong><div class='muted'>${v}</div></div>`).join('');
  if (topicFlowContainer && t.flowGif) {
    topicFlowContainer.innerHTML = 'Loading diagram...';
    fetch(`${t.flowGif}?v=${Date.now()}`).then(r=>{if(!r.ok)throw new Error(); return r.text();}).then(txt=>{
      topicFlowContainer.innerHTML = `<pre class="mermaid">${txt}</pre>`;
      if (window.mermaid) mermaid.init(undefined, topicFlowContainer.querySelectorAll('.mermaid'));
    }).catch((e) => { console.error('Topic Flow Diagram Error:', e); topicFlowContainer.textContent = 'Error loading diagram'; });
  }
  renderScenarios(t); renderQuiz(t); renderInterview(t); show('topic');
}

function renderTopicInsights(topic){
  if (!insightCards) return;
  const qa = Array.isArray(topic.interview) ? topic.interview : [];

  const cards = [
    { label: '90-second answer', text: qa[0]?.a || 'Start with requirements, then architecture, trade-offs, and measurable validation.' },
    { label: 'Senior-level differentiator', text: qa[1]?.a || 'Show trade-off depth, operational impact, and rollout safety.' },
    { label: 'What to draw on whiteboard', text: qa[2]?.a || 'Draw request/data flow with one failure path and one scaling path.' },
    { label: 'Practice prompt', text: qa[0]?.q || `How would you explain ${topic.title} clearly in an interview?` }
  ];

  const joinedText = cards.map(c => `${c.label}: ${c.text}`).join('\n\n');

  insightCards.innerHTML = cards.map((c, idx) => `
    <article class="insight-card">
      <div class="insight-head">
        <h4>${c.label}</h4>
        <button class="ghost insight-copy" data-idx="${idx}" type="button">Copy</button>
      </div>
      <p>${c.text}</p>
      <div class="small insight-msg" id="insight-msg-${idx}"></div>
    </article>
  `).join('');

  insightCards.querySelectorAll('.insight-copy').forEach(btn => {
    btn.onclick = async () => {
      const i = Number(btn.dataset.idx);
      const text = cards[i]?.text || '';
      const msg = insightCards.querySelector(`#insight-msg-${i}`);
      try {
        await navigator.clipboard.writeText(text);
        if (msg) msg.textContent = '✅ Copied to clipboard';
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        if (msg) msg.textContent = '✅ Copied to clipboard';
      }
      setTimeout(() => { if (msg) msg.textContent = ''; }, 1400);
    };
  });

  if (copyAllInsightsBtn) {
    copyAllInsightsBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(joinedText);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = joinedText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (copyAllInsightsMsg) copyAllInsightsMsg.textContent = '✅ Copied all interview focus cards';
      setTimeout(() => { if (copyAllInsightsMsg) copyAllInsightsMsg.textContent = ''; }, 1600);
    };
  }
}

function renderScenarios(topic){ 
  if (!Array.isArray(topic.scenarios)) return;
  scenarioWrap.innerHTML=''; const v=Date.now(); 
  topic.scenarios.forEach((s,i)=>{ 
    const box=document.createElement('div'); box.className='scenario'; 
    box.innerHTML=`<strong>Scenario ${i+1}:</strong> ${s.q}<div class='scenario-img' id='scn-diag-${i}'>Loading diagram...</div><div class='options'></div><div class='small' id='fb-${i}'></div>`; 
    const opts=box.querySelector('.options'), fb=box.querySelector(`#fb-${i}`); 
    if(Array.isArray(s.options)) s.options.forEach(op=>{ const b=document.createElement('button'); b.className='opt'; b.textContent=op.t; b.onclick=()=>{ [...opts.children].forEach(x=>x.disabled=true); b.classList.add(op.ok?'correct':'wrong'); fb.textContent=`${op.ok?'✅':'❌'} ${op.why}`; }; opts.appendChild(b); }); 
    scenarioWrap.appendChild(box); 
    if(s.image) fetch(`${s.image}?v=${v}`).then(r=>{if(!r.ok)throw new Error(); return r.text();}).then(txt=>{
      const diag = box.querySelector(`#scn-diag-${i}`);
      diag.innerHTML = `<pre class="mermaid">${txt}</pre>`;
      if (window.mermaid) mermaid.init(undefined, diag.querySelectorAll('.mermaid'));
    }).catch((e)=>{ console.error('Scenario Diagram Error:', e); box.querySelector(`#scn-diag-${i}`).textContent = 'Error loading diagram'; });
  }); 
}
function renderQuiz(topic){ quizWrap.innerHTML=''; quizMsg.textContent=''; if(!Array.isArray(topic.quiz)) return; topic.quiz.forEach((q,i)=>{ const qBox=document.createElement('div'); qBox.className='quiz-q'; qBox.innerHTML=`<p><strong>Q${i+1}.</strong> ${q.q}</p><div class='options' id='q-${i}'></div>`; const w=qBox.querySelector(`#q-${i}`); if(Array.isArray(q.options)) q.options.forEach((txt,idx)=>{ const b=document.createElement('button'); b.className='opt'; b.textContent=txt; b.dataset.v=idx; w.appendChild(b);}); w.onclick=(e)=>{const b=e.target.closest('button'); if(!b)return; [...w.children].forEach(x=>x.classList.remove('correct')); b.classList.add('correct'); qBox.dataset.a=b.dataset.v;}; quizWrap.appendChild(qBox);}); const sb=document.createElement('button'); sb.textContent='Submit Quiz'; sb.onclick=()=>gradeQuiz(topic); quizWrap.appendChild(sb); }
function gradeQuiz(topic){ const boxes=[...document.querySelectorAll('.quiz-q')]; let c=0; boxes.forEach((box,i)=>{ const p=Number(box.dataset.a), r=topic.quiz[i].answer; [...box.querySelectorAll('.opt')].forEach((b,idx)=>{ b.classList.remove('wrong'); if(idx===r)b.classList.add('correct'); if(!Number.isNaN(p)&&p===idx&&idx!==r)b.classList.add('wrong');}); if(p===r)c++; }); const gain=c*10, pass=c>=Math.ceil(topic.quiz.length*0.67); const users=getUsers(), u=users[currentUser]; u.stats.score+=gain; if(pass&&!u.stats.completed.includes(topic.id))u.stats.completed.push(topic.id); saveUsers(users); quizMsg.textContent=pass?`🎉 ${c}/${topic.quiz.length} correct. +${gain} points. Topic completed.`:`${c}/${topic.quiz.length} correct. +${gain} points. Retry to complete.`; quizMsg.className=`feedback ${pass?'good':'bad'}`; renderDashboard(); }
function renderInterview(topic){ interviewWrap.innerHTML=''; if(!Array.isArray(topic.interview)) return; topic.interview.forEach((it,i)=>{ const c=document.createElement('div'); c.className='interview-item'; c.innerHTML=`<button class='interview-q ghost' data-open='false'><span>Q${i+1}. ${it.q}</span><span>＋</span></button><div class='interview-a hidden'>${it.a}</div>`; const b=c.querySelector('.interview-q'), a=c.querySelector('.interview-a'); b.onclick=()=>{ const o=b.dataset.open==='true'; b.dataset.open=String(!o); b.lastElementChild.textContent=o?'＋':'−'; a.classList.toggle('hidden',o);} ; interviewWrap.appendChild(c);}); }

function initStarfield(){
  const canvas = el('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const stars = [];

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    stars.length = 0;
    const count = Math.min(260, Math.floor((w * h) / 7000));
    for(let i=0;i<count;i++){
      stars.push({ x: Math.random()*w, y: Math.random()*h, z: 0.3 + Math.random()*1.7, r: 0.4 + Math.random()*1.6 });
    }
  }

  function tick(){
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = 'rgba(190,210,255,0.9)';
    for(const s of stars){
      s.y += s.z;
      if (s.y > h + 2){ s.y = -2; s.x = Math.random()*w; }
      ctx.globalAlpha = 0.45 + (s.z / 2.5);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize);
  resize();
  tick();
}

function initCodeRain(){
  const layer = el('bgCodeRain');
  if (!layer) return;
  const words = [
    'load-balancer','cache-hit','cache-miss','shard-key','replica-lag','api-gateway',
    'token-bucket','event-bus','pub-sub','idempotency','quorum','p99-latency',
    'circuit-breaker','retry-backoff','authn','authz','observability','trace-id'
  ];
  layer.innerHTML = '';
  const count = Math.max(18, Math.floor(window.innerWidth / 70));
  for (let i = 0; i < count; i++) {
    const drop = document.createElement('span');
    drop.className = 'code-drop';
    drop.textContent = words[Math.floor(Math.random() * words.length)];
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.animationDuration = `${7 + Math.random() * 12}s`;
    drop.style.animationDelay = `${-Math.random() * 14}s`;
    drop.style.opacity = `${0.18 + Math.random() * 0.22}`;
    layer.appendChild(drop);
  }
}

function initInteractiveBackground(){ const aurora = el('bgAurora'); const grid = el('bgGrid'); const layer = el('bgInteractive'); if (!layer) return; layer.innerHTML=''; const dots=[]; for(let i=0;i<24;i++){ const d=document.createElement('div'); d.className='bg-dot'; const x=Math.random()*window.innerWidth, y=Math.random()*window.innerHeight; d.style.left=`${x}px`; d.style.top=`${y}px`; layer.appendChild(d); dots.push({el:d,x,y,k:8+Math.random()*18}); } window.addEventListener('mousemove',(e)=>{ const nx=(e.clientX/window.innerWidth-0.5)*2, ny=(e.clientY/window.innerHeight-0.5)*2; aurora&&(aurora.style.transform=`translate(${nx*10}px, ${ny*10}px) scale(1.05)`); grid&&(grid.style.transform=`translate(${nx*6}px, ${ny*6}px)`); dots.forEach(dot=>{ const dx=e.clientX-dot.x, dy=e.clientY-dot.y; const dist=Math.max(30,Math.hypot(dx,dy)); const push=dot.k/dist; dot.el.style.transform=`translate(calc(-50% + ${-dx*push}px), calc(-50% + ${-dy*push}px))`; }); }); }

function startContentAutoReload(){
  setInterval(async () => {
    try {
      const res = await fetch(`./topics-content.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const parsed = await res.json();
      const hash = JSON.stringify(parsed);
      if (hash === lastTopicsJsonHash) return;

      if (!_applyLoadedContent(parsed)) return;
      lastTopicsJsonHash = hash;

      applyFrontPageContent();
      renderFrontTopicList();
      if (!dashboardView.classList.contains('hidden')) renderDashboard();
      if (!topicView.classList.contains('hidden') && currentTopicId) openTopic(currentTopicId);
    } catch {}
  }, 4000);
}

function init3DInteractions(){
  // Disabled to prevent text/card vibration while moving the cursor.
  return;
}

function show(v){ dashboardView.classList.add('hidden'); topicView.classList.add('hidden'); if(v==='dashboard')dashboardView.classList.remove('hidden'); if(v==='topic')topicView.classList.remove('hidden'); }
function getUsers(){ 
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)||'{}'); 
  } catch (e) {
    return {};
  }
}
function saveUsers(u){ try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch(e){} }
function el(id){ return document.getElementById(id); }
function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }