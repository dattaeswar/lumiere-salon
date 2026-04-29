import { useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

interface Props {
  name: string
  email: string
  onChange: (name: string, email: string) => void
  onNext: () => void
  onBack: () => void
}

export default function ClientInfo({ name, email, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const validate = () => {
    const e: { name?: string; email?: string } = {}
    if (!name.trim() || name.trim().length < 2) e.name = 'Please enter your full name'
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      e.email = 'Please enter a valid email address'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setLoading(true)
    setApiError('')

    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: name.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send code')
      onNext()
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-2">
          Step 4 of 5
        </p>
        <h2 className="font-serif text-3xl text-charcoal">Your Details</h2>
        <p className="text-muted font-sans text-sm mt-1">
          We'll send a verification code to your email.
        </p>
      </div>

      <div className="space-y-6 mb-8">
        <div>
          <label className="block text-[10px] tracking-[0.4em] uppercase font-sans text-muted mb-2">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              onChange(e.target.value, email)
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
            }}
            placeholder="Your full name"
            className={`w-full bg-cream border-b-2 py-3 px-0 font-sans text-charcoal placeholder:text-muted/40 focus:outline-none transition-colors duration-200 ${
              errors.name ? 'border-red-400' : 'border-border-soft focus:border-charcoal'
            }`}
          />
          {errors.name && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 font-sans text-xs mt-1.5"
            >
              {errors.name}
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.4em] uppercase font-sans text-muted mb-2">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              onChange(name, e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
            }}
            placeholder="your@email.com"
            className={`w-full bg-cream border-b-2 py-3 px-0 font-sans text-charcoal placeholder:text-muted/40 focus:outline-none transition-colors duration-200 ${
              errors.email ? 'border-red-400' : 'border-border-soft focus:border-charcoal'
            }`}
          />
          {errors.email && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 font-sans text-xs mt-1.5"
            >
              {errors.email}
            </motion.p>
          )}
        </div>
      </div>

      {apiError && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-red-500 font-sans text-xs mb-6 p-3 bg-red-50 border border-red-200"
        >
          {apiError}
        </motion.p>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          disabled={loading}
          className="font-sans text-xs tracking-[0.3em] uppercase text-muted hover:text-charcoal transition-colors disabled:opacity-40"
        >
          ← Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="flex items-center gap-2 font-sans text-xs tracking-[0.3em] uppercase px-8 py-3.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {loading ? 'Sending...' : 'Send Code'}
        </button>
      </div>
    </div>
  )
}
