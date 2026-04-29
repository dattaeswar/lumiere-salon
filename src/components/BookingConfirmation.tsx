import { motion } from 'framer-motion'
import { CheckCircle2, Calendar, Clock, User, Scissors } from 'lucide-react'
import type { BookingData } from '../types'

interface Props {
  booking: BookingData
  bookingRef: string
  onClose: () => void
}

export default function BookingConfirmation({ booking, bookingRef, onClose }: Props) {
  const formattedDate = booking.date
    ? new Date(booking.date + 'T12:00:00').toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''

  return (
    <div className="p-10 flex flex-col items-center text-center min-h-[500px] justify-center">
      {/* Animated check */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.1 }}
        className="mb-8"
      >
        <div className="relative">
          <div className="w-20 h-20 bg-charcoal flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9 text-gold" strokeWidth={1.5} />
          </div>
          <motion.div
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="absolute inset-0 bg-gold/20"
          />
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-3"
      >
        Reservation Confirmed
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="font-serif text-3xl text-charcoal mb-2"
      >
        See you soon, {booking.clientName.split(' ')[0]}.
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-muted font-sans text-sm mb-10 max-w-xs"
      >
        A confirmation has been sent to{' '}
        <span className="text-charcoal">{booking.clientEmail}</span>
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="w-full max-w-sm bg-warm-gray border border-border-soft divide-y divide-border-soft mb-8 text-left"
      >
        <div className="flex items-start gap-3 px-5 py-4">
          <Scissors className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase text-muted font-sans mb-0.5">
              Service
            </p>
            <p className="font-serif text-charcoal">{booking.service?.name}</p>
            <p className="text-gold font-sans text-xs">${booking.service?.price} · {booking.service?.duration}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 px-5 py-4">
          <User className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase text-muted font-sans mb-0.5">
              Artisan
            </p>
            <p className="font-serif text-charcoal">{booking.artisan?.name}</p>
            <p className="text-muted font-sans text-xs italic">{booking.artisan?.specialty}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 px-5 py-4">
          <Calendar className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase text-muted font-sans mb-0.5">
              Date
            </p>
            <p className="font-serif text-charcoal">{formattedDate}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 px-5 py-4">
          <Clock className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase text-muted font-sans mb-0.5">
              Time
            </p>
            <p className="font-serif text-charcoal">{booking.time}</p>
          </div>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75 }}
        className="text-muted font-sans text-xs mb-8 font-mono tracking-wider"
      >
        Ref: {bookingRef}
      </motion.p>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.85 }}
        onClick={onClose}
        className="font-sans text-xs tracking-[0.3em] uppercase px-10 py-3.5 border border-charcoal text-charcoal hover:bg-charcoal hover:text-white transition-colors duration-300"
      >
        Close
      </motion.button>
    </div>
  )
}
