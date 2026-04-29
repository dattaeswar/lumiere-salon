import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { BookingData } from '../types'
import ServiceSelection from './steps/ServiceSelection'
import ArtisanSelection from './steps/ArtisanSelection'
import DateTimeSelection from './steps/DateTimeSelection'
import ClientInfo from './steps/ClientInfo'
import OTPVerification from './steps/OTPVerification'
import BookingConfirmation from './BookingConfirmation'

interface Props {
  isOpen: boolean
  onClose: () => void
}

const STEP_LABELS = ['Service', 'Artisan', 'Schedule', 'Details', 'Verify']

const initialBooking: BookingData = {
  service: null,
  artisan: null,
  date: '',
  time: '',
  clientName: '',
  clientEmail: '',
}

export default function BookingModal({ isOpen, onClose }: Props) {
  const [step, setStep] = useState(1)
  const [booking, setBooking] = useState<BookingData>(initialBooking)
  const [confirmed, setConfirmed] = useState(false)
  const [bookingRef, setBookingRef] = useState('')

  const handleClose = () => {
    onClose()
    setTimeout(() => {
      setStep(1)
      setBooking(initialBooking)
      setConfirmed(false)
      setBookingRef('')
    }, 350)
  }

  const handleConfirmed = (ref: string) => {
    setBookingRef(ref)
    setConfirmed(true)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="relative bg-white w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Header */}
            {!confirmed && (
              <div className="flex-shrink-0 border-b border-border-soft">
                <div className="flex items-center justify-between px-8 py-5">
                  <p className="font-serif text-xl italic text-charcoal">Lumière</p>
                  <button
                    onClick={handleClose}
                    className="text-muted hover:text-charcoal transition-colors p-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Step indicator */}
                <div className="px-8 pb-5">
                  <div className="flex items-center gap-0">
                    {STEP_LABELS.map((label, i) => {
                      const n = i + 1
                      const isActive = n === step
                      const isDone = n < step
                      return (
                        <div key={label} className="flex items-center flex-1 last:flex-none">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-sans font-medium transition-colors duration-300 ${
                                isDone
                                  ? 'bg-charcoal text-white'
                                  : isActive
                                  ? 'bg-gold text-charcoal'
                                  : 'bg-border-soft text-muted'
                              }`}
                            >
                              {isDone ? '✓' : n}
                            </div>
                            <span
                              className={`text-[9px] tracking-wider uppercase font-sans mt-1.5 transition-colors ${
                                isActive ? 'text-charcoal' : 'text-muted'
                              }`}
                            >
                              {label}
                            </span>
                          </div>
                          {i < STEP_LABELS.length - 1 && (
                            <div
                              className={`flex-1 h-px mx-1 mb-5 transition-colors duration-500 ${
                                n < step ? 'bg-charcoal' : 'bg-border-soft'
                              }`}
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {confirmed ? (
                  <motion.div
                    key="confirmed"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <BookingConfirmation
                      booking={booking}
                      bookingRef={bookingRef}
                      onClose={handleClose}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.22, ease: 'easeInOut' }}
                  >
                    {step === 1 && (
                      <ServiceSelection
                        selectedService={booking.service}
                        onSelect={(service) => setBooking((b) => ({ ...b, service }))}
                        onNext={() => setStep(2)}
                      />
                    )}
                    {step === 2 && (
                      <ArtisanSelection
                        selectedArtisan={booking.artisan}
                        onSelect={(artisan) => setBooking((b) => ({ ...b, artisan }))}
                        onNext={() => setStep(3)}
                        onBack={() => setStep(1)}
                      />
                    )}
                    {step === 3 && (
                      <DateTimeSelection
                        artisanId={booking.artisan?.id || ''}
                        date={booking.date}
                        time={booking.time}
                        onChange={(date, time) => setBooking((b) => ({ ...b, date, time }))}
                        onNext={() => setStep(4)}
                        onBack={() => setStep(2)}
                      />
                    )}
                    {step === 4 && (
                      <ClientInfo
                        name={booking.clientName}
                        email={booking.clientEmail}
                        onChange={(clientName, clientEmail) =>
                          setBooking((b) => ({ ...b, clientName, clientEmail }))
                        }
                        onNext={() => setStep(5)}
                        onBack={() => setStep(3)}
                      />
                    )}
                    {step === 5 && (
                      <OTPVerification
                        email={booking.clientEmail}
                        booking={booking}
                        onSuccess={handleConfirmed}
                        onBack={() => setStep(4)}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
