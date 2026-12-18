import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, UploadCloud, Image as ImageIcon, LogOut, CheckCircle2, AlertCircle, LoaderCircle } from 'lucide-react'
import './admin.css'

const API = (import.meta.env.VITE_API_URL || 'https://xecuto-api.onrender.com').replace(/\/$/, '')
const slots = [
  { id: 'brand_logo', title: 'Brand logo', hint: 'Main XECUTO logo / head mark' },
  { id: 'hero_character', title: 'Hero character', hint: 'Main website character artwork' },
  { id: 'approach_observe', title: '01 · Observe', hint: 'Ready to solve / observe the challenge' },
  { id: 'approach_identify', title: '02 · Identify', hint: 'Identify the real problem' },
  { id: 'approach_analyze', title: '03 · Analyse', hint: 'Analyse the root cause' },
  { id: 'approach_plan', title: '04 · Plan', hint: 'Create a practical plan' },
  { id: 'approach_organise', title: '05 · Organise', hint: 'Bring order and simplicity' },
  { id: 'approach_execute', title: '06 · Execute', hint: 'Execute and implement' },
  { id: 'approach_align', title: '07 · Align', hint: 'Align people and processes' },
  { id: 'approach_systems', title: '08 · Systems', hint: 'Set up the right systems' },
  { id: 'approach_growth', title: '09 · Growth', hint: 'Drive performance and growth' },
  { id: 'approach_results', title: '10 · Results', hint: 'Deliver measurable results' },
  { id: 'approach_partner', title: '11 · Partnership', hint: 'Be a long-term business partner' }
]

function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('xecuto_admin_token') || '')
  const [password, setPassword] = useState('')
  const [assets, setAssets] = useState({})
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState({ type: '', text: '' })

  const load = async (auth = token) => {
    const r = await fetch(API + '/api/admin/assets', { headers: { Authorization: 'Bearer ' + auth } })
    if (!r.ok) throw new Error(r.status === 401 ? 'Your session is not authorised.' : 'Could not load image library.')
    const data = await r.json()
    setAssets(data.assets || {})
  }
  useEffect(() => { if (token) load().catch(e => { setNotice({ type: 'error', text: e.message }); if (e.message.includes('authorised')) logout() }) }, [])

  function logout() {
    sessionStorage.removeItem('xecuto_admin_token')
    setToken('')
    setAssets({})
  }

  async function login(e) {
    e.preventDefault()
    setBusy('login')
    setNotice({ type: '', text: '' })
    try {
      const r = await fetch(API + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
      const data = await r.json()
      if (!r.ok || !data.token) throw new Error(data.error || 'Login failed.')
      sessionStorage.setItem('xecuto_admin_token', data.token)
      setToken(data.token)
      setPassword('')
      await load(data.token)
      setNotice({ type: 'success', text: 'Welcome. Your XECUTO image library is ready.' })
    } catch (e) { setNotice({ type: 'error', text: e.message }) }
    finally { setBusy('') }
  }

  async function upload(slot, file) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setNotice({ type: 'error', text: 'Please select an image file.' }); return }
    if (file.size > 10 * 1024 * 1024) { setNotice({ type: 'error', text: 'Image must be smaller than 10 MB.' }); return }
    setBusy(slot)
    setNotice({ type: '', text: '' })
    const body = new FormData()
    body.append('slot', slot)
    body.append('image', file)
    try {
      const r = await fetch(API + '/api/admin/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Upload failed.')
      setAssets(old => ({ ...old, [slot]: data.asset }))
      setNotice({ type: 'success', text: 'Image saved: ' + file.name })
    } catch (e) { setNotice({ type: 'error', text: e.message }) }
    finally { setBusy('') }
  }

  return <div className="admin-shell">
    <header className="admin-top"><a href="/" className="admin-brand"><span>X</span> XECUTO <small>ASSET CONTROL</small></a><a href="/" className="back-site"><ArrowLeft size={16}/> View website</a></header>
    {!token ? <main className="login-wrap"><div className="admin-eyebrow">PRIVATE CONTENT MANAGEMENT</div><h1>YOUR BRAND.<br/><em>YOUR CONTROL.</em></h1><p>Sign in to manage the official XECUTO character artwork, logo and philosophy images.</p><form onSubmit={login}><label>Admin password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required placeholder="Enter admin password"/></label><button disabled={busy==='login'}>{busy==='login' ? 'SIGNING IN…' : 'OPEN IMAGE LIBRARY'} <UploadCloud size={17}/></button></form>{notice.text && <div className={'notice '+notice.type}>{notice.text}</div>}<small className="login-foot">ACCESS IS RESTRICTED TO AUTHORISED XECUTO ADMINISTRATORS.</small></main> :
    <main className="admin-content"><div className="admin-heading"><div><div className="admin-eyebrow">XECUTO WEBSITE · CONTENT STUDIO</div><h1>IMAGE LIBRARY</h1><p>Upload the approved character images. Replace an image at any time; the website will use the latest version.</p></div><button className="logout" onClick={logout}><LogOut size={15}/> Sign out</button></div>
      {notice.text && <div className={'notice '+notice.type}>{notice.type==='success' ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>} {notice.text}</div>}
      <div className="asset-grid">{slots.map((slot, i) => <article className="asset-card" key={slot.id}><div className="asset-preview">{assets[slot.id]?.url ? <img src={API + assets[slot.id].url + '?v=' + (assets[slot.id].updatedAt || '')} alt={slot.title}/> : <div className="empty-preview"><ImageIcon size={28}/><span>IMAGE NOT UPLOADED</span></div>}{i < 2 && <b className="featured-tag">KEY ASSET</b>}</div><div className="asset-meta"><div><span className="asset-index">{String(i+1).padStart(2,'0')}</span><h2>{slot.title}</h2><p>{slot.hint}</p></div><label className="upload-button">{busy===slot.id ? <LoaderCircle className="spin" size={16}/> : <UploadCloud size={16}/>} {assets[slot.id] ? 'REPLACE' : 'UPLOAD'}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>upload(slot.id,e.target.files?.[0])} disabled={!!busy} /></label></div></article>)}</div>
      <div className="admin-note"><strong>Artwork guidance</strong><p>Use the exact approved faceless XECUTO character: pearl-white oval head with XECUTO mark, navy suit, metallic-gold trim and gold-lined navy cape. Use PNG or WebP for best results. Maximum 10 MB per image.</p></div>
    </main>}
    <footer className="admin-footer">XECUTO · THE BUSINESS EXECUTOR <span>I WILL DO IT.</span></footer>
  </div>
}
createRoot(document.getElementById('root')).render(<Admin />)
