import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import {
  Building2, CheckCircle2, XCircle, Trash2, Eye, MapPin, BedDouble, Bath
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import AdminLayout from '@/components/AdminLayout'
import { supabase, type Property } from '@/lib/supabase'
import { PLACEHOLDER_IMAGES } from '@/lib/constants'
import { toast } from 'sonner'

const statusStyles: Record<string, string> = {
  approved: 'bg-green-50 text-green-700 border-green-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  deleted: 'bg-gray-50 text-gray-500 border-gray-200',
}

export default function AdminPropertiesPage() {
  const navigate = useNavigate()
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('pending')

  useEffect(() => {
    loadProperties()
  }, [])

  const loadProperties = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('properties')
      .select('*, property_images(*), profiles(name, email)')
      .order('created_at', { ascending: false })

    setProperties(data || [])
    setLoading(false)
  }

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    const { error } = await supabase
      .from('properties')
      .update({ status })
      .eq('id', id)

    if (error) {
      toast.error('Failed to update property')
    } else {
      toast.success(`Property ${status}`)
      await loadProperties()
    }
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
    toast.success('Property permanently deleted')
    await loadProperties()
  }

  const filtered = {
    pending: properties.filter((p) => p.status === 'pending'),
    approved: properties.filter((p) => p.status === 'approved'),
    rejected: properties.filter((p) => p.status === 'rejected'),
  }

  const PropertyTable = ({ items }: { items: Property[] }) => (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Property</TableHead>
            <TableHead>Host</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Rent/Night</TableHead>
            <TableHead>Rooms</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((p) => (
            <TableRow key={p.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <img
                    src={p.property_images?.[0]?.image_url || PLACEHOLDER_IMAGES[0]}
                    alt=""
                    className="size-10 rounded-lg object-cover shrink-0"
                  />
                  <span className="font-medium text-sm line-clamp-1 max-w-[160px]">
                    {p.apartment_name}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-sm">
                <p className="text-sm">{(p as any).profiles?.name || '—'}</p>
                <p className="text-xs text-muted-foreground">{(p as any).profiles?.email}</p>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="size-3" />
                  {p.location}
                </div>
              </TableCell>
              <TableCell className="font-medium text-sm">₹{p.rent.toLocaleString('en-IN')}</TableCell>
              <TableCell className="text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="flex items-center gap-1"><BedDouble className="size-3" />{p.bedrooms}</span>
                  <span className="flex items-center gap-1"><Bath className="size-3" />{p.bathrooms}</span>
                </div>
              </TableCell>
              <TableCell>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[p.status]}`}>
                  {p.status}
                </span>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {format(new Date(p.created_at), 'dd MMM yy')}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {p.status === 'approved' && (
                    <Button size="xs" variant="outline" onClick={() => navigate(`/property/${p.id}`)}>
                      <Eye className="size-3" />
                    </Button>
                  )}
                  {p.status === 'pending' && (
                    <>
                      <Button
                        size="xs"
                        className="gap-1 bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => updateStatus(p.id, 'approved')}
                      >
                        <CheckCircle2 className="size-3" />
                        Approve
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        className="gap-1 text-destructive hover:bg-destructive/10"
                        onClick={() => updateStatus(p.id, 'rejected')}
                      >
                        <XCircle className="size-3" />
                        Reject
                      </Button>
                    </>
                  )}
                  {p.status === 'rejected' && (
                    <Button
                      size="xs"
                      className="gap-1 bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => updateStatus(p.id, 'approved')}
                    >
                      <CheckCircle2 className="size-3" />
                      Approve
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="xs" variant="outline" className="text-destructive hover:bg-destructive/10">
                        <Trash2 className="size-3" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Property?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Permanently remove "{p.apartment_name}"? This cannot be undone.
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
  )

  return (
    <AdminLayout title="Property Management">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="pending" className="gap-2">
            Pending
            {filtered.pending.length > 0 && (
              <Badge className="size-5 rounded-full p-0 flex items-center justify-center bg-amber-500 text-white text-xs">
                {filtered.pending.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved">Approved ({filtered.approved.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({filtered.rejected.length})</TabsTrigger>
        </TabsList>

        {(['pending', 'approved', 'rejected'] as const).map((status) => (
          <TabsContent key={status} value={status}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="size-5 text-primary" />
                  {status.charAt(0).toUpperCase() + status.slice(1)} Properties ({filtered[status].length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="space-y-3 p-6">
                    {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
                  </div>
                ) : filtered[status].length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Building2 className="size-12 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">No {status} properties</p>
                  </div>
                ) : (
                  <PropertyTable items={filtered[status]} />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </AdminLayout>
  )
}
