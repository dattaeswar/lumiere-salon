import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'

interface Props {
  artisanId: string
  date: string
  time: string
  onChange: (date: string, time: string) => void
  onNext: () => void
  onBack: () => void
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

function toYMD(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}
function todayYMD() {
  const t = new Date(); t.setHours(0,0,0,0)
  return toYMD(t.getFullYear(), t.getMonth(), t.getDate())
}

interface Availability {
  availableSlots: string[]
  workingHours: string[]
  bookedSlots: string[]
  dayOff: boolean
}

export default function DateTimeSelection({ artisanId, date, time, onChange, onNext, onBack }: Props) {
  const today = new Date(); today.setHours(0,0,0,0)
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [availability, setAvailability] = useState<Availability | null>(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [slotsError, setSlotsError] = useState(false)

  const maxDate = new Date(today); maxDate.setMonth(maxDate.getMonth() + 3)

  // Fetch available slots whenever date or artisan changes
  useEffect(() => {
    if (!date || !artisanId) { setAvailability(null); return }
    setLoadingSlots(true)
    setAvailability(null)
    setSlotsError(false)
    fetch(`/api/availability?artisanId=${encodeURIComponent(artisanId)}&date=${date}`)
      .then(r => r.json())
      .then((data: Availability) => {
        setAvailability(data)
        if (time && !data.availableSlots.includes(time)) {
          onChange(date, '')
        }
      })
      .catch(() => { setAvailability(null); setSlotsError(true) })
      .finally(() => setLoadingSlots(false))
  }, [date, artisanId]) // eslint-disable-line react-hooks/exhaustive-deps

  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const canGoPrev = viewYear > today.getFullYear() || viewMonth > today.getMonth()
  const canGoNext = new Date(viewYear, viewMonth + 1, 1) <= maxDate

  const prevMonth = () => {
    if (!canGoPrev) return
    viewMonth === 0 ? (setViewYear(y => y - 1), setViewMonth(11)) : setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (!canGoNext) return
    viewMonth === 11 ? (setViewYear(y => y + 1), setViewMonth(0)) : setViewMonth(m => m + 1)
  }

  const handleDayClick = (day: number) => {
    const d = new Date(viewYear, viewMonth, day)
    if (d < today || d > maxDate) return
    const dow = d.getDay()
    if (dow === 0 || dow === 1) return
    onChange(toYMD(viewYear, viewMonth, day), '')
  }

  const cells: (number | null)[] = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-2">Step 3 of 5</p>
        <h2 className="font-serif text-3xl text-charcoal">Choose Date & Time</h2>
        <p className="text-muted font-sans text-xs mt-1">Open Tuesday – Saturday</p>
      </div>

      {/* Calendar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-5">
          <button onClick={prevMonth} disabled={!canGoPrev} className="p-1.5 text-muted hover:text-charcoal disabled:opacity-20 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-serif text-base text-charcoal">{MONTHS[viewMonth]} {viewYear}</span>
          <button onClick={nextMonth} disabled={!canGoNext} className="p-1.5 text-muted hover:text-charcoal disabled:opacity-20 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {DAYS.map(d => (
            <div key={d} className="text-center text-[9px] tracking-wider uppercase text-muted font-sans py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {cells.map((day, idx) => {
            if (!day) return <div key={`e-${idx}`} />
            const d = new Date(viewYear, viewMonth, day)
            const dow = d.getDay()
            const isPast = d < today
            const isClosed = dow === 0 || dow === 1
            const isFuture = d > maxDate
            const isDisabled = isPast || isClosed || isFuture
            const ymd = toYMD(viewYear, viewMonth, day)
            const isSelected = ymd === date
            const isToday = todayYMD() === ymd
            return (
              <button
                key={day}
                onClick={() => handleDayClick(day)}
                disabled={isDisabled}
                className={`
                  aspect-square flex items-center justify-center text-sm font-sans transition-all duration-200
                  ${isSelected ? 'bg-charcoal text-white' : isDisabled ? 'text-border-soft cursor-not-allowed' : 'hover:bg-gold-pale text-charcoal cursor-pointer'}
                  ${isToday && !isSelected ? 'ring-1 ring-gold' : ''}
                `}
              >
                {day}
              </button>
            )
          })}
        </div>
      </div>

      {/* Time slots */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <p className="text-[10px] tracking-[0.4em] uppercase text-muted font-sans">Available Times</p>
          {loadingSlots && <Loader2 className="w-3 h-3 text-gold animate-spin" />}
        </div>

        {!date && (
          <p className="text-muted font-sans text-xs italic">Select a date to see available times</p>
        )}

        {date && loadingSlots && (
          <div className="flex items-center gap-2 text-muted font-sans text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            Checking availability…
          </div>
        )}

        {date && !loadingSlots && slotsError && (
          <div className="border border-red-200 bg-red-50 p-4 text-center">
            <p className="text-red-500 font-sans text-sm">Could not load availability. Check connection and try again.</p>
          </div>
        )}

        {date && !loadingSlots && !slotsError && availability?.dayOff && (
          <div className="border border-border-soft p-4 text-center">
            <p className="text-muted font-sans text-sm">Stylist unavailable on this day.</p>
            <p className="text-muted font-sans text-xs mt-1">Please choose a different date.</p>
          </div>
        )}

        {date && !loadingSlots && !slotsError && availability && !availability.dayOff && availability.workingHours.length === 0 && (
          <div className="border border-border-soft p-4 text-center">
            <p className="text-muted font-sans text-sm">No working hours set for this day.</p>
          </div>
        )}

        {date && !loadingSlots && !slotsError && availability && !availability.dayOff && availability.workingHours.length > 0 && (
          <>
            {availability.availableSlots.length === 0 ? (
              <div className="border border-border-soft p-4 text-center">
                <p className="text-charcoal font-sans text-sm font-medium">Fully booked</p>
                <p className="text-muted font-sans text-xs mt-1">Please choose a different date.</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {availability.workingHours.map(slot => {
                  const isAvailable = availability.availableSlots.includes(slot)
                  const isBooked = availability.bookedSlots.includes(slot)
                  const isChosen = time === slot
                  return (
                    <motion.button
                      key={slot}
                      whileTap={isAvailable ? { scale: 0.97 } : {}}
                      onClick={() => isAvailable && onChange(date, slot)}
                      disabled={!isAvailable}
                      title={isBooked ? 'Already booked' : ''}
                      className={`py-2.5 text-xs font-sans tracking-wide border transition-all duration-200 relative ${
                        isChosen
                          ? 'bg-charcoal text-white border-charcoal'
                          : isBooked
                          ? 'border-border-soft text-border-soft cursor-not-allowed line-through'
                          : 'border-border-soft text-charcoal hover:border-charcoal/50 cursor-pointer'
                      }`}
                    >
                      {slot}
                      {isBooked && (
                        <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-red-400 rounded-full" />
                      )}
                    </motion.button>
                  )
                })}
              </div>
            )}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-charcoal" />
                <span className="text-muted font-sans text-[10px]">Selected</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 border border-border-soft" />
                <span className="text-muted font-sans text-[10px]">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-red-400 rounded-full" />
                <span className="text-muted font-sans text-[10px]">Booked</span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={onBack} className="font-sans text-xs tracking-[0.3em] uppercase text-muted hover:text-charcoal transition-colors">
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={!date || !time}
          className="font-sans text-xs tracking-[0.3em] uppercase px-8 py-3.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-charcoal disabled:hover:text-white"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
