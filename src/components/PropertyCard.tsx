import { Link } from 'react-router-dom'
import { MapPin, BedDouble, Bath, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Property } from '@/lib/supabase'
import { PLACEHOLDER_IMAGES } from '@/lib/constants'

type Props = {
  property: Property
}

export default function PropertyCard({ property }: Props) {
  const primaryImage =
    property.property_images?.find((img) => img.is_primary)?.image_url ||
    property.property_images?.[0]?.image_url ||
    PLACEHOLDER_IMAGES[0]

  return (
    <Card className="group overflow-hidden border hover:shadow-lg transition-all duration-300 p-0 gap-0">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={primaryImage}
          alt={property.apartment_name}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <Badge
          className="absolute top-3 left-3 bg-primary text-primary-foreground"
        >
          ₹{property.rent.toLocaleString('en-IN')}/night
        </Badge>
      </div>

      {/* Content */}
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-base leading-snug line-clamp-1 group-hover:text-primary transition-colors">
              {property.apartment_name}
            </h3>
            <div className="flex items-center gap-1 mt-1 text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-primary" />
              <span className="text-sm">{property.location}, Uttarakhand</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <BedDouble className="size-3.5 text-primary" />
              {property.bedrooms} {property.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
            </span>
            <span className="flex items-center gap-1.5">
              <Bath className="size-3.5 text-primary" />
              {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
            </span>
          </div>

          <Button asChild className="w-full gap-2" size="sm">
            <Link to={`/property/${property.id}`}>
              View Details
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
