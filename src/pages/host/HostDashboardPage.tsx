import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Building2, Calendar, TrendingUp, Eye, Edit, Trash2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import HostLayout from '@/components/HostLayout'
import { supabase, type Property } from '@/lib/supabase'
import { useAuthStore } from '@/store/auth'
import { PROPERTY_STATUS_LABELS, PLACEHOLDER_IMAGES } from '@/lib/constants'
import { toast } from 'sonner'

const statusVariant: Record<string, string> = {
  approved: 'bg-green-50 text-green-700 border-green-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  deleted: 'bg-gray-50 text-gray-500 border-gray-200',
}

export default function HostDashboardPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [properties, setProperties] = useState<Property[]>([])
  const [bookingCount, setBookingCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      loadData(user.id)
    }
  }, [user])

  const loadData = async (hostId: string) => {
    setLoading(true)
    const [propsRes, bookingsRes] = await Promise.all([
      supabase
        .from('properties')
        .select('*, property_images(*)')
        .eq('host_id', hostId)
        .order('created_at', { ascending: false }),
      supabase
        .from('bookings')
        .select('id', { count: 'exact' })
        .in(
          'property_id',
          (await supabase.from('properties').select('id').eq('host_id', hostId)).data?.map((p) => p.id) || []
        ),
    ])

    setProperties(propsRes.data || [])
    setBookingCount(bookingsRes.count || 0)
    setLoading(false)
  }

  const deleteProperty = async (id: string) => {
    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Failed to delete property')
      return
    }
    toast.success('Property deleted')
    await loadData(user!.id)
  }

  const approved = properties.filter((p) => p.status === 'approved').length
  const pending = properties.filter((p) => p.status === 'pending').length

  return (
    <HostLayout title="Dashboard">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {[
          { label: 'Total Properties', value: properties.length, icon: Building2, color: 'text-blue-600 bg-blue-50' },
          { label: 'Approved', value: approved, icon: TrendingUp, color: 'text-green-600 bg-green-50' },
          { label: 'Pending Review', value: pending, icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Total Bookings', value: bookingCount, icon: Calendar, color: 'text-purple-600 bg-purple-50' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`flex size-10 items-center justify-center rounded-xl ${stat.color}`}>
                  <stat.icon className="size-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Properties table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-lg">My Properties</CardTitle>
          <Button size="sm" onClick={() => navigate('/host/add-property')}>
            <Plus className="size-4 mr-2" />
            Add Property
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Building2 className="size-12 text-muted-foreground/30 mb-4" />
              <h3 className="font-semibold mb-2">No properties yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add your first apartment to start receiving bookings
              </p>
              <Button onClick={() => navigate('/host/add-property')}>
                <Plus className="mr-2 size-4" />
                Add Your First Property
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Rent/Night</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {properties.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={p.property_images?.[0]?.image_url || PLACEHOLDER_IMAGES[0]}
                            alt=""
                            className="size-10 rounded-lg object-cover shrink-0"
                          />
                          <span className="font-medium line-clamp-1 max-w-[180px]">
                            {p.apartment_name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{p.location}</TableCell>
                      <TableCell className="font-medium">₹{p.rent.toLocaleString('en-IN')}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusVariant[p.status]}`}>
                          {PROPERTY_STATUS_LABELS[p.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {p.status === 'approved' && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => navigate(`/property/${p.id}`)}
                            >
                              <Eye className="size-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => navigate(`/host/edit-property/${p.id}`)}
                          >
                            <Edit className="size-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="size-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Property?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will remove "{p.apartment_name}" from listings. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => deleteProperty(p.id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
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
