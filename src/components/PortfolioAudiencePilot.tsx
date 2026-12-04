import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { MessageCircle, Sparkles, X } from 'lucide-react'
import { MODERNIZATION_CASE, RECRUITER_FIT_QUESTION, RECRUITER_FIT_SUMMARY, REQUEST_RESUME } from './portfolio/RecruiterPreview'

const AUDIENCES = [
  { id: 'recruiter', label: 'HR / Recruiter', description: 'Role fit, evidence, and interview next steps.', starters: [
    { question: RECRUITER_FIT_QUESTION, sample: RECRUITER_FIT_SUMMARY },
    { question: 'How would I assess job fit?', sample: 'Example format: requirement, supporting evidence, and an explicit gap when evidence is missing. Job description submission is not part of this preview.' },
  ] },
  { id: 'architect', label: 'Technical Architect', description: 'System design, constraints, and trade-offs.', starters: [
    { question: 'Walk me through a system design.', sample: 'Example format: requirements, components, trust boundaries, reliability targets, and two design trade-offs. This is a synthetic outline, not a project claim.' },
    { question: 'What failure modes would you review?', sample: 'Example format: dependency outage, request timeout, retry limits, and how the system behaves while recovering.' },
  ] },
  { id: 'client', label: 'Prospective Client', description: 'Business needs, delivery scope, and next steps.', starters: [
    { question: 'How would a project start?', sample: 'Example format: clarify the business outcome, map the current process, agree on a small milestone, and define how to measure success.' },
    { question: 'What should I bring to a first call?', sample: 'Example inputs: the problem, who is affected, the current workflow, and your constraints. Please do not share confidential material in this preview.' },
  ] },
  { id: 'general', label: 'General', description: 'Start with a quick tour, no role required.', starters: [
    { question: 'What can I explore here?', sample: 'Example paths: professional overview, project case studies, and contact options. The rest of the portfolio works independently of this preview.' },
    { question: 'How does this preview work?', sample: 'Each role shows different starter questions. Answers are fixed examples, not generated replies, and nothing is sent to a server or model.' },
  ] },
] as const

type AudienceId = (typeof AUDIENCES)[number]['id']
type PreviewTurn = { id: number; audience: AudienceId; question: string; sample: string }
const easeOut = [0.2, 0.8, 0.2, 1] as const
const buttonStyle = 'rounded-lg border border-green-400/30 px-3 py-2 text-sm text-green-100 hover:bg-green-400/10 motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-300'

export function PilotLauncherIcon({ open }: { open: boolean }) {
  const reduceMotion = useReducedMotion()
  const Icon = open ? X : MessageCircle
  return (
    <motion.span
      key={open ? 'close' : 'open'}
      aria-hidden="true"
      className="block"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.15, ease: easeOut }}
    >
      <Icon className="h-6 w-6" />
    </motion.span>
  )
}

export default function PortfolioAudiencePilot({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduceMotion = useReducedMotion()
  const [selected, setSelected] = useState<AudienceId>('general')
  const [turns, setTurns] = useState<PreviewTurn[]>([])
  const header = useRef<HTMLHeadingElement>(null)
  const scrollBody = useRef<HTMLDivElement>(null)
  const latestReply = useRef<HTMLLIElement>(null)
  const revealed = useRef<number | undefined>(undefined)
  const nextId = useRef(0)
  const audience = AUDIENCES.find(role => role.id === selected) ?? AUDIENCES[3]
  const latest = turns.at(-1)
  const latestId = latest?.id

  useEffect(() => {
    if (open) header.current?.focus()
  }, [open])

  useLayoutEffect(() => {
    if (!open || latestId === undefined || revealed.current === latestId) return
    const body = scrollBody.current
    const reply = latestReply.current
    if (!body || !reply) return
    revealed.current = latestId
    const top = reply.offsetTop
    const bottom = top + reply.offsetHeight + 10
    // A long reply may not fit; start with its heading instead of hiding the beginning.
    if (bottom > body.scrollTop + body.clientHeight) {
      body.scrollTop = Math.min(top, bottom - body.clientHeight)
    }
  }, [open, latestId])

  if (!open) return null
  return (
    <motion.section id="portfolio-chat-panel" aria-labelledby="portfolio-pilot-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: easeOut }}
      onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onClose() } }}
      className="fixed bottom-24 right-4 z-40 flex max-h-[calc(100dvh-10.5rem)] w-[420px] max-w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-green-400/30 bg-gray-950 text-gray-100 shadow-2xl sm:right-6">
      <header className="flex shrink-0 items-start gap-3 border-b border-green-400/20 px-4 py-2">
        <Sparkles aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-green-300" />
        <div className="flex-1">
          <h2 ref={header} tabIndex={-1} id="portfolio-pilot-heading" className="font-bold text-green-300">Portfolio assistant</h2>
          <p className="text-xs text-gray-300">Sandbox preview · no AI calls</p>
        </div>
        <button type="button" aria-label="Close chat panel" className={buttonStyle} onClick={onClose}>
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </header>
      <div ref={scrollBody} className="relative min-h-0 space-y-3 overflow-y-auto overscroll-contain p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <label htmlFor="portfolio-audience" className="shrink-0 text-xs font-semibold text-gray-200">Audience</label>
          <select id="portfolio-audience" value={selected}
            onChange={event => {
              const role = AUDIENCES.find(item => item.id === event.target.value)
              if (role) setSelected(role.id)
            }}
            className="min-h-10 min-w-0 flex-1 rounded-md border border-gray-600 bg-gray-900 px-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-green-300">
            {AUDIENCES.map(role => <option key={role.id} value={role.id}>{role.label}</option>)}
          </select>
          <button type="button" className={buttonStyle + ' shrink-0'} onClick={() => {
            setSelected('general')
            setTurns([])
            if (scrollBody.current) scrollBody.current.scrollTop = 0
          }}>New chat</button>
        </div>
        <p aria-live="polite" className="text-sm leading-relaxed text-gray-300">{audience.description}</p>
        <motion.div key={audience.id} aria-label="Starter questions" className="space-y-2"
          initial={reduceMotion ? false : { opacity: 0.45, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.16, ease: easeOut }}>
          {audience.starters.map(starter => (
            <button type="button" key={starter.question} className={buttonStyle + ' block w-full bg-gray-900 text-left'}
              onClick={() => { const id = nextId.current++; setTurns(previous => [...previous, { id, audience: audience.id, ...starter }].slice(-8)) }}>
              {starter.question}
            </button>
          ))}
        </motion.div>
        <p role="status" aria-atomic="true" className="sr-only">{latest ? 'Sample reply: ' + latest.sample : ''}</p>
        {turns.length > 0 && (
          <ol aria-label="Sample conversation" className="space-y-2 border-t border-gray-700 pt-3">
            {turns.map(turn => (
              <motion.li key={turn.id} ref={turn.id === latestId ? latestReply : undefined} className="rounded-lg bg-gray-900 p-3 text-sm"
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.18, ease: easeOut }}>
                <p className="mb-1 font-semibold text-green-200">{turn.question}</p>
                <p className="leading-relaxed text-gray-200">{turn.sample}</p>
                {turn.audience === 'recruiter' && turn.question === RECRUITER_FIT_QUESTION && (
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-sm">
                    <a href={MODERNIZATION_CASE} onClick={onClose} className="text-green-200 underline underline-offset-4 focus-visible:outline-2">
                      Read the case study
                    </a>
                    <a href={REQUEST_RESUME} className="text-green-200 underline underline-offset-4 focus-visible:outline-2">Request résumé</a>
                  </div>
                )}

              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </motion.section>
  )
}
