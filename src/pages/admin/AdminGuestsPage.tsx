import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Users, Calendar, MapPin, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import AdminLayout from '@/components/AdminLayout'
import { supabase, type Profile, type Booking } from '@/lib/supabase'
import { toast } from 'sonner'

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
}

export default function AdminGuestsPage() {
  const [guests, setGuests] = useState<Profile[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const [guestsRes, bookingsRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('*')
        .eq('role', 'guest')
        .order('created_at', { ascending: false }),
      supabase
        .from('bookings')
        .select('*, properties(apartment_name, location)')
        .order('created_at', { ascending: false }),
    ])

    setGuests(guestsRes.data || [])
    setBookings(bookingsRes.data || [])
    setLoading(false)
  }

  const cancelBooking = async (id: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ booking_status: 'cancelled' })
      .eq('id', id)

    if (error) {
      toast.error('Failed to cancel booking')
    } else {
      toast.success('Booking cancelled')
      await loadData()
    }
  }

  return (
    <AdminLayout title="Guest Management">
      <Tabs defaultValue="guests">
        <TabsList className="mb-6">
          <TabsTrigger value="guests">Guests ({guests.length})</TabsTrigger>
          <TabsTrigger value="bookings">All Bookings ({bookings.length})</TabsTrigger>
        </TabsList>

        {/* Guests tab */}
        <TabsContent value="guests">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="size-5 text-primary" />
                Registered Guests
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="space-y-3 p-6">
                  {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
                </div>
              ) : guests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Users className="size-12 text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">No guests registered yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Guest</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {guests.map((guest) => (
                        <TableRow key={guest.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex size-9 items-center justify-center rounded-full bg-purple-100 text-purple-700 font-semibold text-sm shrink-0">
                                {(guest.name || guest.email)[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium">{guest.name || '—'}</p>
                                <p className="text-xs text-muted-foreground">{guest.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{guest.phone || '—'}</TableCell>
                          <TableCell>
                            <Badge className="bg-green-50 text-green-700 border-green-200">{guest.status}</Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {format(new Date(guest.created_at), 'dd MMM yyyy')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bookings tab */}
        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="size-5 text-primary" />
                All Bookings
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="space-y-3 p-6">
                  {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Guest</TableHead>
                        <TableHead>Property</TableHead>
                        <TableHead>Dates</TableHead>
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
                              <p className="font-medium text-sm">{booking.full_name}</p>
                              <p className="text-xs text-muted-foreground">{booking.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm font-medium line-clamp-1">
                              {(booking as any).properties?.apartment_name || '—'}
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
                          <TableCell className="font-medium text-sm">
                            {booking.total_price ? `₹${booking.total_price.toLocaleString('en-IN')}` : '—'}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[booking.booking_status]}`}>
                              {booking.booking_status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            {booking.booking_status !== 'cancelled' && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button size="xs" variant="outline" className="gap-1 text-destructive hover:bg-destructive/10">
                                    <XCircle className="size-3" />
                                    Cancel
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Cancel booking for {booking.full_name}? This cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>No, Keep It</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive text-white hover:bg-destructive/90"
                                      onClick={() => cancelBooking(booking.id)}
                                    >
                                      Cancel Booking
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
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
        </TabsContent>
      </Tabs>
    </AdminLayout>
  )
}
