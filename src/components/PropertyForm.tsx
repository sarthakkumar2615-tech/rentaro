import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Spinner } from '@/components/ui/spinner'
import { LOCATIONS, AMENITIES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export const propertySchema = z.object({
  apartment_name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  location: z.string().min(1, 'Please select a location'),
  rent: z.coerce.number().min(100, 'Minimum rent is ₹100'),
  bedrooms: z.coerce.number().min(1).max(20),
  bathrooms: z.coerce.number().min(1).max(20),
  furnishing: z.enum(['fully', 'semi', 'unfurnished']),
  max_guests: z.coerce.number().min(1).max(30),
  amenities: z.array(z.string()),
  image_urls: z.array(z.string().url('Enter valid URLs')).min(1, 'Add at least 1 image'),
})

export type PropertyFormData = z.infer<typeof propertySchema>

type Props = {
  defaultValues?: Partial<PropertyFormData>
  onSubmit: (data: PropertyFormData) => Promise<void>
  submitting: boolean
  submitLabel: string
}

export default function PropertyForm({ defaultValues, onSubmit, submitting, submitLabel }: Props) {
  const navigate = useNavigate()
  const [newImageUrl, setNewImageUrl] = useState('')

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema) as any,
    defaultValues: {
      apartment_name: '',
      description: '',
      location: '',
      rent: 2000,
      bedrooms: 1,
      bathrooms: 1,
      furnishing: 'semi',
      max_guests: 2,
      amenities: [],
      image_urls: [],
      ...defaultValues,
    },
  })

  const imageUrls = watch('image_urls')
  const amenities = watch('amenities')

  const addImage = () => {
    const url = newImageUrl.trim()
    if (url && !imageUrls.includes(url)) {
      setValue('image_urls', [...imageUrls, url])
      setNewImageUrl('')
    }
  }

  const removeImage = (url: string) => {
    setValue('image_urls', imageUrls.filter((u) => u !== url))
  }

  const toggleAmenity = (amenity: string) => {
    if (amenities.includes(amenity)) {
      setValue('amenities', amenities.filter((a) => a !== amenity))
    } else {
      setValue('amenities', [...amenities, amenity])
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Apartment Name *</Label>
            <Controller
              name="apartment_name"
              control={control}
              render={({ field }) => (
                <Input placeholder="e.g. Cozy Mountain View Studio in Nainital" {...field} />
              )}
            />
            {errors.apartment_name && (
              <p className="text-sm text-destructive">{errors.apartment_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Description *</Label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Textarea
                  placeholder="Describe your apartment, surroundings, and what makes it special..."
                  className="min-h-[120px] resize-none"
                  {...field}
                />
              )}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Location *</Label>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOCATIONS.map((loc) => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.location && (
                <p className="text-sm text-destructive">{errors.location.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Rent per Night (₹) *</Label>
              <Controller
                name="rent"
                control={control}
                render={({ field }) => (
                  <Input
                    type="number"
                    min={100}
                    placeholder="2000"
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                    onBlur={field.onBlur}
                  />
                )}
              />
              {errors.rent && (
                <p className="text-sm text-destructive">{errors.rent.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Property Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Property Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Bedrooms *</Label>
              <Controller
                name="bedrooms"
                control={control}
                render={({ field }) => (
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Bathrooms *</Label>
              <Controller
                name="bathrooms"
                control={control}
                render={({ field }) => (
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Max Guests *</Label>
              <Controller
                name="max_guests"
                control={control}
                render={({ field }) => (
                  <Input
                    type="number"
                    min={1}
                    max={30}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Furnishing *</Label>
              <Controller
                name="furnishing"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fully">Fully Furnished</SelectItem>
                      <SelectItem value="semi">Semi Furnished</SelectItem>
                      <SelectItem value="unfurnished">Unfurnished</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Amenities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {AMENITIES.map((amenity) => (
              <label
                key={amenity}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-sm transition-colors',
                  amenities.includes(amenity)
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'hover:border-primary/50 hover:bg-muted/50'
                )}
              >
                <Checkbox
                  checked={amenities.includes(amenity)}
                  onCheckedChange={() => toggleAmenity(amenity)}
                  className="shrink-0"
                />
                {amenity}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Property Images *</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Paste image URL (https://...)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); addImage() }
              }}
            />
            <Button type="button" variant="outline" onClick={addImage}>
              <ImagePlus className="size-4" />
            </Button>
          </div>

          {errors.image_urls && (
            <p className="text-sm text-destructive">{errors.image_urls.message}</p>
          )}

          {imageUrls.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {imageUrls.map((url, idx) => (
                <div key={idx} className="group relative aspect-video overflow-hidden rounded-xl border">
                  <img src={url} alt="" className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/70"
                  >
                    <X className="size-4" />
                  </button>
                  {idx === 0 && (
                    <div className="absolute bottom-2 left-2 rounded-full bg-primary/90 px-2 py-0.5 text-xs text-white">
                      Primary
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={() => navigate(-1)}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting} className="flex-1 h-11 text-base">
          {submitting ? <Spinner className="mr-2 size-4" /> : null}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
