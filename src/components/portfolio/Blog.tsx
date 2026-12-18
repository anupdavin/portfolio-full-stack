export default function Blog() {
  return (
    <div className="max-w-5xl mx-auto">
      <header className="text-center mb-12">
        <h2 className="text-4xl md:text-6xl font-bold mb-4 glow-text">$ cat blog</h2>
        <p className="text-lg text-gray-300">Systems Unfolded — Architecture Series</p>
      </header>

      <article id="six-replicas-one-outage" aria-labelledby="six-replicas-title" className="scroll-mt-24 rounded-xl border border-green-400/25 bg-black/80 p-5 sm:p-8 md:p-12">
        <header className="border-b border-green-400/20 pb-6 mb-8">
          <p className="text-sm text-green-400 mb-3">Article 002 · <time dateTime="2026-12-18">18 Dec 2026</time></p>
          <h3 id="six-replicas-title" className="text-3xl md:text-4xl font-bold text-white leading-tight mb-4">Six Replicas, One Outage: Why Redundancy Is Not Enough</h3>
          <p className="text-lg text-gray-300 italic">Designing cloud applications around failure domains rather than replica counts.</p>
        </header>

        <div className="space-y-5 text-gray-300 text-base leading-relaxed">
          <p>A Spring Boot application has six replicas, a load balancer and automated scaling. On paper, it appears highly available.</p>
          <p>But what happens when every replica runs inside the same availability zone?</p>
          <p>A single infrastructure disruption could make the entire application unavailable, regardless of how many replicas were deployed.</p>
          <p>The problem is not insufficient redundancy. It is insufficient isolation.</p>

          <h4 className="text-xl md:text-2xl font-bold text-green-400 pt-6">Design around correlated failures</h4>
          <p>Cloud infrastructure is organized into geographical regions and isolated locations within those regions. These locations, commonly called availability zones, help reduce the probability that one physical infrastructure failure affects every application instance.</p>
          <p>However, distributing workloads across zones is only the beginning.</p>
          <p>Architects must understand failure domains: groups of components that can fail together because they share infrastructure, dependencies or operational changes.</p>
          <p>A physical server is a failure domain. So is a datacenter. A shared database, defective software release or centralized configuration dependency can introduce another.</p>
          <p>Counting replicas without understanding their failure domains creates a misleading picture of resilience.</p>

          <h4 className="text-xl md:text-2xl font-bold text-green-400 pt-6">Surviving an outage is not the same as serving traffic</h4>
          <p>Consider a hypothetical payment service with six Spring Boot replicas distributed evenly across three availability zones.</p>
          <p>Each replica has an assumed sustainable throughput of 500 requests per second.</p>

          <figure className="my-8 border border-green-400/20 rounded-lg p-3 sm:p-6 bg-gray-900/60 text-center text-sm">
            <div className="max-w-sm mx-auto rounded-md border border-blue-400/60 bg-blue-500/10 p-3 text-blue-200 font-semibold">Regional load balancer</div>
            <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-hidden="true">
              {['A', 'B', 'C'].map(zone => <span key={zone} className="text-gray-400 py-1">↓</span>)}
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="rounded-md border border-red-400/70 bg-red-500/10 p-2 sm:p-4 text-red-200">
                <div className="font-bold">AZ 1</div><div>2 replicas</div><div className="text-xs mt-2">Unavailable</div>
              </div>
              <div className="rounded-md border border-green-400/60 bg-green-500/10 p-2 sm:p-4 text-green-200">
                <div className="font-bold">AZ 2</div><div>2 replicas</div><div className="text-xs mt-2">Healthy</div>
              </div>
              <div className="rounded-md border border-green-400/60 bg-green-500/10 p-2 sm:p-4 text-green-200">
                <div className="font-bold">AZ 3</div><div>2 replicas</div><div className="text-xs mt-2">Healthy</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-hidden="true">
              {['A', 'B', 'C'].map(zone => <span key={zone} className="text-gray-400 py-1">↓</span>)}
            </div>
            <div className="max-w-md mx-auto rounded-md border border-amber-400/60 bg-amber-500/10 p-3 text-amber-200 font-semibold">Zone-resilient database</div>
            <figcaption className="mt-4 text-xs text-gray-400">Illustrative regional architecture: one zone fails; four replicas remain.</figcaption>
          </figure>

          <p>Under normal conditions, the modeled application capacity is 3,000 requests per second.</p>
          <p>If one availability zone fails, four replicas remain, providing only 2,000 requests per second.</p>
          <p>An incoming workload of 2,500 requests per second would exceed that surviving capacity. The application might remain online but experience increasing latency, rejected requests and cascading failures.</p>
          <p>A more resilient design would provision sufficient capacity before the disruption occurs, rather than depending entirely on successful autoscaling during an outage.</p>
          <p>This also reduces reliance on control-plane operations at precisely the moment when infrastructure may be impaired.</p>

          <h4 className="text-xl md:text-2xl font-bold text-green-400 pt-6">Stateful dependencies change the equation</h4>
          <p>Even sufficient application capacity cannot guarantee transaction availability.</p>
          <p>If every application replica depends on a single database located in the failed zone, the entire payment workflow may stop.</p>
          <p>Database replication, failover, connection recovery and transaction consistency must therefore be included in the architecture.</p>
          <p>Payment retries introduce an additional challenge: an interrupted response does not necessarily mean the original transaction failed. Idempotency and durable transaction identifiers are essential to avoiding duplicate processing.</p>

          <h4 className="text-xl md:text-2xl font-bold text-green-400 pt-6">Test assumptions, not just components</h4>
          <p>A useful resilience experiment models five conditions: normal operation, single-zone failure, multi-zone failover, surviving-capacity overload and database failure.</p>
          <p>A small deterministic Java simulation can demonstrate the relationships between these conditions without provisioning cloud infrastructure.</p>
          <p>Such a model cannot establish production throughput or recovery times. Its value lies in exposing incorrect architectural assumptions before more expensive testing begins.</p>

          <h4 className="text-xl md:text-2xl font-bold text-green-400 pt-6">Conclusion</h4>
          <p>Highly available architecture is not achieved simply by increasing replica counts.</p>
          <p>It requires independent failure domains, sufficient surviving capacity, resilient stateful dependencies and recovery mechanisms that have been tested against realistic failure scenarios.</p>
          <p>The most useful question is not how many instances are running.</p>
          <p className="font-semibold text-white">It is how much useful service remains when an entire failure domain disappears.</p>
        </div>

        <footer className="mt-10 pt-6 border-t border-green-400/20">
          <h4 className="text-green-400 font-semibold mb-3">References</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions-availability-zones.html" target="_blank" rel="noopener noreferrer" className="text-green-300 underline underline-offset-4 hover:text-white">AWS Regions and Availability Zones</a></li>
            <li><a href="https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview" target="_blank" rel="noopener noreferrer" className="text-green-300 underline underline-offset-4 hover:text-white">Azure Availability Zones</a></li>
            <li><a href="https://docs.cloud.google.com/architecture/deployment-archetypes" target="_blank" rel="noopener noreferrer" className="text-green-300 underline underline-offset-4 hover:text-white">Google Cloud Deployment Archetypes</a></li>
          </ul>
        </footer>
      </article>
    </div>
  )
}
