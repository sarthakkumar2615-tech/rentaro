import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HostLayout from '@/components/HostLayout'
import PropertyForm, { type PropertyFormData } from '@/components/PropertyForm'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/auth'
import { toast } from 'sonner'

export default function HostAddPropertyPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (data: PropertyFormData) => {
    if (!user) return
    setSubmitting(true)

    try {
      const { data: inserted, error } = await supabase
        .from('properties')
        .insert({
          host_id: user.id,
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
          category: 'apartment',
        })
        .select()

      if (error) throw error
      if (!inserted || inserted.length === 0) throw new Error('Property was not saved — please try again.')

      const propertyId = inserted[0].id

      // Insert images (errors here are non-fatal)
      if (data.image_urls.length > 0) {
        const images = data.image_urls.map((url, idx) => ({
          property_id: propertyId,
          image_url: url,
          is_primary: idx === 0,
        }))
        await supabase.from('property_images').insert(images)
      }

      toast.success('Property submitted for review! It will go live after admin approval.')
      navigate('/host/dashboard')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add property. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <HostLayout title="Add Property">
      <div className="max-w-3xl">
        <div className="mb-6">
          <p className="text-muted-foreground">
            Your listing will be reviewed by our team before going live.
          </p>
        </div>
        <PropertyForm
          onSubmit={onSubmit}
          submitting={submitting}
          submitLabel="Submit for Review"
        />
      </div>
    </HostLayout>
  )
}
