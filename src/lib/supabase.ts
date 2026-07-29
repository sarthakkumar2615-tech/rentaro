import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Profile = {
  id: string
  name: string
  email: string
  role: 'guest' | 'host' | 'admin'
  phone: string | null
  avatar_url: string | null
  status: 'active' | 'suspended'
  created_at: string
  updated_at: string
}

export type Property = {
  id: string
  host_id: string
  apartment_name: string
  description: string
  location: string
  rent: number
  bedrooms: number
  bathrooms: number
  furnishing: 'fully' | 'semi' | 'unfurnished'
  amenities: string[]
  status: 'pending' | 'approved' | 'rejected' | 'deleted'
  category: string
  max_guests: number
  created_at: string
  updated_at: string
  property_images?: PropertyImage[]
  profiles?: Profile
}

export type PropertyImage = {
  id: string
  property_id: string
  image_url: string
  is_primary: boolean
  created_at: string
}

export type Booking = {
  id: string
  guest_id: string | null
  property_id: string
  full_name: string
  email: string
  phone: string
  check_in: string
  check_out: string
  guests: number
  special_requests: string | null
  booking_status: 'pending' | 'confirmed' | 'cancelled'
  total_price: number | null
  created_at: string
  updated_at: string
  properties?: Property
  profiles?: Profile
}
