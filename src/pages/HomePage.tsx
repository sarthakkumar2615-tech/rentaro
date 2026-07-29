import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, MapPin, Star, Shield, Clock, CheckCircle2,
  ArrowRight, Building2, Trees, Mountain, Waves
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PropertyCard from '@/components/PropertyCard'
import { supabase, type Property } from '@/lib/supabase'
import { LOCATIONS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function HomePage() {
  const navigate = useNavigate()
  const [location, setLocation] = useState('')
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([])
  const [loadingFeatured, setLoadingFeatured] = useState(true)

  useEffect(() => {
    loadFeatured()
  }, [])

  const loadFeatured = async () => {
    setLoadingFeatured(true)
    const { data } = await supabase
      .from('properties')
      .select('*, property_images(*)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(6)
    setFeaturedProperties(data || [])
    setLoadingFeatured(false)
  }

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (location && location !== 'all') params.set('location', location)
    navigate(`/properties?${params.toString()}`)
  }

  return (
    <div className="min-h-svh flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/20 pb-20 pt-16 md:pt-24">
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-40 -right-40 size-[600px] rounded-full bg-primary/5 blur-3xl" />
            <div className="absolute -bottom-40 -left-40 size-[600px] rounded-full bg-secondary/30 blur-3xl" />
          </div>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <Badge className="mb-6 gap-1.5 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                <Mountain className="size-3" />
                Uttarakhand's #1 Rental Platform
              </Badge>
              <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl lg:text-7xl">
                Find Your Perfect
                <span className="relative ml-3 text-primary">
                  Mountain Home
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-balance leading-relaxed">
                Discover handpicked apartments across Nainital, Rishikesh, Dehradun and more.
                Book your ideal retreat in the Himalayas.
              </p>

              {/* Search box */}
              <div className="mx-auto mt-10 max-w-2xl">
                <div className="flex flex-col gap-3 rounded-2xl bg-background p-3 shadow-xl ring-1 ring-border sm:flex-row">
                  <div className="flex flex-1 items-center gap-2 rounded-xl bg-muted/50 px-4 py-2.5">
                    <MapPin className="size-4 shrink-0 text-primary" />
                    <Select value={location} onValueChange={setLocation}>
                      <SelectTrigger className="flex-1 border-0 bg-transparent shadow-none h-auto p-0 text-sm focus-visible:ring-0 [&>svg]:hidden">
                        <SelectValue placeholder="Where are you going?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Locations</SelectItem>
                        {LOCATIONS.map((loc) => (
                          <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleSearch} className="gap-2 px-6 h-12 rounded-xl text-base font-semibold shadow-none">
                    <Search className="size-4" />
                    Search
                  </Button>
                </div>
              </div>

              {/* Quick location pills */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => navigate(`/properties?location=${loc}`)}
                    className="rounded-full border bg-background px-4 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary hover:bg-primary/5"
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y bg-muted/30 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {[
                { label: 'Happy Guests', value: '2,500+' },
                { label: 'Listed Properties', value: '180+' },
                { label: 'Hill Stations', value: '6' },
                { label: 'Rating', value: '4.9★' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-bold text-primary">{stat.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Apartments */}
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <Badge variant="secondary" className="mb-3 text-primary">Featured</Badge>
                <h2 className="scroll-m-20 text-3xl font-bold tracking-tight">
                  Top Apartments
                </h2>
                <p className="mt-2 text-muted-foreground">Handpicked stays in Uttarakhand</p>
              </div>
              <Button variant="ghost" className="hidden gap-2 sm:flex" onClick={() => navigate('/properties')}>
                View All <ArrowRight className="size-4" />
              </Button>
            </div>

            {loadingFeatured ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            ) : featuredProperties.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredProperties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Building2 className="mx-auto size-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No properties listed yet. Check back soon!</p>
              </div>
            )}

            <div className="mt-8 text-center sm:hidden">
              <Button variant="outline" onClick={() => navigate('/properties')}>
                View All Properties <ArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </div>
        </section>

        {/* Popular Locations */}
        <section className="bg-muted/30 py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <Badge variant="secondary" className="mb-3 text-primary">Destinations</Badge>
              <h2 className="scroll-m-20 text-3xl font-bold tracking-tight">
                Popular Locations
              </h2>
              <p className="mt-2 text-muted-foreground">Explore the gems of Uttarakhand</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {[
                { name: 'Nainital', icon: Waves, desc: 'Lake city in the Kumaon hills', color: 'from-blue-500/20' },
                { name: 'Rishikesh', icon: Mountain, desc: 'Yoga capital of the world', color: 'from-green-500/20' },
                { name: 'Dehradun', icon: Trees, desc: 'Gateway to the Himalayas', color: 'from-emerald-500/20' },
                { name: 'Mukteshwar', icon: Mountain, desc: 'Serene Himalayan retreat', color: 'from-sky-500/20' },
                { name: 'Landour', icon: Trees, desc: 'Charming colonial hill town', color: 'from-teal-500/20' },
                { name: 'Pithoragarh', icon: Mountain, desc: 'Little Kashmir of India', color: 'from-indigo-500/20' },
              ].map((loc) => (
                <button
                  key={loc.name}
                  onClick={() => navigate(`/properties?location=${loc.name}`)}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl p-6 text-left transition-all hover:-translate-y-1 hover:shadow-lg',
                    'bg-gradient-to-br', loc.color, 'to-background border hover:border-primary/30'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10">
                        <loc.icon className="size-5 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg">{loc.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{loc.desc}</p>
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Rentaro */}
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <Badge variant="secondary" className="mb-3 text-primary">Why Us</Badge>
              <h2 className="scroll-m-20 text-3xl font-bold tracking-tight">
                Why Choose Rentaro?
              </h2>
              <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
                We make finding your dream mountain rental simple, safe, and seamless
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: CheckCircle2,
                  title: 'Verified Properties',
                  desc: 'Every property is reviewed and approved by our team before listing.',
                },
                {
                  icon: Shield,
                  title: 'Secure Booking',
                  desc: 'Safe and transparent booking process with clear cancellation policy.',
                },
                {
                  icon: Star,
                  title: 'Top-rated Hosts',
                  desc: 'Connect with trusted, reviewed hosts across Uttarakhand.',
                },
                {
                  icon: Clock,
                  title: '24/7 Support',
                  desc: 'Our team is always here to help you before, during, and after your stay.',
                },
              ].map((item) => (
                <div key={item.title} className="group text-center">
                  <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 transition-all group-hover:bg-primary group-hover:scale-110">
                    <item.icon className="size-6 text-primary transition-colors group-hover:text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-primary/5 py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <Badge variant="secondary" className="mb-3 text-primary">Process</Badge>
              <h2 className="scroll-m-20 text-3xl font-bold tracking-tight">How It Works</h2>
              <p className="mt-2 text-muted-foreground">Book your perfect stay in 3 simple steps</p>
            </div>
            <div className="relative grid gap-8 md:grid-cols-3">
              {/* Connector line */}
              <div className="absolute top-8 left-1/4 right-1/4 hidden h-px bg-gradient-to-r from-primary/30 to-primary/30 md:block" />

              {[
                { step: '01', title: 'Search & Filter', desc: 'Browse verified apartments by location, price, and amenities.' },
                { step: '02', title: 'Book Instantly', desc: 'Fill your details and send a booking request with one click.' },
                { step: '03', title: 'Enjoy Your Stay', desc: 'Get confirmation and check in to your perfect mountain retreat.' },
              ].map((item) => (
                <div key={item.step} className="relative text-center">
                  <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-2xl font-bold shadow-lg">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <Badge variant="secondary" className="mb-3 text-primary">Reviews</Badge>
              <h2 className="scroll-m-20 text-3xl font-bold tracking-tight">What Guests Say</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  name: 'Priya Sharma',
                  location: 'Delhi',
                  rating: 5,
                  text: 'Rented a beautiful apartment in Nainital through Rentaro. The host was incredible and the views were breathtaking. Highly recommend!',
                },
                {
                  name: 'Rahul Verma',
                  location: 'Mumbai',
                  rating: 5,
                  text: 'The Rishikesh apartment exceeded all our expectations. Booking was smooth and hassle-free. Will definitely use Rentaro again.',
                },
                {
                  name: 'Ananya Mishra',
                  location: 'Bangalore',
                  rating: 5,
                  text: 'Found a perfect studio in Mukteshwar for our anniversary. Cozy, clean, and exactly as described. Rentaro made it so easy!',
                },
              ].map((t) => (
                <Card key={t.name} className="p-6">
                  <CardContent className="p-0 space-y-4">
                    <div className="flex gap-0.5">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">"{t.text}"</p>
                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                        {t.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.location}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-muted/30 py-16 md:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <Badge variant="secondary" className="mb-3 text-primary">FAQ</Badge>
              <h2 className="scroll-m-20 text-3xl font-bold tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>
            <Accordion type="single" collapsible className="space-y-3">
              {[
                {
                  q: 'How do I book an apartment on Rentaro?',
                  a: 'Browse our listings, select a property you like, click "Book Now", fill in your details including check-in/out dates, and submit. You\'ll receive a confirmation once the host approves.',
                },
                {
                  q: 'Are all properties verified?',
                  a: 'Yes! Every property listed on Rentaro is reviewed and approved by our admin team before it goes live. We verify property details, images, and host credentials.',
                },
                {
                  q: 'Can I list my own property on Rentaro?',
                  a: 'Absolutely! Register as a host, complete your profile, and submit your property for review. Once approved by our admin team, your listing will be live.',
                },
                {
                  q: 'What locations do you cover?',
                  a: 'Currently we cover 6 popular locations in Uttarakhand: Nainital, Pithoragarh, Rishikesh, Mukteshwar, Dehradun, and Landour. More locations coming soon!',
                },
                {
                  q: 'What is the cancellation policy?',
                  a: 'Cancellation policies vary by property. Each listing clearly states the host\'s cancellation policy. Please review before booking.',
                },
              ].map((item, i) => (
                <AccordionItem
                  key={i}
                  value={`item-${i}`}
                  className="rounded-xl border bg-background px-5"
                >
                  <AccordionTrigger className="hover:no-underline font-medium text-left">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden py-20 bg-primary">
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-20 -right-20 size-80 rounded-full bg-white/5" />
            <div className="absolute -bottom-20 -left-20 size-80 rounded-full bg-white/5" />
          </div>
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-primary-foreground sm:text-4xl">
              Ready for Your Mountain Escape?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80 text-lg">
              Join thousands of happy travellers who've discovered their perfect Uttarakhand retreat with Rentaro.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto gap-2 text-primary font-semibold"
                onClick={() => navigate('/properties')}
              >
                <Search className="size-4" />
                Browse Apartments
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto bg-transparent text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10"
                onClick={() => navigate('/host/register')}
              >
                List Your Property
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
