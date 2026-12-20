import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import multer from 'multer'
import crypto from 'node:crypto'
import path from 'node:path'
import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3'

dotenv.config()
const app = express(), PORT = process.env.PORT || 5000
const slots = ['brand_logo','hero_character','approach_observe','approach_identify','approach_analyze','approach_plan','approach_organise','approach_execute','approach_align','approach_systems','approach_growth','approach_results','approach_partner']
const types = {'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/svg+xml':'.svg'}
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,https://xecuto-web.onrender.com,https://xecuto.com,https://www.xecuto.com,https://admin.xecuto.com').split(',').map(x => x.trim())
const bucket = process.env.R2_BUCKET_NAME || ''
const publicBase = (process.env.R2_PUBLIC_BASE_URL || '').replace(/\\/$/, '')
const s3 = process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY
  ? new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } })
  : null
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin(o, cb) { if (!o || origins.includes(o)) return cb(null, true); cb(new Error('Origin not allowed')) } }))
app.use(express.json({ limit: '20kb' }))
function auth(req, res, next) {
  const expected = process.env.XECUTO_ADMIN_PASSWORD || '', got = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '')
  const a = Buffer.from(got), b = Buffer.from(expected)
  if (!expected || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Admin password is invalid or not configured.' })
  next()
}
function ready(res) {
  if (!s3 || !bucket || !publicBase) { res.status(503).json({ error: 'Image storage is not configured. Configure the Cloudflare R2 environment variables.' }); return false }
  return true
}
async function getAssets() {
  const result = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: 'xecuto/' }))
  const out = {}
  for (const item of result.Contents || []) {
    const file = item.Key.split('/').pop()
    const ext = path.extname(file)
    const slot = path.basename(file, ext)
    if (slots.includes(slot)) out[slot] = { url: `${publicBase}/${item.Key}`, updatedAt: item.LastModified?.getTime() || 0 }
  }
  return out
}
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_r, f, cb) => cb(null, !!types[f.mimetype]) })
app.get('/api/health', (_r, res) => res.json({ status: 'ok', service: 'XECUTO API', imageStorage: s3 && bucket && publicBase ? 'r2-configured' : 'r2-needs-configuration' }))
app.post('/api/admin/login', (req, res) => {
  const a = Buffer.from(String(req.body?.password || '')), b = Buffer.from(process.env.XECUTO_ADMIN_PASSWORD || '')
  if (!b.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Incorrect password or admin access is not configured.' })
  res.json({ token: b.toString() })
})
app.get('/api/admin/assets', auth, async (_r, res) => {
  if (!ready(res)) return
  try { res.json({ assets: await getAssets() }) } catch (e) { console.error('R2 list failed:', e); res.status(502).json({ error: 'Could not read image library from R2.' }) }
})
app.get('/api/assets', async (_r, res) => {
  if (!ready(res)) return
  try { res.json({ assets: await getAssets() }) } catch (e) { console.error('R2 list failed:', e); res.status(502).json({ error: 'Could not read website images from R2.' }) }
})
app.post('/api/admin/upload', auth, (req, res) => {
  if (!ready(res)) return
  upload.single('image')(req, res, async err => {
    if (err) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Image exceeds 10 MB.' : 'Use JPG, PNG, WebP or SVG.' })
    const slot = req.body?.slot
    if (!slots.includes(slot)) return res.status(400).json({ error: 'Unknown image slot.' })
    if (!req.file) return res.status(400).json({ error: 'Choose an image first.' })
    const ext = types[req.file.mimetype], key = `xecuto/${slot}${ext}`
    try {
      const old = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: `xecuto/${slot}.` }))
      for (const item of old.Contents || []) if (item.Key !== key) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: item.Key }))
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: req.file.buffer, ContentType: req.file.mimetype, CacheControl: 'public, max-age=300' }))
      res.json({ success: true, asset: { url: `${publicBase}/${key}`, updatedAt: Date.now() } })
    } catch (e) { console.error('R2 upload failed:', e); res.status(502).json({ error: 'Image upload to permanent storage failed.' }) }
  })
})
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {}
  if (!name?.trim() || !email?.trim() || !message?.trim()) return res.status(400).json({ error: 'Name, email and message are required.' })
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return res.status(400).json({ error: 'Please provide a valid email address.' })
  console.log('XECUTO contact enquiry:', { name: name.trim(), email: email.trim(), message: message.trim(), receivedAt: new Date().toISOString() })
  res.status(201).json({ success: true, message: 'Enquiry received.' })
})
app.listen(PORT, '0.0.0.0', () => console.log('XECUTO API listening on ' + PORT))
