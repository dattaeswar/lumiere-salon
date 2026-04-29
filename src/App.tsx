import { useState } from 'react'
import LandingPage from './components/LandingPage'
import BookingModal from './components/BookingModal'
import AdminPanel from './components/AdminPanel'

export default function App() {
  const [isBookingOpen, setIsBookingOpen] = useState(false)

  if (window.location.pathname === '/admin') {
    return <AdminPanel />
  }

  return (
    <>
      <LandingPage onBookNow={() => setIsBookingOpen(true)} />
      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
    </>
  )
}
