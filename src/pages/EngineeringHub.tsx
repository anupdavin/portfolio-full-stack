import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, Network, FlaskConical, Film, Search } from 'lucide-react'
import released from '../engineering/releases.json'

type Kind = 'article' | 'system' | 'lab' | 'film'
type Release = { slug:string; title:string; summary:string; kind:Kind; domain:string; publishedAt:string; segments:string[]; url?:string; sources?:{title:string;url:string}[] }
const entries: Release[] = released.entries
const filters = [{id:'all',label:'All',icon:BookOpen},{id:'article',label:'Journal',icon:BookOpen},{id:'system',label:'Systems',icon:Network},{id:'lab',label:'Labs',icon:FlaskConical},{id:'film',label:'Films',icon:Film}] as const
function safeUrl(value: string) { try { return new URL(value).protocol === 'https:' } catch { return false } }

export default function EngineeringHub() {
  const [kind,setKind]=useState<string>('all')
  const [query,setQuery]=useState('')
  const [selected,setSelected]=useState<Release|null>(null)
  const filtered=useMemo(()=>entries.filter(x=>(kind==='all'||x.kind===kind)&&([x.title,x.summary,x.domain].join(' ').toLowerCase().includes(query.trim().toLowerCase()))),[kind,query])
  return <section className="max-w-6xl min-h-[80vh] mx-auto px-5 md:px-10 py-12 text-gray-200">
    <Link to="/" className="inline-flex items-center gap-2 text-sm text-green-300 hover:underline"><ArrowLeft size={16}/> Portfolio</Link>
    <header className="mt-10 pb-8 border-b border-green-400/20">
      <h1 className="text-4xl sm:text-6xl font-bold text-green-300 leading-tight">Systems Unfolded</h1>
      <p className="mt-4 max-w-2xl text-gray-300 text-lg leading-relaxed">Cloud systems, secure software delivery and distributed architecture. Technical notes and reproducible engineering work.</p>
    </header>
    <div className="mt-8 flex flex-col lg:flex-row gap-5 justify-between">
      <div className="flex flex-wrap gap-2" aria-label="Content type">{filters.map(f=><button key={f.id} type="button" aria-pressed={kind===f.id} onClick={()=>{setKind(f.id);setSelected(null)}} className={'inline-flex gap-2 items-center rounded-lg border px-3 py-2 text-sm '+(kind===f.id?'border-green-400 text-green-200 bg-green-950':'border-gray-700 text-gray-300 hover:border-green-400')}><f.icon size={16}/>{f.label}</button>)}</div>
      <label className="flex items-center gap-2 border border-gray-700 rounded-lg px-3 py-2"><Search size={18} aria-hidden="true" className="text-gray-400"/><span className="sr-only">Search engineering content</span><input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="Search topics" className="min-w-0 w-full bg-transparent text-gray-200 focus:outline-none"/></label>
    </div>
    {selected ? <article className="my-10 max-w-3xl">
      <button type="button" onClick={()=>setSelected(null)} className="text-green-300 mb-5 hover:underline">← Back to library</button>
      <p className="text-sm text-green-300">{selected.domain} · {selected.publishedAt}</p>
      <h2 className="mt-3 text-3xl font-bold">{selected.title}</h2>
      {selected.segments.map((p,i)=><p key={i} className="leading-8 mt-5 whitespace-pre-line">{p}</p>)}
      {selected.url&&safeUrl(selected.url)&&<a href={selected.url} className="text-green-300 underline mt-5 block" rel="noreferrer">Open resource</a>}
      {selected.sources&&selected.sources.length>0&&<><h3 className="font-bold mt-8">References</h3><ul className="list-disc pl-6 mt-3">{selected.sources.filter(s=>safeUrl(s.url)).map(s=><li key={s.url}><a className="text-green-300 underline" href={s.url} rel="noreferrer">{s.title}</a></li>)}</ul></>}
    </article> : <div className="mt-8" aria-live="polite">
      {filtered.length===0?<div className="rounded-xl border border-gray-800 bg-neutral-950 p-8 text-gray-400">{entries.length===0?'No published studies yet.':'No results for the selected filters.'}</div>:
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{filtered.map(item=><button type="button" key={item.slug} onClick={()=>setSelected(item)} className="rounded-xl text-left border border-gray-700 hover:border-green-400 bg-neutral-950 p-5"><p className="text-xs text-green-300">{item.domain} · {item.kind}</p><h2 className="font-bold text-xl mt-3">{item.title}</h2><p className="text-gray-400 mt-3 leading-relaxed">{item.summary}</p></button>)}</div>}
    </div>}
    <footer className="mt-20 border-t border-green-400/20 pt-8 flex flex-wrap justify-between gap-5"><div><h2 className="text-xl font-bold text-green-300">Discuss an engineering problem</h2><p className="mt-2 text-gray-400">Connect through the existing professional profile.</p></div><a href={`${import.meta.env.BASE_URL}#contact`} className="inline-flex self-start rounded-lg border border-green-400/40 px-4 py-2 text-green-300 hover:bg-green-400/10">Contact</a></footer>
  </section>
}
