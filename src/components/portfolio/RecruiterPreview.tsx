import { useState } from 'react'
import { ArrowDown, ArrowUpRight, FileText, Mail } from 'lucide-react'
import architecture from './java-modernization.html?raw'

export const RECRUITER_FIT_QUESTION = 'Is Anup a fit for a senior Java or platform role?'
export const RECRUITER_FIT_SUMMARY = 'Anup focuses on Java and Spring Boot APIs, application modernization, and cloud delivery. Start with the Java modernization case study for an example of a deployment trade-off.'
export const MODERNIZATION_CASE = '#java-modernization-preview'
export const REQUEST_RESUME = 'mailto:davinanup@gmail.com?subject=Resume%20request%20from%20your%20portfolio'
const CONTACT_EMAIL = 'mailto:davinanup@gmail.com?subject=Senior%20engineering%20opportunity'

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-green-400 px-4 py-2 font-semibold text-gray-950 hover:bg-green-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-300'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-green-400/40 px-4 py-2 text-green-100 hover:bg-green-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-300'
const profileLink = 'inline-flex min-h-11 items-center gap-2 text-sm font-medium text-green-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-green-300'

export default function RecruiterPreview() {
  const [diagramOpen, setDiagramOpen] = useState(false)

  return (
    <div className="mx-auto max-w-5xl px-5 pb-4 pt-6 sm:px-8 sm:pt-10">
      <section id="hero" aria-labelledby="recruiter-preview-title" className="rounded-2xl border border-green-400/30 bg-black p-5 sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-green-300">Anup Davin Mathivanan · Singapore</p>
        <h1 id="recruiter-preview-title" className="mb-3 max-w-2xl text-[1.7rem] leading-tight font-semibold text-white sm:text-4xl">
          Senior Java &amp; platform engineer
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-gray-200 sm:text-base">
          I work on Spring Boot APIs, Java upgrades and cloud delivery with Kubernetes and CI/CD. I’m looking for remote, hands-on senior engineering roles.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm" aria-label="Recruiter actions">
          <a href={CONTACT_EMAIL} className={primary}><Mail aria-hidden="true" className="h-4 w-4" /> Email Anup</a>
          <a href={REQUEST_RESUME} className={secondary}><FileText aria-hidden="true" className="h-4 w-4" /> Request résumé</a>
          <a href={MODERNIZATION_CASE} className={secondary}>Java case study <ArrowDown aria-hidden="true" className="h-4 w-4" /></a>
        </div>
      </section>
      <article id="java-modernization-preview" tabIndex={-1} aria-labelledby="java-modernization-title"
        className="mt-5 scroll-mt-4 rounded-2xl border border-gray-800 bg-black p-5 sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-green-300">Case study · Anonymized architecture walkthrough</p>
        <h2 id="java-modernization-title" className="text-xl font-semibold text-white sm:text-2xl">Moving to Java 21 without changing the deployment model</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-200 sm:text-base">
          The approach: upgrade to Java 21 and Spring Boot 3, but keep deploying a WAR on compatible external Tomcat. That separates application and servlet compatibility changes from any future platform move.
        </p>
        <dl className="mt-4 grid gap-4 text-sm leading-relaxed text-gray-200 sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-white">Trade-off</dt>
            <dd>One fewer change at cutover, but still an external container to maintain.</dd>
          </div>
          <div>
            <dt className="font-semibold text-white">Release checks</dt>
            <dd>Verify sign-in, sessions, database access and batch jobs. If a check fails, restore the prior runtime, WAR and configuration. These are review criteria, not reported production results.</dd>
          </div>
        </dl>
        <details className="mt-4 rounded-lg border border-gray-700"
          onToggle={(event) => setDiagramOpen(event.currentTarget.open)}>
          <summary className="min-h-11 cursor-pointer rounded-lg px-3 py-3 text-sm font-semibold text-green-200 focus-visible:outline-2 focus-visible:outline-green-300">Explore the architecture diagram</summary>
          {diagramOpen && (
            <iframe title="Java modernization architecture walkthrough" sandbox="allow-scripts" srcDoc={architecture}
              referrerPolicy="no-referrer" className="block h-[44rem] w-full rounded-b-lg border-0 bg-[#f3f8f5]"
            />
          )}
        </details>
      </article>
      <section id="contact" tabIndex={-1} aria-labelledby="recruiter-contact-title"
        className="mt-5 scroll-mt-4 rounded-2xl border border-gray-800 bg-black p-5 sm:p-8">
        <h2 id="recruiter-contact-title" className="text-xl font-semibold text-white">Get in touch</h2>
        <p className="mt-2 text-sm text-gray-200">For roles or a résumé, send a note directly. The email links open a draft in your own mail app.</p>
        <div className="mt-3 flex flex-wrap gap-x-5">
          <a className={profileLink} href={CONTACT_EMAIL}>Email Anup</a>
          <a className={profileLink} href="https://www.linkedin.com/in/anup-davin-mathivanan" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
          <a className={profileLink} href="https://github.com/anupdavin" target="_blank" rel="noreferrer">GitHub <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
        </div>
      </section>
    </div>
  )
}
