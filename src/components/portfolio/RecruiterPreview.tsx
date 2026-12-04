import { ArrowDown, ArrowUpRight, BriefcaseBusiness, FileText, Mail } from 'lucide-react'

export const RECRUITER_FIT_QUESTION = 'Is Anup a fit for a senior Java or platform role?'
export const RECRUITER_FIT_SUMMARY = 'Anup focuses on Java and Spring Boot APIs, application modernization, and cloud delivery. Worth a conversation for hands-on senior Java, full-stack, or platform roles. Start with the case study.'
export const MODERNIZATION_CASE = '#java-modernization-preview'
export const REQUEST_RESUME = 'mailto:davinanup@gmail.com?subject=Resume%20request%20from%20your%20portfolio'

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-green-400 px-4 py-2 font-semibold text-gray-950 hover:bg-green-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-300'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-green-400/40 px-4 py-2 text-green-100 hover:bg-green-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-300'

export default function RecruiterPreview() {
  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-8 sm:px-8 sm:pt-12">
      <section aria-labelledby="recruiter-preview-title" className="rounded-2xl border border-green-400/30 bg-gray-950 p-5 text-gray-100 sm:p-8">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-green-300">
          <BriefcaseBusiness aria-hidden="true" className="h-4 w-4" /> Recruiter preview · Anup Davin Mathivanan
        </p>
        <h2 id="recruiter-preview-title" className="mb-3 text-2xl font-semibold text-white sm:text-4xl">
          Senior Java engineer for modernization and cloud delivery
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-gray-200 sm:text-base">
          Java and Spring Boot APIs, application modernization, and Kubernetes and CI/CD delivery. A starting point for senior Java, full-stack, and hands-on platform roles.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm" aria-label="Recruiter actions">
          <a href={MODERNIZATION_CASE} className={primary}>Read the case study <ArrowDown aria-hidden="true" className="h-4 w-4" /></a>
          <a href={REQUEST_RESUME} className={secondary}><FileText aria-hidden="true" className="h-4 w-4" /> Request résumé</a>
          <a href="#contact" className={secondary}><Mail aria-hidden="true" className="h-4 w-4" /> Contact Anup</a>
        </div>
      </section>
      <article id="java-modernization-preview" tabIndex={-1} aria-labelledby="java-modernization-title"
        className="mt-6 scroll-mt-24 rounded-2xl border border-gray-800 bg-gray-950 p-5 text-gray-100 sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-green-300">Anonymized architecture walkthrough · review draft</p>
        <h2 id="java-modernization-title" className="text-xl font-semibold text-white sm:text-2xl">Modernizing a Java web application</h2>
        <dl className="mt-4 space-y-4 text-sm leading-relaxed text-gray-200">
          <div>
            <dt className="font-semibold text-white">The constraint</dt>
            <dd>Move an enterprise web application to Java 21 and Spring Boot 3 without changing the deployment model or hosting platform in the same release.</dd>
          </div>
          <div>
            <dt className="font-semibold text-white">The decision</dt>
            <dd>Keep the WAR deployment on Tomcat while upgrading the app. That separates framework and servlet changes from a later platform move. The trade-off is keeping an external container to maintain for longer.</dd>
          </div>
          <div>
            <dt className="font-semibold text-white">What to verify before cutover</dt>
            <dd>Build and start the new WAR, replay sign-in and session checks, validate the database connection and batch jobs, and rehearse a rollback to the prior artifact. These are proposed checks, not reported production results.</dd>
          </div>
        </dl>
        <a href="https://github.com/anupdavin" target="_blank" rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-green-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-green-300">
          Browse public GitHub work <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </article>
    </div>
  )
}
