import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, MapPin, Calendar, Users, Mail, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { supabase, type Booking } from '@/lib/supabase'
import { format } from 'date-fns'

export default function BookingConfirmationPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) loadBooking(id)
  }, [id])

  const loadBooking = async (bookingId: string) => {
    const { data } = await supabase
      .from('bookings')
      .select('*, properties(*, property_images(*))')
      .eq('id', bookingId)
      .maybeSingle()
    setBooking(data)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-svh flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Spinner className="size-8 text-primary" />
        </main>
        <Footer />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-svh flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Booking not found</h2>
            <Button onClick={() => navigate('/')}>Go Home</Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const property = booking.properties

  return (
    <div className="min-h-svh flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          {/* Success header */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="size-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {booking.booking_status === 'confirmed' ? 'Booking Confirmed!' : booking.booking_status === 'cancelled' ? 'Booking Cancelled' : 'Booking Requested!'}
            </h1>
            <p className="text-muted-foreground">
              {booking.booking_status === 'confirmed'
                ? 'Your booking has been confirmed. We look forward to hosting you!'
                : booking.booking_status === 'cancelled'
                  ? 'This booking has been cancelled.'
                  : "Your booking request has been submitted. You'll receive a confirmation shortly."}
            </p>
            <Badge
              className={`mt-3 ${
                booking.booking_status === 'confirmed'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : booking.booking_status === 'cancelled'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {booking.booking_status === 'confirmed'
                ? 'Confirmed'
                : booking.booking_status === 'cancelled'
                  ? 'Cancelled'
                  : 'Pending Confirmation'}
            </Badge>
          </div>

          {/* Booking details */}
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg">Booking Details</h2>
                <Badge variant="outline" className="font-mono text-xs">
                  #{id?.slice(0, 8).toUpperCase()}
                </Badge>
              </div>

              <Separator />

              {property && (
                <div className="flex gap-3">
                  <img
                    src={property.property_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=80'}
                    alt={property.apartment_name}
                    className="size-16 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <p className="font-semibold">{property.apartment_name}</p>
                    <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                      <MapPin className="size-3" />
                      {property.location}, Uttarakhand
                    </div>
                  </div>
                </div>
              )}

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="size-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Check-in</p>
                    <p className="font-medium">{format(new Date(booking.check_in), 'PPP')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="size-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Check-out</p>
                    <p className="font-medium">{format(new Date(booking.check_out), 'PPP')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="size-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Guests</p>
                    <p className="font-medium">{booking.guests} guest{booking.guests !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="size-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Confirmation sent to</p>
                    <p className="font-medium text-sm truncate">{booking.email}</p>
                  </div>
                </div>
              </div>

              {booking.total_price && (
                <>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total Amount</span>
                    <span className="text-xl font-bold text-primary">
                      ₹{Math.round(booking.total_price * 1.12).toLocaleString('en-IN')}
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              className="flex-1"
              variant="outline"
              onClick={() => navigate('/properties')}
            >
              Browse More Properties
            </Button>
            <Button
              className="flex-1"
              onClick={() => navigate('/')}
            >
              <Home className="mr-2 size-4" />
              Go Home
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
