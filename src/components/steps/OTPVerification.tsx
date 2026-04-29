import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import type { BookingData } from '../../types'

interface Props {
  email: string
  booking: BookingData
  onSuccess: (bookingRef: string) => void
  onBack: () => void
}

const OTP_LENGTH = 6
const RESEND_SECONDS = 60

export default function OTPVerification({ email, booking, onSuccess, onBack }: Props) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(RESEND_SECONDS)
  const [resendLoading, setResendLoading] = useState(false)
  const [shake, setShake] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (resendTimer <= 0) return
    const id = setInterval(() => setResendTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [resendTimer])

  const handleChange = (idx: number, val: string) => {
    if (!/^\d?$/.test(val)) return
    setError('')
    const next = [...digits]
    next[idx] = val
    setDigits(next)
    if (val && idx < OTP_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && idx > 0) inputRefs.current[idx - 1]?.focus()
    if (e.key === 'ArrowRight' && idx < OTP_LENGTH - 1) inputRefs.current[idx + 1]?.focus()
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
    if (!pasted) return
    const next = [...digits]
    pasted.split('').forEach((ch, i) => { next[i] = ch })
    setDigits(next)
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus()
  }

  const verify = useCallback(async () => {
    const code = digits.join('')
    if (code.length < OTP_LENGTH) {
      setError('Please enter all 6 digits')
      return
    }

    setLoading(true)
    setError('')

    try {
      const verRes = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })
      const verData = await verRes.json()
      if (!verRes.ok) {
        setShake(true)
        setTimeout(() => setShake(false), 600)
        throw new Error(verData.error || 'Verification failed')
      }

      // OTP valid — save booking + send confirmation email
      const confRes = await fetch('/api/send-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: booking.clientName,
          clientEmail: booking.clientEmail,
          serviceName: booking.service?.name,
          servicePrice: booking.service?.price,
          serviceDuration: booking.service?.duration,
          artisanId: booking.artisan?.id ?? '',
          artisanName: booking.artisan?.name,
          artisanSpecialty: booking.artisan?.specialty,
          date: booking.date,
          time: booking.time,
        }),
      })
      const confData = await confRes.json()
      if (!confRes.ok) throw new Error(confData.error || 'Confirmation failed')

      onSuccess(confData.bookingRef)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [digits, email, booking, onSuccess])

  // Auto-verify when all 6 digits entered
  useEffect(() => {
    if (digits.every((d) => d !== '') && digits.join('').length === OTP_LENGTH && !loading) {
      verify()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits])

  const handleResend = async () => {
    setResendLoading(true)
    setError('')
    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: booking.clientName }),
      })
      if (!res.ok) throw new Error('Failed to resend')
      setDigits(Array(OTP_LENGTH).fill(''))
      setResendTimer(RESEND_SECONDS)
      inputRefs.current[0]?.focus()
    } catch {
      setError('Failed to resend code. Please try again.')
    } finally {
      setResendLoading(false)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-2">
          Step 5 of 5
        </p>
        <h2 className="font-serif text-3xl text-charcoal mb-2">Verify Your Email</h2>
        <p className="text-muted font-sans text-sm leading-relaxed">
          A 6-digit code was sent to{' '}
          <span className="text-charcoal font-medium">{email}</span>
        </p>
      </div>

      {/* OTP inputs */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="flex gap-2 sm:gap-3 justify-center mb-6"
        onPaste={handlePaste}
      >
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => { inputRefs.current[idx] = el }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={`
              w-11 h-14 sm:w-12 sm:h-16 text-center font-serif text-2xl text-charcoal border-2
              focus:outline-none transition-all duration-200 bg-cream
              ${digit ? 'border-charcoal' : 'border-border-soft'}
              ${error ? 'border-red-400' : 'focus:border-gold'}
            `}
          />
        ))}
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-red-500 font-sans text-xs text-center mb-5"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Resend */}
      <div className="text-center mb-8">
        {resendTimer > 0 ? (
          <p className="text-muted font-sans text-xs">
            Resend code in{' '}
            <span className="text-charcoal tabular-nums">
              0:{String(resendTimer).padStart(2, '0')}
            </span>
          </p>
        ) : (
          <button
            onClick={handleResend}
            disabled={resendLoading}
            className="text-xs font-sans text-gold hover:text-charcoal transition-colors tracking-wider"
          >
            {resendLoading ? 'Sending...' : 'Resend Code'}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          disabled={loading}
          className="font-sans text-xs tracking-[0.3em] uppercase text-muted hover:text-charcoal transition-colors disabled:opacity-40"
        >
          ← Back
        </button>
        <button
          onClick={verify}
          disabled={loading || digits.join('').length < OTP_LENGTH}
          className="flex items-center gap-2 font-sans text-xs tracking-[0.3em] uppercase px-8 py-3.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {loading ? 'Verifying...' : 'Confirm Booking'}
        </button>
      </div>
    </div>
  )
}
