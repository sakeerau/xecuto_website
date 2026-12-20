import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import multer from 'multer'
import crypto from 'node:crypto'
import path from 'node:path'

dotenv.config()
const app = express(), PORT = process.env.PORT || 5000
const slots = ['brand_logo','hero_character','approach_observe','approach_identify','approach_analyze','approach_plan','approach_organise','approach_execute','approach_align','approach_systems','approach_growth','approach_results','approach_partner']
const types = {'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/svg+xml':'.svg'}
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,https://xecuto-web.onrender.com,https://xecuto.com,https://www.xecuto.com,https://admin.xecuto.com').split(',').map(x => x.trim())
const frappeUrl = (process.env.FRAPPE_URL || '').replace(/\/+$/, '')
const frappeKey = process.env.FRAPPE_API_KEY || ''
const frappeSecret = process.env.FRAPPE_API_SECRET || ''
const frappeReady = !!(frappeUrl && frappeKey && frappeSecret)
const frappeHeaders = { Authorization: `token ${frappeKey}:${frappeSecret}` }

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin(o, cb) { if (!o || origins.includes(o)) return cb(null, true); cb(new Error('Origin not allowed')) } }))
app.use(express.json({ limit: '20kb' }))

function auth(req, res, next) {
  const expected = process.env.XECUTO_ADMIN_PASSWORD || '', got = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const a = Buffer.from(got), b = Buffer.from(expected)
  if (!expected || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Admin password is invalid or not configured.' })
  next()
}
function ready(res) {
  if (!frappeReady) { res.status(503).json({ error: 'Image storage is not configured. Add the Frappe storage settings to the Render API environment.' }); return false }
  return true
}
async function frappeRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...frappeHeaders, ...(options.headers || {}) } })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = body?.exception || body?.message || `Frappe request failed (${response.status}).`
    throw new Error(String(message).slice(0, 400))
  }
  return body
}
async function getAssets() {
  const fields = encodeURIComponent(JSON.stringify(['name','file_name','file_url','modified']))
  const filters = encodeURIComponent(JSON.stringify([['File','file_name','like','xecuto_%']]))
  const url = `${frappeUrl}/api/resource/File?fields=${fields}&filters=${filters}&limit_page_length=1000&order_by=modified desc`
  const result = await frappeRequest(url)
  const out = {}
  for (const item of result.data || []) {
    const match = /^xecuto_(brand_logo|hero_character|approach_observe|approach_identify|approach_analyze|approach_plan|approach_organise|approach_execute|approach_align|approach_systems|approach_growth|approach_results|approach_partner)\.(jpg|png|webp|svg)$/i.exec(item.file_name || '')
    if (!match) continue
    const slot = match[1]
    if (!out[slot]) out[slot] = { url: item.file_url.startsWith('http') ? item.file_url : frappeUrl + item.file_url, updatedAt: item.modified ? new Date(item.modified).getTime() : 0 }
  }
  return out
}
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_r, f, cb) => cb(null, !!types[f.mimetype]) })

app.get('/api/health', (_r, res) => res.json({ status: 'ok', service: 'XECUTO API', imageStorage: frappeReady ? 'frappe-configured' : 'frappe-needs-configuration' }))
app.post('/api/admin/login', (req, res) => {
  const a = Buffer.from(String(req.body?.password || '')), b = Buffer.from(process.env.XECUTO_ADMIN_PASSWORD || '')
  if (!b.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Incorrect password or admin access is not configured.' })
  res.json({ token: b.toString() })
})
app.get('/api/admin/assets', auth, async (_r, res) => {
  if (!ready(res)) return
  try { res.json({ assets: await getAssets() }) } catch (e) { console.error('Frappe file list failed:', e); res.status(502).json({ error: 'Could not read the XECUTO image library from Frappe.' }) }
})
app.get('/api/assets', async (_r, res) => {
  if (!ready(res)) return
  try { res.json({ assets: await getAssets() }) } catch (e) { console.error('Frappe file list failed:', e); res.status(502).json({ error: 'Could not read website images from Frappe.' }) }
})
app.post('/api/admin/upload', auth, (req, res) => {
  if (!ready(res)) return
  upload.single('image')(req, res, async err => {
    if (err) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Image exceeds 10 MB.' : 'Use JPG, PNG, WebP or SVG.' })
    const slot = req.body?.slot
    if (!slots.includes(slot)) return res.status(400).json({ error: 'Unknown image slot.' })
    if (!req.file) return res.status(400).json({ error: 'Choose an image first.' })
    const ext = types[req.file.mimetype]
    const form = new FormData()
    form.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), `xecuto_${slot}${ext}`)
    form.append('is_private', '0')
    form.append('folder', 'Home')
    try {
      const result = await frappeRequest(`${frappeUrl}/api/method/upload_file`, { method: 'POST', body: form })
      const fileUrl = result?.message?.file_url
      if (!fileUrl) throw new Error('Frappe did not return a file URL.')
      const asset = { url: fileUrl.startsWith('http') ? fileUrl : frappeUrl + fileUrl, updatedAt: Date.now() }
      res.json({ success: true, asset })
    } catch (e) { console.error('Frappe upload failed:', e); res.status(502).json({ error: 'Image upload to Frappe failed. Check the Frappe API credentials and File permissions.' }) }
  })
})
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {}
  if (!name?.trim() || !email?.trim() || !message?.trim()) return res.status(400).json({ error: 'Name, email and message are required.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please provide a valid email address.' })
  console.log('XECUTO contact enquiry:', { name: name.trim(), email: email.trim(), message: message.trim(), receivedAt: new Date().toISOString() })
  res.status(201).json({ success: true, message: 'Enquiry received.' })
})
app.listen(PORT, '0.0.0.0', () => console.log('XECUTO API listening on ' + PORT))
