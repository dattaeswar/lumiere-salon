import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, X, LogOut, Calendar, User, Scissors, Clock, AlertTriangle, Settings, ChevronDown } from 'lucide-react'
import { artisans } from '../data/constants'

const ADMIN_KEY_STORAGE = 'lumiere_admin_token'
const ALL_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM']

interface Booking {
  id: string; clientName: string; clientEmail: string
  serviceName: string; servicePrice: number; serviceDuration: string
  artisanId?: string; artisanName: string; artisanSpecialty: string
  date: string; time: string; bookingRef: string
  status: 'confirmed' | 'cancelled'; createdAt: string
}

interface Override { id: string; artisanId: string; date: string; hours: string[]; dayOff: boolean }
interface Schedule { defaultHours: string[]; overrides: Override[] }

export default function AdminPanel() {
  const [token, setToken] = useState(() => localStorage.getItem(ADMIN_KEY_STORAGE) || '')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'bookings' | 'schedules'>('bookings')

  // ── Bookings state ──────────────────────────────────────────────────────────
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [bookingsError, setBookingsError] = useState('')
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all')

  // ── Schedule state ──────────────────────────────────────────────────────────
  const [selectedArtisanId, setSelectedArtisanId] = useState(artisans[0].id)
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [defaultHours, setDefaultHours] = useState<string[]>(ALL_SLOTS)
  const [savingDefault, setSavingDefault] = useState(false)
  const [overrideDate, setOverrideDate] = useState('')
  const [overrideHours, setOverrideHours] = useState<string[]>(ALL_SLOTS)
  const [overrideDayOff, setOverrideDayOff] = useState(false)
  const [savingOverride, setSavingOverride] = useState(false)
  const [scheduleMsg, setScheduleMsg] = useState('')

  const headers = { 'x-admin-key': token, 'Content-Type': 'application/json' }

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true); setBookingsError('')
    try {
      const res = await fetch('/api/admin/bookings', { headers: { 'x-admin-key': token } })
      if (res.status === 401) { setToken(''); localStorage.removeItem(ADMIN_KEY_STORAGE); return }
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setBookings(data)
    } catch (err) { setBookingsError(err instanceof Error ? err.message : 'Failed') }
    finally { setBookingsLoading(false) }
  }, [token])

  const fetchSchedule = useCallback(async (artisanId: string) => {
    setScheduleLoading(true)
    try {
      const res = await fetch(`/api/admin/stylist-schedule/${artisanId}`, { headers: { 'x-admin-key': token } })
      const data: Schedule = await res.json()
      setSchedule(data)
      setDefaultHours(data.defaultHours)
    } catch { setSchedule(null) }
    finally { setScheduleLoading(false) }
  }, [token])

  useEffect(() => { if (token) fetchBookings() }, [token, fetchBookings])
  useEffect(() => { if (token) fetchSchedule(selectedArtisanId) }, [token, selectedArtisanId, fetchSchedule])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoginLoading(true); setLoginError('')
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      localStorage.setItem(ADMIN_KEY_STORAGE, data.token)
      setToken(data.token)
    } catch { setLoginError('Incorrect password.') }
    finally { setLoginLoading(false) }
  }

  const handleCancel = async () => {
    if (!cancelTarget) return; setCancelling(true)
    try {
      await fetch(`/api/admin/bookings/${cancelTarget.id}/cancel`, { method: 'PATCH', headers: { 'x-admin-key': token } })
      setBookings(prev => prev.map(b => b.id === cancelTarget.id ? { ...b, status: 'cancelled' as const } : b))
      setCancelTarget(null)
    } catch { alert('Failed to cancel.') }
    finally { setCancelling(false) }
  }

  const saveDefaultHours = async () => {
    if (defaultHours.length === 0) { setScheduleMsg('Select at least one hour.'); return }
    setSavingDefault(true); setScheduleMsg('')
    try {
      await fetch('/api/admin/stylist-schedule', { method: 'POST', headers, body: JSON.stringify({ artisanId: selectedArtisanId, hours: defaultHours }) })
      setScheduleMsg('Default hours saved.')
      fetchSchedule(selectedArtisanId)
    } catch { setScheduleMsg('Failed to save.') }
    finally { setSavingDefault(false); setTimeout(() => setScheduleMsg(''), 3000) }
  }

  const saveOverride = async () => {
    if (!overrideDate) return; setSavingOverride(true); setScheduleMsg('')
    try {
      await fetch('/api/admin/stylist-schedule', {
        method: 'POST', headers,
        body: JSON.stringify({ artisanId: selectedArtisanId, date: overrideDate, hours: overrideDayOff ? [] : overrideHours, dayOff: overrideDayOff })
      })
      setScheduleMsg(`Override saved for ${overrideDate}.`)
      setOverrideDate(''); setOverrideHours(ALL_SLOTS); setOverrideDayOff(false)
      fetchSchedule(selectedArtisanId)
    } catch { setScheduleMsg('Failed to save override.') }
    finally { setSavingOverride(false); setTimeout(() => setScheduleMsg(''), 3000) }
  }

  const deleteOverride = async (docId: string) => {
    try {
      await fetch(`/api/admin/stylist-schedule/${docId}`, { method: 'DELETE', headers: { 'x-admin-key': token } })
      fetchSchedule(selectedArtisanId)
    } catch { alert('Failed to delete.') }
  }

  const logout = () => { localStorage.removeItem(ADMIN_KEY_STORAGE); setToken('') }

  const filtered = bookings.filter(b => filter === 'all' || b.status === filter)
  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    today: bookings.filter(b => b.date === new Date().toISOString().split('T')[0]).length,
  }

  // ── Login ───────────────────────────────────────────────────────────────────
  if (!token) {
    return (
      <div className="min-h-screen bg-charcoal flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white w-full max-w-sm p-10">
          <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-3">Admin Access</p>
          <h1 className="font-serif text-3xl text-charcoal mb-8 italic">Lumière</h1>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[10px] tracking-[0.4em] uppercase font-sans text-muted mb-2">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full border-b-2 border-border-soft focus:border-charcoal bg-transparent py-2 font-sans text-charcoal focus:outline-none transition-colors" autoFocus />
            </div>
            {loginError && <p className="text-red-500 font-sans text-xs">{loginError}</p>}
            <button type="submit" disabled={loginLoading || !password}
              className="w-full py-3 bg-charcoal text-white font-sans text-xs tracking-[0.3em] uppercase hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-40">
              {loginLoading ? 'Entering…' : 'Enter'}
            </button>
          </form>
          <p className="text-muted font-sans text-xs mt-6 text-center">
            <a href="/" className="hover:text-charcoal transition-colors">← Back to site</a>
          </p>
        </motion.div>
      </div>
    )
  }

  // ── Dashboard ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Header */}
      <div className="bg-charcoal px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <p className="font-serif text-white text-xl italic">Lumière</p>
          <span className="text-white/20">|</span>
          <p className="text-white/40 font-sans text-xs tracking-[0.3em] uppercase">Admin</p>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={fetchBookings} disabled={bookingsLoading} className="text-white/40 hover:text-white transition-colors">
            <RefreshCw className={`w-4 h-4 ${bookingsLoading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={logout} className="flex items-center gap-2 text-white/40 hover:text-white transition-colors font-sans text-xs">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-border-soft px-8">
        <div className="flex gap-0">
          {(['bookings', 'schedules'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 font-sans text-xs tracking-[0.3em] uppercase border-b-2 transition-colors ${
                activeTab === tab ? 'border-charcoal text-charcoal' : 'border-transparent text-muted hover:text-charcoal'
              }`}
            >
              {tab === 'bookings' ? 'Bookings' : 'Stylist Schedules'}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-10">

        {/* ── BOOKINGS TAB ─────────────────────────────────────────────────── */}
        {activeTab === 'bookings' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {[
                { label: 'Total', value: stats.total, icon: <Calendar className="w-4 h-4" /> },
                { label: 'Confirmed', value: stats.confirmed, icon: <User className="w-4 h-4" />, gold: true },
                { label: 'Cancelled', value: stats.cancelled, icon: <X className="w-4 h-4" />, red: true },
                { label: 'Today', value: stats.today, icon: <Clock className="w-4 h-4" /> },
              ].map(s => (
                <div key={s.label} className="bg-white border border-border-soft p-6">
                  <div className={`mb-3 ${s.gold ? 'text-gold' : s.red ? 'text-red-400' : 'text-muted'}`}>{s.icon}</div>
                  <p className="font-serif text-3xl text-charcoal mb-1">{s.value}</p>
                  <p className="text-muted font-sans text-xs tracking-wider">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Filter */}
            <div className="flex gap-1 mb-6">
              {(['all', 'confirmed', 'cancelled'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`font-sans text-xs tracking-[0.25em] uppercase px-5 py-2.5 transition-colors ${
                    filter === f ? 'bg-charcoal text-white' : 'bg-white text-muted hover:text-charcoal border border-border-soft'
                  }`}
                >{f}</button>
              ))}
              <span className="ml-auto font-sans text-xs text-muted self-center">{filtered.length} booking{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {bookingsError && <div className="bg-red-50 border border-red-200 p-4 mb-6 text-red-600 font-sans text-sm">{bookingsError}</div>}

            {bookingsLoading ? (
              <div className="bg-white border border-border-soft p-16 text-center">
                <RefreshCw className="w-6 h-6 text-muted animate-spin mx-auto mb-3" />
                <p className="text-muted font-sans text-sm">Loading…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white border border-border-soft p-16 text-center">
                <p className="font-serif text-2xl text-charcoal mb-2">No bookings</p>
                <p className="text-muted font-sans text-sm">Bookings will appear here once made.</p>
              </div>
            ) : (
              <div className="bg-white border border-border-soft overflow-hidden">
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border-soft">
                        {['Client', 'Service', 'Artisan', 'Date & Time', 'Ref', 'Status', ''].map(h => (
                          <th key={h} className="text-left px-5 py-4 text-[9px] tracking-[0.35em] uppercase text-muted font-sans font-normal">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-soft">
                      {filtered.map(b => (
                        <tr key={b.id} className={`hover:bg-warm-gray transition-colors ${b.status === 'cancelled' ? 'opacity-50' : ''}`}>
                          <td className="px-5 py-4">
                            <p className="font-serif text-charcoal text-sm">{b.clientName}</p>
                            <p className="text-muted font-sans text-xs mt-0.5">{b.clientEmail}</p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-charcoal font-sans text-sm">{b.serviceName}</p>
                            <p className="text-gold font-sans text-xs">${b.servicePrice}</p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-charcoal font-sans text-sm">{b.artisanName}</p>
                            <p className="text-muted font-sans text-xs italic">{b.artisanSpecialty}</p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-charcoal font-sans text-sm">
                              {b.date ? new Date(b.date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                            </p>
                            <p className="text-muted font-sans text-xs">{b.time}</p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-sans text-xs tracking-wider text-charcoal">{b.bookingRef}</p>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-block font-sans text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 ${
                              b.status === 'confirmed' ? 'bg-gold/10 text-gold' : 'bg-red-50 text-red-400'
                            }`}>{b.status}</span>
                          </td>
                          <td className="px-5 py-4">
                            {b.status === 'confirmed' && (
                              <button onClick={() => setCancelTarget(b)} className="font-sans text-xs text-red-400 hover:text-red-600 transition-colors">Cancel</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Mobile */}
                <div className="md:hidden divide-y divide-border-soft">
                  {filtered.map(b => (
                    <div key={b.id} className={`p-5 ${b.status === 'cancelled' ? 'opacity-50' : ''}`}>
                      <div className="flex justify-between mb-3">
                        <div>
                          <p className="font-serif text-charcoal">{b.clientName}</p>
                          <p className="text-muted font-sans text-xs">{b.clientEmail}</p>
                        </div>
                        <span className={`font-sans text-[9px] tracking-wider uppercase px-2 py-1 self-start ${b.status === 'confirmed' ? 'bg-gold/10 text-gold' : 'bg-red-50 text-red-400'}`}>{b.status}</span>
                      </div>
                      <p className="text-muted font-sans text-xs mb-1">{b.serviceName} · {b.artisanName} · {b.date} {b.time}</p>
                      {b.status === 'confirmed' && (
                        <button onClick={() => setCancelTarget(b)} className="text-red-400 font-sans text-xs mt-2">Cancel</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── SCHEDULES TAB ────────────────────────────────────────────────── */}
        {activeTab === 'schedules' && (
          <div className="max-w-2xl">
            <div className="mb-8">
              <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-2">Manage Availability</p>
              <h2 className="font-serif text-3xl text-charcoal">Stylist Schedules</h2>
              <p className="text-muted font-sans text-sm mt-1">
                Set default working hours and date-specific overrides. Booked slots are automatically removed from availability.
              </p>
            </div>

            {/* Artisan selector */}
            <div className="mb-8">
              <label className="block text-[10px] tracking-[0.4em] uppercase font-sans text-muted mb-2">Select Artisan</label>
              <div className="relative">
                <select
                  value={selectedArtisanId}
                  onChange={e => setSelectedArtisanId(e.target.value)}
                  className="w-full appearance-none border border-border-soft bg-white px-4 py-3 font-sans text-charcoal text-sm focus:outline-none focus:border-charcoal pr-10"
                >
                  {artisans.map(a => (
                    <option key={a.id} value={a.id}>{a.name} — {a.specialty}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              </div>
            </div>

            {scheduleLoading ? (
              <div className="flex items-center gap-2 text-muted font-sans text-sm mb-8">
                <RefreshCw className="w-4 h-4 animate-spin" /> Loading schedule…
              </div>
            ) : (
              <>
                {/* Default hours */}
                <div className="bg-white border border-border-soft p-6 mb-6">
                  <div className="flex items-center gap-2 mb-5">
                    <Settings className="w-4 h-4 text-gold" />
                    <h3 className="font-serif text-lg text-charcoal">Default Working Hours</h3>
                  </div>
                  <p className="text-muted font-sans text-xs mb-5">Applied on all days without a specific override.</p>
                  <div className="grid grid-cols-2 gap-2 mb-6">
                    {ALL_SLOTS.map(slot => (
                      <label key={slot} className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={defaultHours.includes(slot)}
                          onChange={e => setDefaultHours(prev =>
                            e.target.checked ? [...prev, slot] : prev.filter(s => s !== slot)
                          )}
                          className="w-4 h-4 accent-charcoal"
                        />
                        <span className="font-sans text-sm text-charcoal group-hover:text-gold transition-colors">{slot}</span>
                      </label>
                    ))}
                  </div>
                  <button onClick={saveDefaultHours} disabled={savingDefault}
                    className="font-sans text-xs tracking-[0.3em] uppercase px-6 py-2.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-40">
                    {savingDefault ? 'Saving…' : 'Save Default Hours'}
                  </button>
                </div>

                {/* Date override */}
                <div className="bg-white border border-border-soft p-6 mb-6">
                  <div className="flex items-center gap-2 mb-5">
                    <Calendar className="w-4 h-4 text-gold" />
                    <h3 className="font-serif text-lg text-charcoal">Date Override</h3>
                  </div>
                  <p className="text-muted font-sans text-xs mb-5">Set custom hours for a specific date, or mark as day off.</p>

                  <div className="mb-4">
                    <label className="block text-[10px] tracking-[0.4em] uppercase font-sans text-muted mb-2">Date</label>
                    <input type="date" value={overrideDate} onChange={e => setOverrideDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="border border-border-soft bg-cream px-4 py-2.5 font-sans text-sm text-charcoal focus:outline-none focus:border-charcoal"
                    />
                  </div>

                  <label className="flex items-center gap-3 mb-5 cursor-pointer">
                    <input type="checkbox" checked={overrideDayOff} onChange={e => setOverrideDayOff(e.target.checked)} className="w-4 h-4 accent-charcoal" />
                    <span className="font-sans text-sm text-red-500 font-medium">Mark as Day Off</span>
                  </label>

                  {!overrideDayOff && (
                    <div className="grid grid-cols-2 gap-2 mb-5">
                      {ALL_SLOTS.map(slot => (
                        <label key={slot} className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" checked={overrideHours.includes(slot)}
                            onChange={e => setOverrideHours(prev => e.target.checked ? [...prev, slot] : prev.filter(s => s !== slot))}
                            className="w-4 h-4 accent-charcoal"
                          />
                          <span className="font-sans text-sm text-charcoal group-hover:text-gold transition-colors">{slot}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  <button onClick={saveOverride} disabled={savingOverride || !overrideDate}
                    className="font-sans text-xs tracking-[0.3em] uppercase px-6 py-2.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-40">
                    {savingOverride ? 'Saving…' : 'Save Override'}
                  </button>
                </div>

                {/* Existing overrides */}
                {schedule && schedule.overrides.length > 0 && (
                  <div className="bg-white border border-border-soft p-6">
                    <h3 className="font-serif text-lg text-charcoal mb-5">Existing Overrides</h3>
                    <div className="space-y-3">
                      {schedule.overrides.sort((a, b) => a.date.localeCompare(b.date)).map(ov => (
                        <div key={ov.id} className="flex items-center justify-between p-3 bg-warm-gray border border-border-soft">
                          <div>
                            <p className="font-sans text-sm text-charcoal font-medium">{ov.date}</p>
                            {ov.dayOff
                              ? <p className="text-red-400 font-sans text-xs">Day Off</p>
                              : <p className="text-muted font-sans text-xs">{ov.hours.join(', ') || 'No hours set'}</p>
                            }
                          </div>
                          <button onClick={() => deleteOverride(ov.id)} className="text-red-400 hover:text-red-600 transition-colors ml-4">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {scheduleMsg && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gold font-sans text-sm mt-4">
                    {scheduleMsg}
                  </motion.p>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Cancel confirmation */}
      <AnimatePresence>
        {cancelTarget && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-charcoal/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white p-8 max-w-sm w-full">
              <div className="flex items-center gap-3 mb-5">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <h3 className="font-serif text-xl text-charcoal">Cancel Booking</h3>
              </div>
              <p className="text-muted font-sans text-sm leading-relaxed mb-2">
                Cancel booking for <strong className="text-charcoal">{cancelTarget.clientName}</strong>?
              </p>
              <p className="text-muted font-sans text-xs mb-8">
                {cancelTarget.serviceName} · {cancelTarget.artisanName} · {cancelTarget.date} {cancelTarget.time}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setCancelTarget(null)}
                  className="flex-1 py-2.5 border border-border-soft text-muted font-sans text-xs tracking-wider uppercase hover:border-charcoal hover:text-charcoal transition-colors">
                  Keep
                </button>
                <button onClick={handleCancel} disabled={cancelling}
                  className="flex-1 py-2.5 bg-red-500 text-white font-sans text-xs tracking-wider uppercase hover:bg-red-600 transition-colors disabled:opacity-50">
                  {cancelling ? 'Cancelling…' : 'Cancel Booking'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
