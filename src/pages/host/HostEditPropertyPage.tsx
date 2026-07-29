import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import HostLayout from '@/components/HostLayout'
import PropertyForm, { type PropertyFormData } from '@/components/PropertyForm'
import { supabase, type Property } from '@/lib/supabase'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'

export default function HostEditPropertyPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (id) loadProperty(id)
  }, [id])

  const loadProperty = async (propertyId: string) => {
    const { data } = await supabase
      .from('properties')
      .select('*, property_images(*)')
      .eq('id', propertyId)
      .maybeSingle()
    setProperty(data)
    setLoading(false)
  }

  const onSubmit = async (data: PropertyFormData) => {
    if (!property) return
    setSubmitting(true)

    try {
      const { error } = await supabase
        .from('properties')
        .update({
          apartment_name: data.apartment_name,
          description: data.description,
          location: data.location,
          rent: data.rent,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          furnishing: data.furnishing,
          max_guests: data.max_guests,
          amenities: data.amenities,
          status: 'pending',
        })
        .eq('id', property.id)

      if (error) throw error

      // Replace images
      await supabase.from('property_images').delete().eq('property_id', property.id)
      if (data.image_urls.length > 0) {
        const images = data.image_urls.map((url, idx) => ({
          property_id: property.id,
          image_url: url,
          is_primary: idx === 0,
        }))
        await supabase.from('property_images').insert(images)
      }

      toast.success('Property updated and resubmitted for review.')
      navigate('/host/dashboard')
    } catch {
      toast.error('Failed to update property.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <HostLayout title="Edit Property">
        <div className="flex justify-center py-20">
          <Spinner className="size-8 text-primary" />
        </div>
      </HostLayout>
    )
  }

  if (!property) {
    return (
      <HostLayout title="Edit Property">
        <p className="text-muted-foreground">Property not found.</p>
      </HostLayout>
    )
  }

  const defaultValues: Partial<PropertyFormData> = {
    apartment_name: property.apartment_name,
    description: property.description,
    location: property.location,
    rent: property.rent,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    furnishing: property.furnishing,
    max_guests: property.max_guests,
    amenities: property.amenities,
    image_urls: property.property_images?.map((img) => img.image_url) || [],
  }

  return (
    <HostLayout title="Edit Property">
      <div className="max-w-3xl">
        <PropertyForm
          defaultValues={defaultValues}
          onSubmit={onSubmit}
          submitting={submitting}
          submitLabel="Update Property"
        />
      </div>
    </HostLayout>
  )
}
