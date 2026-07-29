import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, differenceInDays, addDays } from 'date-fns'
import { CalendarIcon, ArrowLeft, MapPin, BedDouble, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { supabase, type Property } from '@/lib/supabase'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const schema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  check_in: z.date(),
  check_out: z.date(),
  guests: z.coerce.number().min(1).max(20),
  special_requests: z.string().optional(),
}).refine(
  (data) => data.check_out > data.check_in,
  { message: 'Check-out must be after check-in', path: ['check_out'] }
)

type BookingForm = z.infer<typeof schema>

export default function BookingPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const { control, handleSubmit, watch, formState: { errors } } = useForm<BookingForm>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      full_name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      guests: 1,
      check_in: addDays(new Date(), 1),
      check_out: addDays(new Date(), 2),
    },
  })

  const checkIn = watch('check_in')
  const checkOut = watch('check_out')
  const nights = checkIn && checkOut ? Math.max(1, differenceInDays(checkOut, checkIn)) : 1
  const totalPrice = property ? property.rent * nights : 0

  useEffect(() => {
    if (id) loadProperty(id)
  }, [id])

  const loadProperty = async (propertyId: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('properties')
      .select('*, property_images(*)')
      .eq('id', propertyId)
      .eq('status', 'approved')
      .maybeSingle()
    setProperty(data)
    setLoading(false)
  }

  const onSubmit = async (data: BookingForm) => {
    if (!property) return
    setSubmitting(true)

    let bookingId: string | null = null
    try {
      const { data: booking, error } = await supabase
        .from('bookings')
        .insert({
          guest_id: user?.id || null,
          property_id: property.id,
          full_name: data.full_name,
          email: data.email,
          phone: data.phone,
          check_in: format(data.check_in, 'yyyy-MM-dd'),
          check_out: format(data.check_out, 'yyyy-MM-dd'),
          guests: data.guests,
          special_requests: data.special_requests || null,
          total_price: totalPrice,
          booking_status: 'confirmed',
        })
        .select()

      if (error) throw error
      if (!booking || booking.length === 0) throw new Error('No booking returned')

      bookingId = booking[0].id
    } catch (err) {
      toast.error('Failed to submit booking. Please try again.')
      setSubmitting(false)
      return
    }

    // Only navigate after confirmed DB save — no retry loop
    toast.success('Booking submitted successfully!')
    setSubmitting(false)
    navigate(`/booking-confirmation/${bookingId}`, { replace: true })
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

  if (!property) {
    return (
      <div className="min-h-svh flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Property not found</h2>
            <Button onClick={() => navigate('/properties')}>Browse Properties</Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const primaryImage = property.property_images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80'

  return (
    <div className="min-h-svh flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(`/property/${id}`)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to property
          </button>

          <h1 className="text-2xl font-bold mb-8">Complete Your Booking</h1>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Your Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Controller
                      name="full_name"
                      control={control}
                      render={({ field }) => (
                        <Input id="full_name" placeholder="John Doe" {...field} />
                      )}
                    />
                    {errors.full_name && (
                      <p className="text-sm text-destructive">{errors.full_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <Input id="email" type="email" placeholder="john@example.com" {...field} />
                      )}
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Mobile Number *</Label>
                    <Controller
                      name="phone"
                      control={control}
                      render={({ field }) => (
                        <Input id="phone" placeholder="+91 98765 43210" {...field} />
                      )}
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive">{errors.phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guests">Number of Guests *</Label>
                    <Controller
                      name="guests"
                      control={control}
                      render={({ field }) => (
                        <Input id="guests" type="number" min={1} max={property.max_guests} {...field} />
                      )}
                    />
                    {errors.guests && (
                      <p className="text-sm text-destructive">{errors.guests.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground">Max {property.max_guests} guests</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Stay Dates</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Check-in Date *</Label>
                      <Controller
                        name="check_in"
                        control={control}
                        render={({ field }) => (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  'w-full justify-start text-left font-normal',
                                  !field.value && 'text-muted-foreground'
                                )}
                              >
                                <CalendarIcon className="mr-2 size-4" />
                                {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date < new Date()}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        )}
                      />
                      {errors.check_in && (
                        <p className="text-sm text-destructive">{errors.check_in.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Check-out Date *</Label>
                      <Controller
                        name="check_out"
                        control={control}
                        render={({ field }) => (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  'w-full justify-start text-left font-normal',
                                  !field.value && 'text-muted-foreground'
                                )}
                              >
                                <CalendarIcon className="mr-2 size-4" />
                                {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date <= (checkIn || new Date())}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        )}
                      />
                      {errors.check_out && (
                        <p className="text-sm text-destructive">{errors.check_out.message}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Special Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <Controller
                    name="special_requests"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        placeholder="Any special requests or notes for the host..."
                        className="min-h-[100px] resize-none"
                        {...field}
                      />
                    )}
                  />
                </CardContent>
              </Card>

              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={submitting}>
                {submitting ? (
                  <><Spinner className="mr-2 size-4" />Submitting...</>
                ) : (
                  `Confirm Booking · ₹${totalPrice.toLocaleString('en-IN')}`
                )}
              </Button>
            </form>

            {/* Summary */}
            <div>
              <Card className="sticky top-24">
                <CardContent className="p-5">
                  <div className="flex gap-4 mb-5">
                    <img
                      src={primaryImage}
                      alt={property.apartment_name}
                      className="size-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-semibold line-clamp-2">{property.apartment_name}</h3>
                      <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                        <MapPin className="size-3 shrink-0" />
                        {property.location}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <BedDouble className="size-3" /> {property.bedrooms}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="size-3" /> {property.max_guests} max
                        </span>
                      </div>
                    </div>
                  </div>

                  <Separator className="mb-4" />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        ₹{property.rent.toLocaleString('en-IN')} × {nights} night{nights !== 1 ? 's' : ''}
                      </span>
                      <span>₹{(property.rent * nights).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service fee (12%)</span>
                      <span>₹{Math.round(totalPrice * 0.12).toLocaleString('en-IN')}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-base">
                      <span>Total</span>
                      <span className="text-primary">₹{Math.round(totalPrice * 1.12).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                    Your booking is confirmed immediately upon submission. No advance charge required.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
