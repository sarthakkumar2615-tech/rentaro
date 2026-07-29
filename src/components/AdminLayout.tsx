import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Home, LayoutDashboard, Users, UserCheck, Building2, LogOut, Menu, ShieldCheck
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuthStore } from '@/store/auth'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/hosts', icon: UserCheck, label: 'Hosts' },
  { to: '/admin/guests', icon: Users, label: 'Guests' },
  { to: '/admin/properties', icon: Building2, label: 'Properties' },
]

type Props = { children: React.ReactNode; title: string }

export default function AdminLayout({ children, title }: Props) {
  const { user, signOut } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  const NavContent = () => (
    <div className="flex h-full flex-col">
      <div className="p-5 pb-4">
        <Link to="/admin/dashboard" className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <ShieldCheck className="size-4 text-primary-foreground" />
          </div>
          <div>
            <span className="text-lg font-bold">Rentaro</span>
            <p className="text-xs text-muted-foreground leading-none">Admin Panel</p>
          </div>
        </Link>
      </div>

      <Separator />

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              location.pathname === item.to
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            <item.icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <Separator />

      <div className="p-4 space-y-3">
        {user && (
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                {(user.name || user.email)[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user.name || 'Admin'}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="size-4" />
          Sign Out
        </Button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-svh bg-muted/30">
      <aside className="hidden w-56 shrink-0 border-r bg-background lg:block">
        <NavContent />
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur px-4 py-3 lg:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-56 p-0">
                  <NavContent />
                </SheetContent>
              </Sheet>
              <h1 className="text-lg font-semibold">{title}</h1>
            </div>
            <Link
              to="/"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:flex items-center gap-1"
            >
              <Home className="size-3" />
              View Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
