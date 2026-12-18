import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'

dotenv.config()
const app = express()
const PORT = process.env.PORT || 5000

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Origin not allowed by CORS'))
  }
}))
app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'XECUTO API' })
})

app.get('/api/episodes', (_req, res) => {
  res.json([
    { id: '01', title: 'The Stock That Never Matches', status: 'coming-soon' },
    { id: '02', title: 'The Sales Team That Never Reports', status: 'in-development' },
    { id: '03', title: 'Running a Business on WhatsApp', status: 'in-development' }
  ])
})

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {}
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Name, email and message are required.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' })
  }
  // Replace this log with a durable email/CRM/database integration before launch.
  console.log('XECUTO contact enquiry:', {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString()
  })
  return res.status(201).json({ success: true, message: 'Enquiry received.' })
})

app.listen(PORT, '0.0.0.0', () => console.log(`XECUTO API listening on port ${PORT}`))
