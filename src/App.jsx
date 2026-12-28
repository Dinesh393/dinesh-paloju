import { useEffect, useRef, useState } from 'react'
import c from './data/content.json'

const { meta, hero, about, skillGroups, projects, contact } = c
const ok = (u) => u && !u.includes('[EDIT')
const NAV = ['about', 'projects', 'skills', 'contact']

function Reveal({ className = '', children, ...p }) {
  const ref = useRef()
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect() } }, { threshold: 0.1 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`rv ${className}`} {...p}>{children}</div>
}

const API = {
  'GET /about': { name: meta.name, role: meta.role, location: meta.location, openToWork: true },
  'GET /skills': Object.fromEntries(skillGroups.map((g) => [g.group, g.items.map((s) => s.name)])),
  'GET /projects': projects.map((p) => ({ title: p.title, tools: p.tools })),
  'POST /hire': { status: '201 Created', message: 'Great choice. Send me the details.', email: meta.email },
}

function AskApi() {
  const [req, setReq] = useState('GET /about')
  const [n, setN] = useState(0)
  const body = JSON.stringify(API[req], null, 2)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(body.length)
    setN(0)
    const t = setInterval(() => setN((v) => { if (v >= body.length) clearInterval(t); return v + 6 }), 16)
    return () => clearInterval(t)
  }, [body])
  return (
    <>
      <p>Pick a request. This demo runs in your browser.</p>
      <div className="calls">{Object.keys(API).map((k) => <button key={k} aria-pressed={k === req} onClick={() => setReq(k)}>{k}</button>)}</div>
      <pre>{body.slice(0, n)}</pre>
      {req === 'POST /hire' && <a className="btn lime" href={`mailto:${meta.email}?subject=Job opportunity`}>Email me</a>}
    </>
  )
}

const CODE = `public class Dinesh {
    String role = "Java backend developer";
    String city = "Hyderabad";
    String[] stack = {"Java", "Spring Boot",
                      "JDBC", "MySQL"};
    boolean openToWork = true;

    public static void main(String[] args) {
        new Dinesh().introduce();
    }
}`
const OUTPUT = ['$ javac Dinesh.java && java Dinesh', 'Hi, I am Paloju Dinesh.', 'Latest build: TrackFlow (7 modules).', 'Open to work: true. Let us talk!']
const TOKENS = /("[^"]*"?|\b(?:public|class|static|void|new|boolean|true|String)\b)/g
const paint = (code) => code.split(TOKENS).map((t, i) => (i % 2 ? <span key={i} className={t[0] === '"' ? 'str' : 'kw'}>{t}</span> : t))

function JavaFile() {
  const [n, setN] = useState(0)
  const [lines, setLines] = useState(0)
  const [run, setRun] = useState(0)
  const done = n >= CODE.length
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(CODE.length)
    const t = setInterval(() => setN((v) => { if (v >= CODE.length) clearInterval(t); return v + 2 }), 22)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { if (done && !run) setRun(1) }, [done, run])
  useEffect(() => {
    if (!run) return
    setLines(0)
    const t = setInterval(() => setLines((v) => { if (v >= OUTPUT.length - 1) clearInterval(t); return v + 1 }), 550)
    return () => clearInterval(t)
  }, [run])
  return (
    <>
      <pre className="code" onClick={() => setN(CODE.length)}>{paint(CODE.slice(0, n))}{!done && <b className="caret" />}</pre>
      <div className="console" aria-live="polite">{OUTPUT.slice(0, lines).map((l) => <p key={l}>{l}</p>)}</div>
      <div className="actions">
        <button className="btn lime small" onClick={() => (done ? setRun((r) => r + 1) : setN(CODE.length))}>{done ? 'Run again' : 'Skip and run'}</button>
        <a className="btn small" href={`mailto:${meta.email}?subject=Job opportunity`}>dinesh.hire()</a>
      </div>
    </>
  )
}

function Card() {
  const [tab, setTab] = useState('Dinesh.java')
  return (
    <aside className="spot">
      <div className="tabs">{['Dinesh.java', 'Ask my API'].map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Dinesh.java' ? <JavaFile /> : <AskApi />}
    </aside>
  )
}

export default function App() {
  const [active, setActive] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('section[id]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  const copy = () => navigator.clipboard?.writeText(meta.email).then(() => setCopied(true)).catch(() => {})
  const skills = skillGroups.flatMap((g) => g.items.map((s) => s.name))

  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">Paloju Dinesh</a>
        <nav>{NAV.map((id) => <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>{id[0].toUpperCase() + id.slice(1)}</a>)}</nav>
        <a className="btn small" href={meta.resume} download>Resume</a>
        <i className="progress" />
      </header>

      <main id="top">
        <section id="hero" className="hero">
          <div className="wrap hero-grid">
            <div>
              <p className="open"><i />Open to entry-level roles · {meta.location}</p>
              <h1>{['Paloju', 'Dinesh'].map((w, i) => <span key={w}><span style={{ animationDelay: `${i * 0.15}s` }}>{w}</span></span>)}</h1>
              <p className="role">Java backend developer</p>
              <p className="lead">{hero.line}</p>
              <div className="row">
                <a className="btn lime" href="#projects">See my projects</a>
                <a className="btn" href={`mailto:${meta.email}`}>Email me</a>
              </div>
            </div>
            <Card />
          </div>
        </section>

        <div className="marquee" aria-hidden="true"><div>{[...skills, ...skills].map((s, i) => <span key={i}>{s}</span>)}</div></div>

        <dl className="wrap stats">{hero.stats.map((s) => <Reveal key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></Reveal>)}</dl>

        <section id="about" className="wrap">
          <h2>About me</h2>
          <p className="big">{about.lead}</p>
          <p className="more">{about.more}</p>
          <ul className="timeline">{about.rows.map((r) => (
            <li key={r.entity + r.detail}><Reveal><time>{r.period}</time><div><h3>{r.entity}</h3><p>{r.detail}</p></div></Reveal></li>
          ))}</ul>
          <Reveal className="ai"><h3>{about.ai.title}</h3><p>{about.ai.text}</p></Reveal>
        </section>

        <section id="projects" className="wrap">
          <h2>Projects</h2>
          {projects.map((p, i) => (
            <Reveal key={p.id} className={`project ${i === 0 ? 'featured' : ''}`}>
              <p className="type">{p.type}</p>
              <h3>{p.title}</h3>
              <p><b>Problem.</b> {p.problem}</p>
              <p><b>What I built.</b> {p.approach}</p>
              <ol className="flow">{p.flow.map((f, j) => <li key={f} style={{ '--i': j }}>{f}</li>)}</ol>
              {p.tools.length > 0 && <ul className="chips">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>}
              <div className="row">
                {ok(p.live) && <a className="btn lime" href={p.live} target="_blank" rel="noreferrer">Open {p.title}</a>}
                {ok(p.github) && <a className="btn" href={p.github} target="_blank" rel="noreferrer">View code</a>}
              </div>
            </Reveal>
          ))}
          <p><a className="link" href={meta.github} target="_blank" rel="noreferrer">More of my code on GitHub</a></p>
        </section>

        <section id="skills" className="wrap">
          <h2>Skills</h2>
          <div className="groups">{skillGroups.map((g) => (
            <Reveal key={g.group} className="group"><h3>{g.group}</h3><ul className="chips">{g.items.map((s) => <li key={s.name}>{s.name}</li>)}</ul></Reveal>
          ))}</div>
        </section>

        <section id="contact" className="contact">
          <Reveal className="wrap">
            <h2>Hiring a Java developer? Let’s talk.</h2>
            <p>{contact.line}</p>
            <div className="row">
              <a className="btn lime" href={`mailto:${meta.email}?subject=Job opportunity`}>Email me</a>
              <button className="btn" onClick={copy}>{copied ? 'Email copied' : 'Copy email'}</button>
              <a className="btn" href={meta.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="btn" href={meta.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="btn" href={meta.resume} download>Download resume</a>
            </div>
            <p>{meta.email}</p>
          </Reveal>
        </section>
      </main>
    </>
  )
}
