import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { UserCheck, Ban, Trash2, Building2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import AdminLayout from '@/components/AdminLayout'
import { supabase, type Profile } from '@/lib/supabase'
import { toast } from 'sonner'

export default function AdminHostsPage() {
  const [hosts, setHosts] = useState<(Profile & { property_count?: number })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHosts()
  }, [])

  const loadHosts = async () => {
    setLoading(true)
    const { data: hostData } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'host')
      .order('created_at', { ascending: false })

    if (hostData) {
      // Get property counts
      const counts = await Promise.all(
        hostData.map(async (h) => {
          const { count } = await supabase
            .from('properties')
            .select('*', { count: 'exact' })
            .eq('host_id', h.id)
          return { ...h, property_count: count || 0 }
        })
      )
      setHosts(counts)
    }
    setLoading(false)
  }

  const updateStatus = async (id: string, status: 'active' | 'suspended') => {
    const { error } = await supabase
      .from('profiles')
      .update({ status })
      .eq('id', id)

    if (error) {
      toast.error('Failed to update host status')
    } else {
      toast.success(`Host ${status}`)
      await loadHosts()
    }
  }

  const deleteHost = async (id: string) => {
    const { error } = await supabase.from('profiles').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete host')
      return
    }
    toast.success('Host permanently deleted')
    await loadHosts()
  }

  return (
    <AdminLayout title="Host Management">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserCheck className="size-5 text-primary" />
            All Hosts ({hosts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
            </div>
          ) : hosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <UserCheck className="size-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">No hosts registered yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Host</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Properties</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hosts.map((host) => (
                    <TableRow key={host.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm shrink-0">
                            {(host.name || host.email)[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">{host.name || '—'}</p>
                            <p className="text-xs text-muted-foreground">{host.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {host.phone || '—'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-sm">
                          <Building2 className="size-3.5 text-muted-foreground" />
                          {host.property_count}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            host.status === 'active'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }
                        >
                          {host.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(host.created_at), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="xs"
                            variant="outline"
                            className="gap-1"
                            onClick={() => updateStatus(host.id, host.status === 'active' ? 'suspended' : 'active')}
                          >
                            <Ban className="size-3" />
                            {host.status === 'active' ? 'Suspend' : 'Activate'}
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="xs" variant="outline" className="text-destructive hover:bg-destructive/10 gap-1">
                                <Trash2 className="size-3" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Host?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete {host.name}'s account and all their properties.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => deleteHost(host.id)}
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
    </AdminLayout>
  )
}
