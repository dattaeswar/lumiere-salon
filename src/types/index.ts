export interface Service {
  id: string
  name: string
  price: number
  duration: string
  description: string
  category: string
  icon: string
}

export interface Artisan {
  id: string
  name: string
  specialty: string
  bio: string
  initials: string
  imageUrl: string
}

export interface BookingData {
  service: Service | null
  artisan: Artisan | null
  date: string
  time: string
  clientName: string
  clientEmail: string
}
