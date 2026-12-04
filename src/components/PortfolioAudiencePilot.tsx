import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { MessageCircle, Sparkles, X } from 'lucide-react'

const AUDIENCES = [
  { id: 'recruiter', label: 'HR / Recruiter', description: 'Role fit, evidence, and interview next steps.', starters: [
    { question: 'What would a recruiter summary cover?', sample: 'Example format: target role, a short capabilities summary, two verified project links, and a contact option. This preview uses no real candidate data.' },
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
type PreviewTurn = { id: number; question: string; sample: string }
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
  const nextId = useRef(0)
  const audience = AUDIENCES.find(role => role.id === selected) ?? AUDIENCES[3]
  const latest = turns.at(-1)

  useEffect(() => {
    if (open) header.current?.focus()
  }, [open])

  if (!open) return null
  return (
    <motion.section id="portfolio-chat-panel" aria-labelledby="portfolio-pilot-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: easeOut }}
      onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onClose() } }}
      className="fixed bottom-24 right-4 z-40 origin-bottom-right max-h-[calc(100dvh-7rem)] w-[390px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-green-400/30 bg-gray-950 text-gray-100 shadow-2xl sm:right-6">
      <header className="flex items-start gap-3 border-b border-green-400/20 px-4 py-3">
        <Sparkles aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-green-300" />
        <div className="flex-1">
          <h2 ref={header} tabIndex={-1} id="portfolio-pilot-heading" className="font-bold text-green-300">Portfolio assistant</h2>
          <p className="text-xs text-gray-300">Sandbox preview · sample replies only</p>
        </div>
        <button type="button" aria-label="Close chat panel" className={buttonStyle} onClick={onClose}>
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </header>
      <div className="space-y-4 p-4">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-white">What brings you here?</legend>
          <div className="grid grid-cols-2 gap-2">
            {AUDIENCES.map(role => (
              <label key={role.id} className={'flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs motion-safe:transition-colors motion-safe:duration-150 focus-within:outline-2 focus-within:outline-green-300 ' +
                (selected === role.id ? 'border-green-400 bg-green-950 text-green-200' : 'border-gray-700 bg-gray-900 text-gray-200')}>
                <input type="radio" name="portfolio-audience" value={role.id} checked={selected === role.id}
                  onChange={() => setSelected(role.id)} className="shrink-0 accent-green-400" />
                {role.label}
              </label>
            ))}
          </div>
        </fieldset>
        <p aria-live="polite" className="text-sm leading-relaxed text-gray-300">{audience.description}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonStyle} onClick={() => setSelected('general')}>Skip to General</button>
          <button type="button" className={buttonStyle} onClick={() => { setSelected('general'); setTurns([]) }}>New chat</button>
        </div>
        <motion.div key={audience.id} aria-label="Starter questions" className="space-y-2"
          initial={reduceMotion ? false : { opacity: 0.45, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.16, ease: easeOut }}>
          {audience.starters.map(starter => (
            <button type="button" key={starter.question} className={buttonStyle + ' block w-full bg-gray-900 text-left'}
              onClick={() => { const id = nextId.current++; setTurns(previous => [...previous, { id, ...starter }].slice(-8)) }}>
              {starter.question}
            </button>
          ))}
        </motion.div>
        <p role="status" aria-atomic="true" className="sr-only">{latest ? 'Sample reply: ' + latest.sample : ''}</p>
        {turns.length > 0 && (
          <ol aria-label="Sample conversation" className="space-y-2 border-t border-gray-700 pt-3">
            {turns.map(turn => (
              <motion.li key={turn.id} className="rounded-lg bg-gray-900 p-3 text-sm"
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.18, ease: easeOut }}>
                <p className="mb-1 font-semibold text-green-200">{turn.question}</p>
                <p className="leading-relaxed text-gray-200">{turn.sample}</p>
              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </motion.section>
  )
}
