import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import dayjs from 'dayjs'
import db, { migrate } from './db.js'

const app = express()
const PORT = process.env.PORT || 5174

// Security
app.use(helmet({ contentSecurityPolicy: false }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Rate limit
const limiter = rateLimit({ windowMs: 60_000, max: 120 })
app.use(limiter)

// Static files (serve vite build if any and uploads)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

// File uploads (resumes)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.join(process.cwd(), 'uploads', 'resumes')
    fs.mkdirSync(dest, { recursive: true })
    cb(null, dest)
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    const ext = path.extname(file.originalname)
    cb(null, `${unique}${ext}`)
  }
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx']
    const ext = path.extname(file.originalname).toLowerCase()
    if (!allowed.includes(ext)) return cb(new Error('Invalid file type'))
    cb(null, true)
  }
})

// Migrate DB
migrate()

// Helper utils
function now() { return dayjs().toISOString() }

// Companies
app.post('/api/companies', (req, res) => {
  const { name, website } = req.body
  if (!name) return res.status(400).json({ error: 'name required' })
  const stmt = db.prepare('INSERT INTO companies (name, website, created_at) VALUES (?, ?, ?)')
  const info = stmt.run(name, website || null, now())
  res.json({ id: info.lastInsertRowid, name, website })
})

// Internships
app.post('/api/internships', (req, res) => {
  const { companyId, title, description, location, isRemote, stipend, deadline } = req.body
  if (!companyId || !title || !description) {
    return res.status(400).json({ error: 'companyId, title, description required' })
  }
  const stmt = db.prepare(`
    INSERT INTO internships (company_id, title, description, location, is_remote, stipend, deadline, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const info = stmt.run(Number(companyId), title, description, location || null, isRemote ? 1 : 0, stipend || null, deadline || null, now())
  res.json({ id: info.lastInsertRowid })
})

app.get('/api/internships', (req, res) => {
  const rows = db.prepare(`
    SELECT i.*, c.name as company_name, c.website as company_website
    FROM internships i
    JOIN companies c ON c.id = i.company_id
    ORDER BY i.created_at DESC
  `).all()
  res.json(rows)
})

// Applications
app.post('/api/applications', upload.single('resume'), (req, res) => {
  const { internshipId, fullName, email, coverLetter } = req.body
  if (!internshipId || !fullName || !email) {
    return res.status(400).json({ error: 'internshipId, fullName, email required' })
  }
  const resumePath = req.file ? `/uploads/resumes/${req.file.filename}` : null
  const stmt = db.prepare(`
    INSERT INTO applications (internship_id, full_name, email, resume_path, cover_letter, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const info = stmt.run(Number(internshipId), fullName, email, resumePath, coverLetter || null, now())
  res.json({ id: info.lastInsertRowid, resumePath })
})

app.get('/api/internships/:id/applications', (req, res) => {
  const id = Number(req.params.id)
  const rows = db.prepare('SELECT * FROM applications WHERE internship_id = ? ORDER BY created_at DESC').all(id)
  res.json(rows)
})

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`)
})
