import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Calendar, MapPin, Phone, Mail, Users, CheckCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import HostLayout from '@/components/HostLayout'
import { supabase, type Booking } from '@/lib/supabase'
import { useAuthStore } from '@/store/auth'
import { toast } from 'sonner'

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
}

export default function HostBookingsPage() {
  const { user } = useAuthStore()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) loadBookings(user.id)
  }, [user])

  const loadBookings = async (hostId: string) => {
    setLoading(true)
    const { data: properties } = await supabase
      .from('properties')
      .select('id')
      .eq('host_id', hostId)

    if (!properties || properties.length === 0) {
      setBookings([])
      setLoading(false)
      return
    }

    const propertyIds = properties.map((p) => p.id)
    const { data } = await supabase
      .from('bookings')
      .select('*, properties(apartment_name, location)')
      .in('property_id', propertyIds)
      .order('created_at', { ascending: false })

    setBookings(data || [])
    setLoading(false)
  }

  const updateStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    const { error } = await supabase
      .from('bookings')
      .update({ booking_status: status })
      .eq('id', id)

    if (error) {
      toast.error('Failed to update booking')
    } else {
      toast.success(`Booking ${status}`)
      await loadBookings(user!.id)
    }
  }

  return (
    <HostLayout title="Bookings">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Bookings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Calendar className="size-12 text-muted-foreground/30 mb-4" />
              <h3 className="font-semibold mb-2">No bookings yet</h3>
              <p className="text-sm text-muted-foreground">
                Bookings will appear here once guests start reserving your properties.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Guests</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.full_name}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                            <Mail className="size-3" />
                            {booking.email}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                            <Phone className="size-3" />
                            {booking.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-sm line-clamp-1">
                          {(booking as any).properties?.apartment_name}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3" />
                          {(booking as any).properties?.location}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <p>{format(new Date(booking.check_in), 'dd MMM yy')}</p>
                        <p className="text-muted-foreground">→ {format(new Date(booking.check_out), 'dd MMM yy')}</p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Users className="size-3" />
                          {booking.guests}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {booking.total_price ? `₹${booking.total_price.toLocaleString('en-IN')}` : '—'}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[booking.booking_status]}`}>
                          {booking.booking_status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {booking.booking_status === 'pending' && (
                          <div className="flex justify-end gap-1">
                            <Button
                              size="xs"
                              className="gap-1 bg-green-600 hover:bg-green-700"
                              onClick={() => updateStatus(booking.id, 'confirmed')}
                            >
                              <CheckCircle className="size-3" />
                              Confirm
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              className="gap-1 text-destructive hover:bg-destructive/10"
                              onClick={() => updateStatus(booking.id, 'cancelled')}
                            >
                              <XCircle className="size-3" />
                              Decline
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </HostLayout>
  )
}
