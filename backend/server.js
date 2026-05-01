import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import streamifier from 'streamifier'
import { v2 as cloudinary } from 'cloudinary'
import mysql from 'mysql2/promise'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

dotenv.config()

const app = express()
const port = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_negara_jangan_bocor'

// Middleware untuk memverifikasi token
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Sesi telah berakhir atau token tidak valid.' });
    req.user = user;
    next();
  });
};

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dataFilePath = path.join(__dirname, 'data.json')

// ── Cloudinary config ──────────────────────────────
if (!process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_URL) {
  cloudinary.config(process.env.CLOUDINARY_URL)
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  })
}

// ── DB Config ──────────────────────────────────────
const dbConfig = {
  host:     process.env.MYSQL_HOST     || 'localhost',
  user:     process.env.MYSQL_USER     || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'web_mibnat',
  port:     process.env.MYSQL_PORT ? Number(process.env.MYSQL_PORT) : 3306
}

let pool          = null
let useJsonFallback = false
let jsonData      = null

const organizationMeta = {
  name:        'Divisi Minat Bakat',
  description: 'Organisasi untuk menghubungkan klub, kegiatan, dan anggota.',
  address:     'Jl. Contoh No. 123, Kota Contoh',
  contact:     'info@mibnat.example'
}

// ── JSON Fallback helpers ──────────────────────────
async function loadJsonData() {
  if (jsonData) return jsonData
  const raw = await fs.readFile(dataFilePath, 'utf8')
  jsonData  = JSON.parse(raw)
  return jsonData
}
async function saveJsonData() {
  if (!jsonData) return
  await fs.writeFile(dataFilePath, JSON.stringify(jsonData, null, 2), 'utf8')
}
function getNextId(collection) {
  return collection.length ? Math.max(...collection.map(i => i.id)) + 1 : 1
}

// ── FIX #3: helper guard — pakai fallback jika pool null ──
function dbReady() {
  return pool !== null && !useJsonFallback
}

// Database fallback logic removed per user request

// ── Database init ──────────────────────────────────
async function initDatabase() {
  // FIX #4: adminConnection selalu ditutup meski error
  let adminConnection = null
  try {
    const { database, ...adminConfig } = dbConfig
    adminConnection = await mysql.createConnection({ ...adminConfig, multipleStatements: true })
    await adminConnection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``)
  } catch (err) {
    console.error('Gagal membuat database:', err.message)
    await loadJsonData()
    useJsonFallback = true
    console.warn('⚠ Menggunakan fallback JSON')
    return
  } finally {
    // FIX #4: ditutup di finally — dijamin selalu jalan
    if (adminConnection) await adminConnection.end()
  }

  try {
    // FIX #1: connectionLimit = 4 (aman di bawah batas hosting 5)
    pool = mysql.createPool({
      ...dbConfig,
      connectionLimit:        1,
      waitForConnections:     true,
      queueLimit:             0,
      enableKeepAlive:        true,
      keepAliveInitialDelay:  0,
      connectTimeout:         10000,
    })

    await pool.query(`
      CREATE TABLE IF NOT EXISTS achievements (
        id          INT PRIMARY KEY AUTO_INCREMENT,
        title       VARCHAR(255) NOT NULL,
        event       VARCHAR(255) NOT NULL,
        category    VARCHAR(100) NOT NULL,
        year        VARCHAR(20),
        level       VARCHAR(100),
        description TEXT,
        winner_name VARCHAR(255),
        photo       LONGTEXT
      )
    `)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS organization_team_members (
        id          INT PRIMARY KEY AUTO_INCREMENT,
        name        VARCHAR(255) NOT NULL,
        role        VARCHAR(255) NOT NULL,
        image       TEXT,
        description TEXT,
        instagram   TEXT,
        twitter     TEXT,
        website     TEXT,
        email       VARCHAR(255)
      )
    `)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id          INT PRIMARY KEY AUTO_INCREMENT,
        title       VARCHAR(255) NOT NULL,
        category    VARCHAR(100) NOT NULL,
        date        VARCHAR(100) NOT NULL,
        time        VARCHAR(50),
        location    VARCHAR(255),
        status      VARCHAR(50) NOT NULL DEFAULT 'Terjadwal',
        description TEXT,
        photos      LONGTEXT
      )
    `)
    console.log('✅ Database siap')
  } catch (err) {
    console.error('Gagal init pool MySQL:', err.message)
    pool = null
    // Fallback dihapus sesuai permintaan user
  }
}

// FIX #2: inisialisasi selesai dulu, BARU server listen
await loadJsonData()
await initDatabase()

// ── Graceful shutdown (FIX #6) ─────────────────────
async function shutdown() {
  console.log('\nMenutup server...')
  if (pool) {
    try {
      await pool.end()
      console.log('Pool koneksi ditutup.')
    } catch (err) {
      console.error('Gagal menutup pool MySQL:', err.message)
    }
  }
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
process.once('SIGUSR2', shutdown)
process.on('uncaughtException', async (error) => {
  console.error('Uncaught Exception:', error)
  await shutdown()
})
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason)
})

// ── Middleware ─────────────────────────────────────
const upload = multer()
app.use(cors())
app.use(express.json())

// Proteksi global untuk semua rute non-GET kecuali login
app.use((req, res, next) => {
  if (req.method === 'GET' || req.path === '/api/admin/login') {
    return next();
  }
  return authenticateToken(req, res, next);
});

// ── Routes ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'Web Mibnat backend is running.',
    mode:    useJsonFallback ? 'json-fallback' : 'mysql'
  })
})

// ACHIEVEMENTS (Penghargaan)
app.get('/api/achievements', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM achievements ORDER BY id DESC')
    res.json(rows)
  } catch (error) {
    console.error('Error loading achievements:', error.message)
    res.status(500).json({ message: 'Gagal memuat penghargaan.' })
  }
})

app.post('/api/achievements', async (req, res) => {
  try {
    const { title, event, category, year, level, description, winner_name, photo } = req.body
    const [result] = await pool.execute(
      'INSERT INTO achievements (title, event, category, year, level, description, winner_name, photo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title || 'Penghargaan Baru', event || '', category || 'Umum',
       year || String(new Date().getFullYear()), level || 'Kampus', description || '', winner_name || '', photo || null]
    )
    const [rows] = await pool.query('SELECT * FROM achievements WHERE id = ?', [result.insertId])
    res.status(201).json(rows[0])
  } catch (error) {
    console.error('Error creating achievement:', error.message)
    res.status(500).json({ message: 'Gagal menyimpan penghargaan.' })
  }
})

app.put('/api/achievements/:id', async (req, res) => {
  try {
    const itemId = Number(req.params.id)
    const { title, event, category, year, level, description, winner_name, photo } = req.body
    const [result] = await pool.execute(
      `UPDATE achievements SET
         title       = COALESCE(?, title),
         event       = COALESCE(?, event),
         category    = COALESCE(?, category),
         year        = COALESCE(?, year),
         level       = COALESCE(?, level),
         description = COALESCE(?, description),
         winner_name = COALESCE(?, winner_name),
         photo       = COALESCE(?, photo)
       WHERE id = ?`,
      [title, event, category, year, level, description, winner_name, photo, itemId]
    )
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Penghargaan tidak ditemukan' })
    const [rows] = await pool.query('SELECT * FROM achievements WHERE id = ?', [itemId])
    res.json(rows[0])
  } catch (error) {
    console.error('Error updating achievement:', error.message)
    res.status(500).json({ message: 'Gagal mengubah penghargaan.' })
  }
})

app.delete('/api/achievements/:id', async (req, res) => {
  try {
    const itemId = Number(req.params.id)
    const [result] = await pool.execute('DELETE FROM achievements WHERE id = ?', [itemId])
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Penghargaan tidak ditemukan' })
    res.status(204).end()
  } catch (error) {
    console.error('Error deleting achievement:', error.message)
    res.status(500).json({ message: 'Gagal menghapus penghargaan.' })
  }
})


// EVENTS
app.get('/api/events', async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events ORDER BY id DESC')
    const mappedEvents = events.map(e => ({ ...e, photos: e.photos ? JSON.parse(e.photos) : [] }))
    res.json(mappedEvents)
  } catch (error) {
    console.error('Error loading events:', error.message)
    res.status(500).json({ message: 'Gagal memuat event.' })
  }
})

app.post('/api/events', async (req, res) => {
  try {
    const { title, category, date, time, location, status, description, photos } = req.body
    const [result] = await pool.execute(
      'INSERT INTO events (title, category, date, time, location, status, description, photos) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title || 'Event Baru', category || 'Workshop', date || '', time || '', location || '', status || 'Terjadwal', description || '', JSON.stringify(photos || [])]
    )
    const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [result.insertId])
    res.status(201).json({ ...rows[0], photos: rows[0].photos ? JSON.parse(rows[0].photos) : [] })
  } catch (error) {
    console.error('Error creating event:', error.message)
    res.status(500).json({ message: 'Gagal menyimpan event.' })
  }
})

app.put('/api/events/:id', async (req, res) => {
  try {
    const eventId = Number(req.params.id)
    const { title, category, date, time, location, status, description, photos } = req.body
    const [result] = await pool.execute(
      `UPDATE events SET
         title       = COALESCE(?, title),
         category    = COALESCE(?, category),
         date        = COALESCE(?, date),
         time        = COALESCE(?, time),
         location    = COALESCE(?, location),
         status      = COALESCE(?, status),
         description = COALESCE(?, description),
         photos      = COALESCE(?, photos)
       WHERE id = ?`,
      [title ?? null, category ?? null, date ?? null, time ?? null, location ?? null, status ?? null, description ?? null, photos ? JSON.stringify(photos) : null, eventId]
    )
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Event tidak ditemukan' })
    const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [eventId])
    res.json({ ...rows[0], photos: rows[0].photos ? JSON.parse(rows[0].photos) : [] })
  } catch (error) {
    console.error('Error updating event:', error.message)
    res.status(500).json({ message: 'Gagal mengubah event: ' + error.message })
  }
})

app.delete('/api/events/:id', async (req, res) => {
  try {
    const eventId = Number(req.params.id)
    const [result] = await pool.execute('DELETE FROM events WHERE id = ?', [eventId])
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Event tidak ditemukan' })
    res.status(204).end()
  } catch (error) {
    console.error('Error deleting event:', error.message)
    res.status(500).json({ message: 'Gagal menghapus event.' })
  }
})

// UPLOAD
app.post('/api/uploads', upload.single('file'), async (req, res) => {
  if (!req.file)
    return res.status(400).json({ message: 'File upload dibutuhkan.' })
  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'web-mibnat' },
        (err, result) => err ? reject(err) : resolve(result)
      )
      streamifier.createReadStream(req.file.buffer).pipe(stream)
    })
    res.status(201).json({ url: result.secure_url })
  } catch (error) {
    console.error('Cloudinary upload error:', error.message)
    res.status(500).json({ message: 'Gagal mengunggah file ke Cloudinary.' })
  }
})

// ORGANIZATION
app.get('/api/organization', async (req, res) => {
  try {
    if (!dbReady()) {                          // FIX #3
      await loadJsonData()
      return res.json({ ...organizationMeta, teamMembers: jsonData.organization.teamMembers })
    }
    const [teamMembers] = await pool.query('SELECT * FROM organization_team_members')
    res.json({ ...organizationMeta, teamMembers })
  } catch (error) {
    if (await fallbackOnConnectionLimit(error)) {
      await loadJsonData()
      return res.json({ ...organizationMeta, teamMembers: jsonData.organization.teamMembers })
    }
    console.error('Error loading organization:', error.message)
    res.status(500).json({ message: 'Gagal memuat data organisasi.' })
  }
})

app.post('/api/organization/team-members', async (req, res) => {
  try {
    const { name, role, description, image, instagram, twitter, website, email } = req.body
    const DEFAULT_IMG = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=300&h=300&q=80'
    if (!dbReady()) {                          // FIX #3
      await loadJsonData()
      const newMember = {
        id:          getNextId(jsonData.organization.teamMembers),
        name:        name        || 'Pengurus Baru',
        role:        role        || 'Jabatan Baru',
        image:       image       || DEFAULT_IMG,
        description: description || '',
        instagram:   instagram   || '',
        twitter:     twitter     || '',
        website:     website     || '',
        email:       email       || ''
      }
      jsonData.organization.teamMembers.push(newMember)
      await saveJsonData()
      return res.status(201).json(newMember)
    }
    const [result] = await pool.execute(
      'INSERT INTO organization_team_members (name, role, image, description, instagram, twitter, website, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name || 'Pengurus Baru', role || 'Jabatan Baru',
       image || DEFAULT_IMG, description || '',
       instagram || '', twitter || '', website || '', email || '']
    )
    const [rows] = await pool.query('SELECT * FROM organization_team_members WHERE id = ?', [result.insertId])
    res.status(201).json(rows[0])
  } catch (error) {
    console.error('Error creating team member:', error.message)
    res.status(500).json({ message: 'Gagal menyimpan data pengurus.' })
  }
})

app.put('/api/organization/team-members/:id', async (req, res) => {
  try {
    const memberId = Number(req.params.id)
    const { name, role, description, image, instagram, twitter, website, email } = req.body
    if (!dbReady()) {                          // FIX #3
      await loadJsonData()
      const idx = jsonData.organization.teamMembers.findIndex(i => i.id === memberId)
      if (idx === -1) return res.status(404).json({ message: 'Pengurus tidak ditemukan' })
      const m = jsonData.organization.teamMembers[idx]
      jsonData.organization.teamMembers[idx] = {
        ...m,
        name: name ?? m.name, role: role ?? m.role, image: image ?? m.image,
        description: description ?? m.description, instagram: instagram ?? m.instagram,
        twitter: twitter ?? m.twitter, website: website ?? m.website, email: email ?? m.email
      }
      await saveJsonData()
      return res.json(jsonData.organization.teamMembers[idx])
    }
    const [result] = await pool.execute(
      `UPDATE organization_team_members SET
         name = COALESCE(?, name), role = COALESCE(?, role), image = COALESCE(?, image),
         description = COALESCE(?, description), instagram = COALESCE(?, instagram),
         twitter = COALESCE(?, twitter), website = COALESCE(?, website), email = COALESCE(?, email)
       WHERE id = ?`,
      [name, role, image, description, instagram, twitter, website, email, memberId]
    )
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Pengurus tidak ditemukan' })
    const [rows] = await pool.query('SELECT * FROM organization_team_members WHERE id = ?', [memberId])
    res.json(rows[0])
  } catch (error) {
    console.error('Error updating team member:', error.message)
    res.status(500).json({ message: 'Gagal mengubah data pengurus.' })
  }
})

app.delete('/api/organization/team-members/:id', async (req, res) => {
  try {
    const memberId = Number(req.params.id)
    const [result] = await pool.execute('DELETE FROM organization_team_members WHERE id = ?', [memberId])
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Pengurus tidak ditemukan' })
    res.status(204).end()
  } catch (error) {
    console.error('Error deleting team member:', error.message)
    res.status(500).json({ message: 'Gagal menghapus data pengurus.' })
  }
})

// ADMIN LOGIN
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    let valid = false;

    // 1. Prioritaskan pengecekan ke .env (agar user bisa ganti pass via .env dengan mudah)
    const envUser = process.env.ADMIN_USERNAME || 'admin';
    const envPass = process.env.ADMIN_PASSWORD || 'admin1234';
    
    if (username === envUser && password === envPass) {
      valid = true;
    } else if (dbReady()) {
      // 2. Jika di .env tidak cocok, cek ke database (sebagai backup aman)
      const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
      if (rows.length > 0) {
        valid = await bcrypt.compare(password, rows[0].password_hash);
      }
    }

    if (valid) {
      const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' });
      return res.json({ success: true, message: 'Login berhasil', token });
    }

    return res.status(401).json({ success: false, message: 'Username atau password salah' });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
})

// FIX #2: listen SETELAH semua init selesai (sudah di await atas)
app.listen(port, () => {
  console.log(`✅ Backend berjalan di http://localhost:${port}`)
})