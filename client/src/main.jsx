import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Play, Menu, X, ChevronRight, Send, CheckCircle2 } from 'lucide-react'
import './styles.css'
import Admin from './admin.jsx'

const episodes = [
  { no: '01', title: 'The Stock That Never Matches', category: 'INVENTORY & OPERATIONS', description: 'When the system says one thing and the warehouse says another, where do you begin?', tag: 'COMING SOON' },
  { no: '02', title: 'The Sales Team That Never Reports', category: 'SALES & PEOPLE', description: 'A sales team is busy every day. But can the business see what is actually happening?', tag: 'IN DEVELOPMENT' },
  { no: '03', title: 'Running a Business on WhatsApp', category: 'PROCESS & CONTROL', description: 'Messages everywhere. Decisions nowhere. Time to bring the work into order.', tag: 'IN DEVELOPMENT' }
]

function CharacterMark() {
  return <div className="character-mark" aria-label="XECUTO character logo">
    <div className="mark-head"><span>XECUTO</span><i /></div>
    <div className="mark-body"><span className="mark-tie" /><span className="mark-arms" /></div>
    <div className="mark-cape" />
  </div>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('')

  const closeMenu = () => setMenuOpen(false)
  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const isFrappeBuild = import.meta.env.MODE === 'frappe'
      const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
      const endpoint = isFrappeBuild
        ? '/api/method/xecuto_website.api.submit_contact'
        : `${apiBase}/api/contact`
      const headers = { 'Content-Type': 'application/json' }
      if (isFrappeBuild) headers['X-Frappe-CSRF-Token'] = window.csrf_token || ''
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(form)
      })
      const result = await response.json()
      const accepted = isFrappeBuild ? result.message?.success === true : result.success === true
      if (!response.ok || result.exc || !accepted) throw new Error(result.error || result.message || 'Request failed')
      setStatus('success')
      setForm({ name: '', email: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return <div className="site-shell">
    <div className="top-glow" />
    <header className="header">
      <a className="wordmark" href="#home" onClick={closeMenu} aria-label="XECUTO home">
        <span className="wordmark-main">XECUTO<span className="wordmark-dot">.</span></span>
        <span className="wordmark-sub">THE BUSINESS EXECUTOR</span>
      </a>
      <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
        <a href="#approach" onClick={closeMenu}>THE APPROACH</a>
        <a href="#episodes" onClick={closeMenu}>EPISODES</a>
        <a href="#about" onClick={closeMenu}>ABOUT XECUTO</a>
        <a className="nav-cta" href="#contact" onClick={closeMenu}>GET IN TOUCH <ArrowUpRight size={15}/></a>
      </nav>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> A NEW KIND OF BUSINESS HERO</div>
          <h1>PROBLEMS<br/>DON'T FIX<br/><span>THEMSELVES.</span></h1>
          <p className="hero-lead">Meet XECUTO. The Business Executor.</p>
          <p className="hero-text">The one who steps into the mess, brings people and processes together, and turns business problems into practical action.</p>
          <div className="hero-actions">
            <a className="button button-gold" href="#episodes">EXPLORE THE SERIES <ArrowUpRight size={17}/></a>
            <a className="text-link" href="#approach"><span className="play-ring"><Play size={12} fill="currentColor"/></span> DISCOVER THE APPROACH</a>
          </div>
          <div className="hero-signature"><span className="signature-rule"/> <strong>I WILL DO IT.</strong></div>
        </div>
        <div className="hero-art">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="art-frame">
            <div className="character-stage"><CharacterMark/><div className="stage-caption">THE BUSINESS EXECUTOR</div></div>
          </div>
          <div className="art-caption"><span>01 / THE CHARACTER</span><span>BUILT FOR ACTION</span></div>
        </div>
        <div className="hero-bottom"><span>BUSINESS STORIES. PRACTICAL EXECUTION.</span><span>SCROLL TO EXPLORE <ChevronRight size={14}/></span></div>
      </section>

      <section className="ticker" aria-label="XECUTO principles"><div>OBSERVE <b>✦</b> UNDERSTAND <b>✦</b> ORGANISE <b>✦</b> EXECUTE <b>✦</b> MAKE IT WORK <b>✦</b> OBSERVE <b>✦</b> UNDERSTAND <b>✦</b> ORGANISE <b>✦</b> EXECUTE <b>✦</b></div></section>

      <section className="section approach" id="approach">
        <div className="section-kicker">01 — THE APPROACH</div>
        <div className="section-heading-row">
          <h2>LESS TALK.<br/><span>MORE GETTING IT DONE.</span></h2>
          <p>Business challenges rarely exist in isolation. People, processes, information and systems all have to work together. That's where XECUTO steps in.</p>
        </div>
        <div className="steps">
          {[
            ['01', 'OBSERVE', 'Get close to the work. See what is really happening, not just what the reports say.'],
            ['02', 'UNDERSTAND', 'Find the root of the problem across people, process and information.'],
            ['03', 'ORGANISE', 'Bring clarity to responsibilities, workflows and the tools people use.'],
            ['04', 'EXECUTE', 'Turn the plan into action and make the improved way of working real.']
          ].map(([n, title, body]) => <article className="step" key={n}><span className="step-no">{n}</span><h3>{title}</h3><p>{body}</p><span className="step-arrow"><ArrowUpRight size={18}/></span></article>)}
        </div>
      </section>

      <section className="problem-band">
        <div className="problem-inner">
          <div className="section-kicker">02 — THE REAL WORLD</div>
          <h2>EVERY BUSINESS HAS A<br/><span>STORY BEHIND THE PROBLEM.</span></h2>
          <p>Unclear stock. Missed follow-ups. Confused teams. Work that depends on one person remembering everything. XECUTO steps into these everyday situations and gets to work.</p>
          <a className="button button-outline" href="#episodes">SEE THE BUSINESS STORIES <ArrowUpRight size={16}/></a>
        </div>
        <div className="problem-mark">X</div>
      </section>

      <section className="section episodes" id="episodes">
        <div className="section-kicker">03 — THE XECUTO SERIES</div>
        <div className="section-heading-row">
          <h2>REAL PROBLEMS.<br/><span>PRACTICAL ACTION.</span></h2>
          <p>Short business stories that show the problem, the thinking behind the solution and the work required to make change happen.</p>
        </div>
        <div className="episode-grid">{episodes.map(ep => <article className="episode-card" key={ep.no}>
          <div className="episode-visual"><span className="episode-no">{ep.no}</span><div className="episode-x">X</div><span className="episode-tag">{ep.tag}</span></div>
          <div className="episode-info"><span className="episode-category">{ep.category}</span><h3>{ep.title}</h3><p>{ep.description}</p><span className="episode-more">EPISODE DETAILS <ArrowUpRight size={15}/></span></div>
        </article>)}</div>
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-image"><div className="manifesto-character"><CharacterMark/></div></div>
        <div className="manifesto-copy">
          <div className="section-kicker">04 — THE XECUTO MINDSET</div>
          <h2>DON'T JUST<br/>POINT AT THE<br/><span>PROBLEM.</span></h2>
          <p>Step in. Take responsibility. Bring the right people, processes and tools together. Then see it through.</p>
          <div className="manifesto-line">“I WILL DO IT.”</div>
          <span className="manifesto-caption">XECUTO — THE BUSINESS EXECUTOR</span>
        </div>
      </section>

      <section className="contact section" id="contact">
        <div className="section-kicker">05 — START A CONVERSATION</div>
        <div className="contact-grid">
          <div><h2>HAVE A BUSINESS<br/><span>PROBLEM TO SOLVE?</span></h2><p>Tell us what is getting in the way. Let's start with the real problem.</p><div className="contact-stamp">I WILL DO IT.<span>— XECUTO</span></div></div>
          <form className="contact-form" onSubmit={submit}>
            <label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name"/></label>
            <label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@company.com"/></label>
            <label>What would you like to solve?<textarea required rows="4" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us a little about the challenge..."/></label>
            <button className="button button-gold submit-button" disabled={status==='sending'}>{status==='sending'?'SENDING...':'SEND YOUR MESSAGE'} <Send size={15}/></button>
            {status==='success' && <p className="form-status success"><CheckCircle2 size={16}/> Message received. Thank you.</p>}
            {status==='error' && <p className="form-status error">Could not send right now. Please try again later.</p>}
          </form>
        </div>
      </section>
    </main>

    <footer className="footer">
      <a className="wordmark" href="#home"><span className="wordmark-main">XECUTO<span className="wordmark-dot">.</span></span><span className="wordmark-sub">THE BUSINESS EXECUTOR</span></a>
      <p>Business stories. Practical execution.</p>
      <span className="footer-tag">I WILL DO IT.</span>
      <small>© {new Date().getFullYear()} XECUTO. All rights reserved.</small>
    </footer>
  </div>
}

createRoot(document.getElementById('root')).render(window.location.pathname.startsWith('/admin') ? <Admin /> : <App />)
