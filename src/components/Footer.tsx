import { Link } from 'react-router-dom'
import { Home, Mail, Phone, MapPin } from 'lucide-react'
import { Separator } from '@/components/ui/separator'

export default function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <Home className="size-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Rent<span className="text-primary">aro</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Discover premium apartments across the beautiful hill stations of Uttarakhand.
            </p>
            <div className="flex gap-3">
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Instagram</a>
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Twitter</a>
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Facebook</a>
            </div>
          </div>

          {/* Explore */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Explore</h4>
            <ul className="space-y-2">
              {['Nainital', 'Rishikesh', 'Dehradun', 'Mukteshwar', 'Landour', 'Pithoragarh'].map((city) => (
                <li key={city}>
                  <Link
                    to={`/properties?location=${city}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Apartments in {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Hosts */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">For Hosts</h4>
            <ul className="space-y-2">
              {[
                { label: 'List Your Property', to: '/host/register' },
                { label: 'Host Dashboard', to: '/host/dashboard' },
                { label: 'Host Login', to: '/host/login' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4 text-primary shrink-0" />
                Dehradun, Uttarakhand, India
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="size-4 text-primary shrink-0" />
                hello@rentaro.in
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="size-4 text-primary shrink-0" />
                +91 98765 43210
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Rentaro. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
