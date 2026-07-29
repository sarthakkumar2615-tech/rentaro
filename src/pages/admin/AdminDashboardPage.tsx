import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, UserCheck, Building2, Clock, Calendar, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabase'

type Stats = {
  totalHosts: number
  totalGuests: number
  totalProperties: number
  pendingApprovals: number
  activeBookings: number
}

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats>({
    totalHosts: 0,
    totalGuests: 0,
    totalProperties: 0,
    pendingApprovals: 0,
    activeBookings: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    setLoading(true)
    const [hostsRes, guestsRes, propsRes, pendingRes, bookingsRes] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact' }).eq('role', 'host'),
      supabase.from('profiles').select('*', { count: 'exact' }).eq('role', 'guest'),
      supabase.from('properties').select('*', { count: 'exact' }),
      supabase.from('properties').select('*', { count: 'exact' }).eq('status', 'pending'),
      supabase.from('bookings').select('*', { count: 'exact' }).eq('booking_status', 'confirmed'),
    ])

    setStats({
      totalHosts: hostsRes.count || 0,
      totalGuests: guestsRes.count || 0,
      totalProperties: propsRes.count || 0,
      pendingApprovals: pendingRes.count || 0,
      activeBookings: bookingsRes.count || 0,
    })
    setLoading(false)
  }

  const statCards = [
    { label: 'Total Hosts', value: stats.totalHosts, icon: UserCheck, color: 'text-blue-600 bg-blue-50', to: '/admin/hosts' },
    { label: 'Total Guests', value: stats.totalGuests, icon: Users, color: 'text-purple-600 bg-purple-50', to: '/admin/guests' },
    { label: 'Total Properties', value: stats.totalProperties, icon: Building2, color: 'text-green-600 bg-green-50', to: '/admin/properties' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, icon: Clock, color: 'text-amber-600 bg-amber-50', to: '/admin/properties' },
    { label: 'Active Bookings', value: stats.activeBookings, icon: Calendar, color: 'text-teal-600 bg-teal-50', to: '/admin/guests' },
  ]

  return (
    <AdminLayout title="Dashboard">
      {/* Welcome */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold">Welcome back, Admin</h2>
        <p className="text-muted-foreground mt-1">Here's what's happening on Rentaro today</p>
        {stats.pendingApprovals > 0 && (
          <div className="mt-3 flex items-center gap-2 text-sm">
            <Badge className="bg-amber-50 text-amber-700 border-amber-200 gap-1">
              <Clock className="size-3" />
              {stats.pendingApprovals} propert{stats.pendingApprovals !== 1 ? 'ies' : 'y'} pending approval
            </Badge>
            <Button variant="link" size="sm" className="p-0 h-auto text-primary" onClick={() => navigate('/admin/properties')}>
              Review now →
            </Button>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        {statCards.map((stat) => (
          <Card
            key={stat.label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(stat.to)}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">
                    {loading ? '—' : stat.value}
                  </p>
                </div>
                <div className={`flex size-9 items-center justify-center rounded-xl ${stat.color}`}>
                  <stat.icon className="size-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Navigation cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Host Section Card */}
        <Card
          className="group cursor-pointer hover:shadow-lg transition-all hover:border-primary/30 overflow-hidden"
          onClick={() => navigate('/admin/hosts')}
        >
          <CardContent className="p-0">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
                  <UserCheck className="size-7" />
                </div>
                <ArrowRight className="size-5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-xl font-bold mb-2">Host Management</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Approve, suspend, or manage host accounts. View host profiles and their property listings.
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary">Approve Hosts</Badge>
                <Badge variant="secondary">View Properties</Badge>
                <Badge variant="secondary">Suspend</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Guest Section Card */}
        <Card
          className="group cursor-pointer hover:shadow-lg transition-all hover:border-primary/30 overflow-hidden"
          onClick={() => navigate('/admin/guests')}
        >
          <CardContent className="p-0">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg">
                  <Users className="size-7" />
                </div>
                <ArrowRight className="size-5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-xl font-bold mb-2">Guest Management</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                View all guest accounts, booking history, and manage or cancel reservations.
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary">View Guests</Badge>
                <Badge variant="secondary">Booking History</Badge>
                <Badge variant="secondary">Cancel Booking</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Properties Card */}
        <Card
          className="group cursor-pointer hover:shadow-lg transition-all hover:border-primary/30 overflow-hidden md:col-span-2"
          onClick={() => navigate('/admin/properties')}
        >
          <CardContent className="p-0">
            <div className="bg-gradient-to-br from-green-50 to-green-100/50 p-8">
              <div className="flex items-start justify-between mb-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-green-600 text-white shadow-lg">
                  <Building2 className="size-7" />
                </div>
                <div className="flex items-center gap-2">
                  {stats.pendingApprovals > 0 && (
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200">
                      {stats.pendingApprovals} pending
                    </Badge>
                  )}
                  <ArrowRight className="size-5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">Property Management</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Review and approve property listings, reject or delete apartments, and edit property details.
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary">Approve Listings</Badge>
                <Badge variant="secondary">Reject Properties</Badge>
                <Badge variant="secondary">Edit Details</Badge>
                <Badge variant="secondary">Delete</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
