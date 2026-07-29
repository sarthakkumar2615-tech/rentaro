import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PropertyCard from '@/components/PropertyCard'
import { supabase, type Property } from '@/lib/supabase'
import { LOCATIONS } from '@/lib/constants'

export default function PropertiesPage() {
  const [searchParams] = useSearchParams()
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)

  // Filters
  const [location, setLocation] = useState(searchParams.get('location') || 'all')
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || 'any')
  const [maxPrice, setMaxPrice] = useState(200000)
  const [search, setSearch] = useState(searchParams.get('q') || '')

  useEffect(() => {
    loadProperties()
  }, [location, bedrooms, maxPrice])

  const loadProperties = async () => {
    setLoading(true)
    let query = supabase
      .from('properties')
      .select('*, property_images(*)')
      .eq('status', 'approved')
      .lte('rent', maxPrice)
      .order('created_at', { ascending: false })

    if (location && location !== 'all') {
      query = query.eq('location', location)
    }
    if (bedrooms && bedrooms !== 'any') {
      query = query.eq('bedrooms', parseInt(bedrooms))
    }

    const { data } = await query
    let result = data || []

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (p) =>
          p.apartment_name.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
    }

    setProperties(result)
    setLoading(false)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadProperties()
  }

  const clearFilters = () => {
    setLocation('all')
    setBedrooms('any')
    setMaxPrice(200000)
    setSearch('')
  }

  const activeFilterCount = [
    location !== 'all',
    bedrooms !== 'any',
    maxPrice < 200000,
  ].filter(Boolean).length

  const FilterPanel = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-sm font-medium">Location</Label>
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger>
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {LOCATIONS.map((loc) => (
              <SelectItem key={loc} value={loc}>{loc}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <div className="space-y-3">
        <Label className="text-sm font-medium">Max Price per Night</Label>
        <div className="px-1">
          <Slider
            min={1000}
            max={200000}
            step={1000}
            value={[maxPrice]}
            onValueChange={([v]) => setMaxPrice(v)}
          />
        </div>
        <p className="text-sm text-muted-foreground text-right">
          Up to ₹{maxPrice.toLocaleString('en-IN')}
        </p>
      </div>

      <Separator />

      <div className="space-y-2">
        <Label className="text-sm font-medium">Bedrooms</Label>
        <Select value={bedrooms} onValueChange={setBedrooms}>
          <SelectTrigger>
            <SelectValue placeholder="Any" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="1">1 Bedroom</SelectItem>
            <SelectItem value="2">2 Bedrooms</SelectItem>
            <SelectItem value="3">3 Bedrooms</SelectItem>
            <SelectItem value="4">4+ Bedrooms</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {activeFilterCount > 0 && (
        <>
          <Separator />
          <Button variant="outline" className="w-full" onClick={clearFilters}>
            <X className="size-4 mr-2" />
            Clear Filters
          </Button>
        </>
      )}
    </div>
  )

  return (
    <div className="min-h-svh flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <div className="border-b bg-muted/30 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Browse Apartments</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {loading ? 'Searching...' : `${properties.length} properties found`}
                  {location && location !== 'all' && ` in ${location}`}
                </p>
              </div>

              {/* Search */}
              <form onSubmit={handleSearchSubmit} className="flex gap-2 sm:w-80">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search apartments..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Button type="submit" size="icon" variant="outline">
                  <Search className="size-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {/* Desktop sidebar filters */}
            <aside className="hidden w-64 shrink-0 lg:block">
              <div className="sticky top-24 rounded-xl border bg-background p-5">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold flex items-center gap-2">
                    <SlidersHorizontal className="size-4 text-primary" />
                    Filters
                  </h3>
                  {activeFilterCount > 0 && (
                    <Badge className="bg-primary text-primary-foreground">{activeFilterCount}</Badge>
                  )}
                </div>
                <FilterPanel />
              </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              {/* Mobile filter button */}
              <div className="mb-4 flex items-center justify-between lg:hidden">
                <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <SlidersHorizontal className="size-4" />
                      Filters
                      {activeFilterCount > 0 && (
                        <Badge className="size-5 rounded-full p-0 flex items-center justify-center bg-primary text-primary-foreground text-xs">
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-72">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <FilterPanel />
                    </div>
                  </SheetContent>
                </Sheet>

                {/* Active filter chips */}
                <div className="flex gap-2 flex-wrap">
                  {location !== 'all' && (
                    <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setLocation('all')}>
                      {location} <X className="size-3" />
                    </Badge>
                  )}
                  {bedrooms !== 'any' && (
                    <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setBedrooms('any')}>
                      {bedrooms} bed <X className="size-3" />
                    </Badge>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />
                  ))}
                </div>
              ) : properties.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <Building2 className="size-16 text-muted-foreground/30 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No apartments found</h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your filters or search in a different location.
                  </p>
                  <Button onClick={clearFilters}>Clear Filters</Button>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {properties.map((p) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
