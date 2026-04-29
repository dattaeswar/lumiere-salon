import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getFirestore, doc, setDoc, getDoc, deleteDoc,
  addDoc, getDocs, updateDoc, collection, query, where, Timestamp,
} from 'firebase/firestore'

// ─── Firebase ─────────────────────────────────────────────────────────────────
const firebaseConfig = {
  projectId: 'deu-chatbot-pilot',
  appId: '1:692332841005:web:760911cd7146790339d0a4',
  apiKey: 'AIzaSyDyMlp9EG61KHYE_P5mkyvdV-NeLCd5i-E',
  authDomain: 'deu-chatbot-pilot.firebaseapp.com',
  storageBucket: 'deu-chatbot-pilot.firebasestorage.app',
  messagingSenderId: '692332841005',
}
const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
const db = getFirestore(firebaseApp, 'ai-studio-9caf9f15-70f4-433c-bc97-283bd70e31b7')

// ─── Config ───────────────────────────────────────────────────────────────────
const BREVO_API_KEY = process.env.BREVO_API_KEY || ''
const SENDER_EMAIL = 'dattaeswar.tangeti@gmail.com'
const SENDER_NAME = 'Lumière Salon'
const ADMIN_KEY = process.env.ADMIN_KEY || 'lumiere-admin-2024'

const ALL_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM']

// ─── In-memory OTP rate limiter ───────────────────────────────────────────────
const otpRateMap = new Map<string, { count: number; windowStart: number }>()
function checkOtpRateLimit(key: string): { allowed: boolean; minutesLeft: number } {
  const now = Date.now()
  const windowMs = 60 * 60 * 1000
  const entry = otpRateMap.get(key)
  if (!entry || now - entry.windowStart > windowMs) {
    otpRateMap.set(key, { count: 1, windowStart: now })
    return { allowed: true, minutesLeft: 0 }
  }
  if (entry.count >= 5) {
    return { allowed: false, minutesLeft: Math.ceil((windowMs - (now - entry.windowStart)) / 60000) }
  }
  entry.count++
  return { allowed: true, minutesLeft: 0 }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function emailToKey(email: string) {
  return email.toLowerCase().replace(/[^a-z0-9]/g, '_')
}
function requireAdmin(req: express.Request, res: express.Response): boolean {
  if (req.headers['x-admin-key'] !== ADMIN_KEY) {
    res.status(401).json({ error: 'Unauthorized' }); return false
  }
  return true
}
async function sendEmail(toEmail: string, toName: string, subject: string, htmlContent: string) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { accept: 'application/json', 'api-key': BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ sender: { name: SENDER_NAME, email: SENDER_EMAIL }, to: [{ email: toEmail, name: toName }], subject, htmlContent }),
  })
  if (!r.ok) throw new Error(`Brevo ${r.status}: ${await r.text()}`)
}

// ─── Stylist working hours for a date ────────────────────────────────────────
async function getWorkingHours(artisanId: string, date: string): Promise<string[] | null> {
  const dateSnap = await getDoc(doc(db, 'stylistSchedules', `${artisanId}_${date}`))
  if (dateSnap.exists()) {
    const d = dateSnap.data()
    return d.dayOff ? null : (d.hours as string[])
  }
  const defSnap = await getDoc(doc(db, 'stylistSchedules', `${artisanId}_default`))
  return defSnap.exists() ? (defSnap.data().hours as string[]) : ALL_SLOTS
}

// ─── Booked slots for artisan on date ────────────────────────────────────────
async function getBookedSlots(artisanId: string, date: string): Promise<string[]> {
  const snap = await getDocs(query(collection(db, 'bookings'), where('artisanId', '==', artisanId)))
  return snap.docs
    .filter(d => d.data().date === date && d.data().status === 'confirmed')
    .map(d => d.data().time as string)
}

// ─── Email templates ──────────────────────────────────────────────────────────
function otpEmailHtml(otp: string, name: string) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#FAF8F5;font-family:Georgia,serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;padding:48px 20px;">
<tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #E8E4DE;">
<tr><td style="background:#1C1C1C;padding:40px;text-align:center;border-bottom:2px solid #C9A96E;">
<p style="margin:0 0 8px;color:#C9A96E;font-size:10px;letter-spacing:6px;text-transform:uppercase;font-family:Inter,sans-serif;">LUMIÈRE SALON</p>
<p style="margin:0;color:#fff;font-size:22px;font-style:italic;letter-spacing:2px;">Verification Code</p>
</td></tr>
<tr><td style="padding:50px 48px;text-align:center;">
<p style="margin:0 0 8px;color:#6B6B6B;font-size:15px;font-family:Inter,sans-serif;">Dear ${name},</p>
<p style="margin:0 0 36px;color:#6B6B6B;font-size:14px;font-family:Inter,sans-serif;line-height:1.6;">Use the code below to complete your reservation. It expires in <strong>10 minutes</strong>.</p>
<div style="display:inline-block;background:#1C1C1C;padding:22px 48px;margin-bottom:32px;">
<span style="color:#C9A96E;font-size:38px;letter-spacing:14px;font-family:Georgia,serif;font-weight:bold;">${otp}</span>
</div>
<p style="margin:0;color:#9B9B9B;font-size:12px;font-family:Inter,sans-serif;font-style:italic;">If you did not request this code, please disregard this email.</p>
</td></tr>
<tr><td style="border-top:1px solid #E8E4DE;padding:24px 48px;text-align:center;">
<p style="margin:0;color:#C9A96E;font-size:10px;letter-spacing:4px;text-transform:uppercase;font-family:Inter,sans-serif;">LUMIÈRE · EST. 2018</p>
</td></tr></table></td></tr></table></body></html>`
}

function confirmationEmailHtml(d: {
  clientName: string; serviceName: string; servicePrice: number; serviceDuration: string
  artisanName: string; artisanSpecialty: string; date: string; time: string; bookingRef: string
}) {
  const formattedDate = new Date(d.date + 'T12:00:00').toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#FAF8F5;font-family:Georgia,serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;padding:48px 20px;">
<tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #E8E4DE;">
<tr><td style="background:#1C1C1C;padding:44px;text-align:center;border-bottom:2px solid #C9A96E;">
<p style="margin:0 0 10px;color:#C9A96E;font-size:10px;letter-spacing:6px;text-transform:uppercase;font-family:Inter,sans-serif;">Reservation Confirmed</p>
<p style="margin:0;color:#fff;font-size:32px;font-style:italic;letter-spacing:3px;">Lumière</p>
</td></tr>
<tr><td style="padding:44px 48px 0;">
<p style="margin:0 0 6px;color:#1C1C1C;font-size:20px;font-style:italic;">Dear ${d.clientName},</p>
<p style="margin:0;color:#6B6B6B;font-size:14px;font-family:Inter,sans-serif;line-height:1.7;">Your reservation has been confirmed. We look forward to welcoming you to Lumière Salon.</p>
</td></tr>
<tr><td style="padding:32px 48px;"><div style="width:48px;height:1px;background:#C9A96E;"></div></td></tr>
<tr><td style="padding:0 48px 44px;">
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E8E4DE;">
<tr><td style="padding:18px 24px;border-bottom:1px solid #E8E4DE;background:#FAF8F5;">
<p style="margin:0 0 3px;color:#9B9B9B;font-size:10px;letter-spacing:3px;text-transform:uppercase;font-family:Inter,sans-serif;">Service</p>
<p style="margin:0;color:#1C1C1C;font-size:16px;">${d.serviceName}</p>
<p style="margin:2px 0 0;color:#C9A96E;font-size:12px;font-family:Inter,sans-serif;">${d.serviceDuration} · $${d.servicePrice}</p>
</td></tr>
<tr><td style="padding:18px 24px;border-bottom:1px solid #E8E4DE;background:#FAF8F5;">
<p style="margin:0 0 3px;color:#9B9B9B;font-size:10px;letter-spacing:3px;text-transform:uppercase;font-family:Inter,sans-serif;">Your Artisan</p>
<p style="margin:0;color:#1C1C1C;font-size:16px;">${d.artisanName}</p>
<p style="margin:2px 0 0;color:#6B6B6B;font-size:12px;font-family:Inter,sans-serif;font-style:italic;">${d.artisanSpecialty}</p>
</td></tr>
<tr><td style="padding:18px 24px;border-bottom:1px solid #E8E4DE;background:#FAF8F5;">
<p style="margin:0 0 3px;color:#9B9B9B;font-size:10px;letter-spacing:3px;text-transform:uppercase;font-family:Inter,sans-serif;">Date & Time</p>
<p style="margin:0;color:#1C1C1C;font-size:16px;">${formattedDate}</p>
<p style="margin:2px 0 0;color:#6B6B6B;font-size:12px;font-family:Inter,sans-serif;">${d.time}</p>
</td></tr>
<tr><td style="padding:18px 24px;background:#FAF8F5;">
<p style="margin:0 0 3px;color:#9B9B9B;font-size:10px;letter-spacing:3px;text-transform:uppercase;font-family:Inter,sans-serif;">Booking Reference</p>
<p style="margin:0;color:#1C1C1C;font-size:14px;font-family:Inter,sans-serif;letter-spacing:2px;">${d.bookingRef}</p>
</td></tr></table></td></tr>
<tr><td style="border-top:1px solid #E8E4DE;padding:28px 48px;text-align:center;">
<p style="margin:0;color:#C9A96E;font-size:10px;letter-spacing:4px;text-transform:uppercase;font-family:Inter,sans-serif;">LUMIÈRE SALON · PRAGUE</p>
</td></tr></table></td></tr></table></body></html>`
}

// ─── Express ──────────────────────────────────────────────────────────────────
const app = express()
app.use(cors({ origin: process.env.NODE_ENV === 'production' ? true : 'http://localhost:5173', methods: ['GET','POST','PATCH','DELETE','OPTIONS'] }))
app.use(express.json())

// POST /api/send-otp
app.post('/api/send-otp', async (req, res) => {
  try {
    const { email, name } = req.body as { email: string; name: string }
    if (!email || !name) { res.status(400).json({ error: 'email and name required' }); return }
    const key = emailToKey(email)
    const rl = checkOtpRateLimit(key)
    if (!rl.allowed) { res.status(429).json({ error: `Too many requests. Try again in ${rl.minutesLeft} min.` }); return }
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = Timestamp.fromDate(new Date(Date.now() + 10 * 60 * 1000))
    await setDoc(doc(db, 'otps', key), { code: otp, expiresAt, email: email.toLowerCase(), failedAttempts: 0 })
    await sendEmail(email, name, 'Your Lumière Verification Code', otpEmailHtml(otp, name))
    res.json({ success: true })
  } catch (err) {
    console.error('send-otp:', err)
    res.status(500).json({ error: 'Failed to send OTP. Please try again.' })
  }
})

// POST /api/verify-otp
app.post('/api/verify-otp', async (req, res) => {
  try {
    const { email, code } = req.body as { email: string; code: string }
    if (!email || !code) { res.status(400).json({ error: 'email and code required' }); return }
    const key = emailToKey(email)
    const snap = await getDoc(doc(db, 'otps', key))
    if (!snap.exists()) { res.status(400).json({ error: 'Code not found. Request a new one.' }); return }
    const data = snap.data()
    if ((data.failedAttempts || 0) >= 5) {
      await deleteDoc(doc(db, 'otps', key))
      res.status(400).json({ error: 'Too many failed attempts. Request a new code.' }); return
    }
    if (new Date() > (data.expiresAt as Timestamp).toDate()) {
      await deleteDoc(doc(db, 'otps', key))
      res.status(400).json({ error: 'Code expired. Request a new one.' }); return
    }
    if (data.code !== code) {
      await updateDoc(doc(db, 'otps', key), { failedAttempts: (data.failedAttempts || 0) + 1 })
      const left = 4 - (data.failedAttempts || 0)
      res.status(400).json({ error: `Incorrect code. ${left} attempt${left !== 1 ? 's' : ''} remaining.` }); return
    }
    await deleteDoc(doc(db, 'otps', key))
    res.json({ success: true })
  } catch (err) {
    console.error('verify-otp:', err)
    res.status(500).json({ error: 'Verification failed. Please try again.' })
  }
})

// POST /api/send-confirmation
app.post('/api/send-confirmation', async (req, res) => {
  try {
    const booking = req.body as {
      clientName: string; clientEmail: string; serviceName: string
      servicePrice: number; serviceDuration: string
      artisanId: string; artisanName: string; artisanSpecialty: string
      date: string; time: string
    }

    // Max 3 active bookings per email
    const existingSnap = await getDocs(query(collection(db, 'bookings'),
      where('clientEmail', '==', booking.clientEmail.toLowerCase())
    ))
    const confirmedCount = existingSnap.docs.filter(d => d.data().status === 'confirmed').length
    if (confirmedCount >= 3) {
      res.status(429).json({ error: 'Maximum of 3 active bookings per email.' }); return
    }

    // Double-booking check: same artisan + date + time
    const bookedSlots = await getBookedSlots(booking.artisanId, booking.date)
    if (bookedSlots.includes(booking.time)) {
      res.status(409).json({ error: 'This slot was just taken. Please pick another time.' }); return
    }

    const now = new Date()
    const bookingRef = `LUM-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${Math.random().toString(36).substring(2,6).toUpperCase()}`

    const docRef = await addDoc(collection(db, 'bookings'), {
      ...booking,
      clientEmail: booking.clientEmail.toLowerCase(),
      bookingRef,
      status: 'confirmed',
      createdAt: Timestamp.now(),
    })
    console.log('Booking saved to Firestore. Doc ID:', docRef.id, '| Ref:', bookingRef, '| Client:', booking.clientName)

    await sendEmail(booking.clientEmail, booking.clientName,
      `Your Lumière Experience — ${booking.serviceName}`,
      confirmationEmailHtml({ ...booking, bookingRef }),
    )
    res.json({ success: true, bookingRef })
  } catch (err) {
    console.error('send-confirmation:', err)
    res.status(500).json({ error: 'Failed to confirm booking. Please try again.' })
  }
})

// GET /api/availability?artisanId=X&date=YYYY-MM-DD
app.get('/api/availability', async (req, res) => {
  try {
    const { artisanId, date } = req.query as { artisanId: string; date: string }
    if (!artisanId || !date) { res.status(400).json({ error: 'artisanId and date required' }); return }

    const workingHours = await getWorkingHours(artisanId, date)
    if (!workingHours) {
      res.json({ availableSlots: [], workingHours: [], dayOff: true }); return
    }

    const bookedSlots = await getBookedSlots(artisanId, date)
    const availableSlots = workingHours.filter(s => !bookedSlots.includes(s))
    res.json({ availableSlots, workingHours, bookedSlots, dayOff: false })
  } catch (err) {
    console.error('availability:', err)
    res.status(500).json({ error: 'Failed to fetch availability' })
  }
})

// ─── Admin routes ─────────────────────────────────────────────────────────────

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body as { password: string }
  if (password === ADMIN_KEY) res.json({ token: ADMIN_KEY })
  else res.status(401).json({ error: 'Invalid password' })
})

app.get('/api/admin/bookings', async (req, res) => {
  if (!requireAdmin(req, res)) return
  try {
    const snap = await getDocs(collection(db, 'bookings'))
    const bookings = snap.docs.map(d => {
      const data = d.data()
      return { id: d.id, ...data, createdAt: data.createdAt ? (data.createdAt as Timestamp).toDate().toISOString() : null }
    })
    bookings.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    res.json(bookings)
  } catch (err) { res.status(500).json({ error: 'Failed to fetch bookings' }) }
})

app.patch('/api/admin/bookings/:id/cancel', async (req, res) => {
  if (!requireAdmin(req, res)) return
  try {
    await updateDoc(doc(db, 'bookings', req.params.id), { status: 'cancelled', cancelledAt: Timestamp.now() })
    res.json({ success: true })
  } catch { res.status(500).json({ error: 'Failed to cancel booking' }) }
})

// GET /api/admin/stylist-schedule/:artisanId
app.get('/api/admin/stylist-schedule/:artisanId', async (req, res) => {
  if (!requireAdmin(req, res)) return
  try {
    const { artisanId } = req.params
    const defSnap = await getDoc(doc(db, 'stylistSchedules', `${artisanId}_default`))
    const defaultHours = defSnap.exists() ? defSnap.data().hours : ALL_SLOTS

    // Fetch all date overrides for this artisan
    const allSnap = await getDocs(collection(db, 'stylistSchedules'))
    const overrides = allSnap.docs
      .filter(d => d.id.startsWith(`${artisanId}_`) && !d.id.endsWith('_default'))
      .map(d => ({ id: d.id, ...d.data() }))

    res.json({ defaultHours, overrides })
  } catch { res.status(500).json({ error: 'Failed to fetch schedule' }) }
})

// POST /api/admin/stylist-schedule
app.post('/api/admin/stylist-schedule', async (req, res) => {
  if (!requireAdmin(req, res)) return
  try {
    const { artisanId, date, hours, dayOff } = req.body as {
      artisanId: string; date?: string; hours?: string[]; dayOff?: boolean
    }
    const docId = date ? `${artisanId}_${date}` : `${artisanId}_default`
    const payload = date
      ? { artisanId, date, hours: dayOff ? [] : (hours || []), dayOff: dayOff || false, updatedAt: Timestamp.now() }
      : { artisanId, hours: hours || ALL_SLOTS, updatedAt: Timestamp.now() }
    await setDoc(doc(db, 'stylistSchedules', docId), payload)
    res.json({ success: true })
  } catch { res.status(500).json({ error: 'Failed to save schedule' }) }
})

// DELETE /api/admin/stylist-schedule/:docId
app.delete('/api/admin/stylist-schedule/:docId', async (req, res) => {
  if (!requireAdmin(req, res)) return
  try {
    await deleteDoc(doc(db, 'stylistSchedules', req.params.docId))
    res.json({ success: true })
  } catch { res.status(500).json({ error: 'Failed to delete override' }) }
})

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3001
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`))
}

export default app
