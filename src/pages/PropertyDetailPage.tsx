import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  MapPin, BedDouble, Bath, Users,
  ArrowLeft, Share2, Heart, Star, CheckCircle2, ChevronLeft, ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { supabase, type Property } from '@/lib/supabase'
import { FURNISHING_LABELS, PLACEHOLDER_IMAGES } from '@/lib/constants'

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImage, setCurrentImage] = useState(0)
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    if (id) loadProperty(id)
  }, [id])

  const loadProperty = async (propertyId: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('properties')
      .select('*, property_images(*), profiles(*)')
      .eq('id', propertyId)
      .eq('status', 'approved')
      .maybeSingle()

    setProperty(data)
    setLoading(false)
  }

  const images =
    property?.property_images && property.property_images.length > 0
      ? property.property_images.map((img) => img.image_url)
      : PLACEHOLDER_IMAGES.slice(0, 3)

  const prevImage = () => setCurrentImage((c) => (c - 1 + images.length) % images.length)
  const nextImage = () => setCurrentImage((c) => (c + 1) % images.length)

  if (loading) {
    return (
      <div className="min-h-svh flex flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <Skeleton className="h-8 w-48 mb-4" />
            <Skeleton className="aspect-[16/9] w-full rounded-2xl mb-8" />
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-32 w-full" />
              </div>
              <Skeleton className="h-80 rounded-xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-svh flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
            <p className="text-muted-foreground mb-6">This listing may have been removed or is no longer available.</p>
            <Button onClick={() => navigate('/properties')}>Browse Properties</Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-svh flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-4" />
              Back to listings
            </button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Share2 className="size-4" />
                Share
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => setLiked((l) => !l)}
              >
                <Heart className={`size-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                {liked ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>

          {/* Image Gallery */}
          <div className="relative mb-8 overflow-hidden rounded-2xl">
            <div className="aspect-[16/9] md:aspect-[21/9]">
              <img
                src={images[currentImage]}
                alt={property.apartment_name}
                className="size-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-background/90 shadow-lg hover:bg-background transition-colors"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-background/90 shadow-lg hover:bg-background transition-colors"
                >
                  <ChevronRight className="size-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImage(i)}
                      className={`size-2 rounded-full transition-all ${i === currentImage ? 'bg-white w-4' : 'bg-white/60'}`}
                    />
                  ))}
                </div>
              </>
            )}
            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="absolute bottom-4 right-4 flex gap-2">
                {images.slice(0, 4).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`hidden md:block size-14 overflow-hidden rounded-lg border-2 transition-all ${i === currentImage ? 'border-white' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main info */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div>
                <div className="flex flex-wrap items-start gap-3 mb-3">
                  <Badge variant="secondary" className="text-primary">
                    {property.category.charAt(0).toUpperCase() + property.category.slice(1)}
                  </Badge>
                  <Badge variant="secondary">{FURNISHING_LABELS[property.furnishing]}</Badge>
                  <Badge className="bg-green-50 text-green-700 border-green-200">Available</Badge>
                </div>
                <h1 className="scroll-m-20 text-3xl font-bold tracking-tight">
                  {property.apartment_name}
                </h1>
                <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                  <MapPin className="size-4 shrink-0 text-primary" />
                  <span>{property.location}, Uttarakhand, India</span>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: BedDouble, label: 'Bedrooms', value: property.bedrooms },
                  { icon: Bath, label: 'Bathrooms', value: property.bathrooms },
                  { icon: Users, label: 'Max Guests', value: property.max_guests },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border bg-muted/30 p-4 text-center">
                    <stat.icon className="mx-auto mb-2 size-5 text-primary" />
                    <p className="text-xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Description */}
              <div>
                <h2 className="text-xl font-semibold mb-3">About This Apartment</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {property.description || 'No description provided.'}
                </p>
              </div>

              <Separator />

              {/* Amenities */}
              {property.amenities && property.amenities.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4">Amenities</h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {property.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="size-4 shrink-0 text-primary" />
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Location */}
              <div>
                <h2 className="text-xl font-semibold mb-3">Location</h2>
                <div className="rounded-xl overflow-hidden border">
                  <div className="flex items-center gap-3 p-4 bg-muted/30">
                    <MapPin className="size-5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">{property.location}</p>
                      <p className="text-sm text-muted-foreground">Uttarakhand, India</p>
                    </div>
                  </div>
                  <div className="h-48 bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center text-muted-foreground text-sm">
                    Map view — {property.location}, Uttarakhand
                  </div>
                </div>
              </div>

              {/* Host */}
              {property.profiles && (
                <div className="rounded-xl border p-5">
                  <h2 className="text-lg font-semibold mb-4">Hosted by</h2>
                  <div className="flex items-center gap-4">
                    <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                      {(property.profiles.name || property.profiles.email)[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{property.profiles.name || 'Host'}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-sm text-muted-foreground">Verified Host</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Booking sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl border bg-background p-6 shadow-sm">
                <div className="mb-4">
                  <span className="text-3xl font-bold text-primary">
                    ₹{property.rent.toLocaleString('en-IN')}
                  </span>
                  <span className="text-muted-foreground">/night</span>
                </div>

                <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  <span>4.9 · 24 reviews</span>
                </div>

                <div className="space-y-3 mb-6 text-sm">
                  {[
                    `${property.bedrooms} ${property.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}`,
                    `${property.bathrooms} ${property.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}`,
                    FURNISHING_LABELS[property.furnishing],
                    `Up to ${property.max_guests} guests`,
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-muted-foreground">
                      <CheckCircle2 className="size-3.5 text-primary shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full h-12 text-base font-semibold"
                  onClick={() => navigate(`/book/${property.id}`)}
                >
                  Book Now
                </Button>

                <p className="mt-3 text-center text-xs text-muted-foreground">
                  You won't be charged yet
                </p>

                <Separator className="my-4" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>₹{property.rent.toLocaleString('en-IN')} × 1 night</span>
                    <span>₹{property.rent.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Service fee</span>
                    <span>₹{Math.round(property.rent * 0.12).toLocaleString('en-IN')}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>₹{Math.round(property.rent * 1.12).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
