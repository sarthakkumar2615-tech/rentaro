export const LOCATIONS = [
  'Nainital',
  'Pithoragarh',
  'Rishikesh',
  'Mukteshwar',
  'Dehradun',
  'Landour',
] as const

export type Location = typeof LOCATIONS[number]

export const AMENITIES = [
  'WiFi',
  'Air Conditioning',
  'Parking',
  'Kitchen',
  'Washing Machine',
  'Hot Water',
  'TV',
  'Power Backup',
  'Mountain View',
  'Garden',
  'Swimming Pool',
  'Gym',
  'Security',
  'Lift',
  'Balcony',
  'Pet Friendly',
  'Breakfast Included',
  'Bonfire Area',
]

export const FURNISHING_LABELS = {
  fully: 'Fully Furnished',
  semi: 'Semi Furnished',
  unfurnished: 'Unfurnished',
} as const

export const BOOKING_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
} as const

export const PROPERTY_STATUS_LABELS = {
  pending: 'Pending Approval',
  approved: 'Approved',
  rejected: 'Rejected',
  deleted: 'Deleted',
} as const

export const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
  'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
  'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80',
]
