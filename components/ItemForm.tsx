'use client'
import { useState, useEffect } from 'react'
import { Item, ItemType } from '@/lib/supabase'
import { db } from '@/lib/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Upload, X, Image as ImageIcon, Save, XCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface ItemFormProps {
  item?: Item
  onSubmit: (itemData: Omit<Item, 'id' | 'created_at'>) => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
}

export default function ItemForm({ item, onSubmit, onCancel, isSubmitting = false }: ItemFormProps) {
  const [formData, setFormData] = useState({
    name: item?.name || '',
    image: item?.image || '',
    status: item?.status || 'none',
    number: item?.number || 0,
    owner: item?.owner || '',
    type: item?.type || 'other' as ItemType,
    available: item?.available !== undefined ? item.available : true,
    phone: item?.phone || '',
    note: item?.note || ''
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>(item?.image || '')
  const [uploading, setUploading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        image: item.image,
        status: item.status || 'none',
        number: item.number,
        owner: item.owner,
        type: item.type,
        available: item.available,
        phone: item.phone || '',
        note: item.note || ''
      })
      setImagePreview(item.image)
    }
  }, [item])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Item name is required'
    }

    if (!formData.type) {
      newErrors.type = 'Item type is required'
    }

    if (formData.phone && !/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image size must be less than 5MB')
        return
      }

      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file')
        return
      }

      setImageFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setImagePreview(result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview('')
    setFormData(prev => ({ ...prev, image: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      toast.error('Please fix the form errors before submitting')
      return
    }

    try {
      let imageUrl = formData.image

      // Upload new image if selected
      if (imageFile) {
        setUploading(true)
        try {
          imageUrl = await db.uploadImage(imageFile)
          toast.success('Image uploaded successfully')
        } catch (error) {
          console.error('Image upload error:', error)
          toast.error('Failed to upload image, but item will be saved without it')
          imageUrl = ''
        } finally {
          setUploading(false)
        }
      }

      const itemData = {
        ...formData,
        image: imageUrl,
        status: formData.status === 'none' ? null : formData.status as 'faulty' | 'working' | 'repaired',
        phone: formData.phone || null,
        note: formData.note || null
      }

      await onSubmit(itemData)
    } catch (error) {
      console.error('Form submission error:', error)
      toast.error('Failed to save item')
    }
  }

  const getTypeColor = (type: ItemType) => {
    const colors = {
      tool: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      term: 'bg-purple-100 text-purple-800 border-purple-200',
      inv: 'bg-orange-100 text-orange-800 border-orange-200',
      ups: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      button: 'bg-pink-100 text-pink-800 border-pink-200',
      other: 'bg-gray-100 text-gray-800 border-gray-200'
    }
    return colors[type] || colors.other
  }

  const getStatusColor = (status: string) => {
    if (!status || status === 'none') return 'bg-gray-100 text-gray-600 border-gray-200'
    
    const colors = {
      working: 'bg-green-100 text-green-800 border-green-200',
      faulty: 'bg-red-100 text-red-800 border-red-200',
      repaired: 'bg-blue-100 text-blue-800 border-blue-200'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-600 border-gray-200'
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Section */}
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Item Image
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-xl border-2 border-gray-200 shadow-lg"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={removeImage}
                    className="absolute top-2 right-2 rounded-full w-8 h-8 p-0 shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors duration-200">
                  <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">No image selected</p>
                  <p className="text-sm text-gray-500">Upload an image to help identify this item</p>
                </div>
              )}
              
              <div className="flex items-center gap-4">
                <Label htmlFor="image-upload" className="cursor-pointer">
                  <div className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition-colors duration-200 shadow-lg hover:shadow-xl">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploading ? 'Uploading...' : 'Choose Image'}
                  </div>
                </Label>
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={uploading}
                />
                <span className="text-sm text-gray-500">Max 5MB, JPG/PNG</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Basic Information */}
        <Card className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl overflow-hidden shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold text-gray-700">
                  Item Name *
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter item name"
                  className={`h-12 rounded-xl border-2 ${errors.name ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-indigo-500'} transition-colors duration-200`}
                />
                {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="type" className="text-sm font-semibold text-gray-700">
                  Item Type *
                </Label>
                <Select value={formData.type} onValueChange={(value: ItemType) => setFormData(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger className={`h-12 rounded-xl border-2 ${errors.type ? 'border-red-300' : 'border-gray-200'} transition-colors duration-200`}>
                    <SelectValue placeholder="Select item type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tool">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-indigo-100 text-indigo-800 text-xs">TOOL</Badge>
                        <span>Tool</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="term">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-purple-100 text-purple-800 text-xs">TERM</Badge>
                        <span>Terminal</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="inv">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-orange-100 text-orange-800 text-xs">INV</Badge>
                        <span>Inverter</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="ups">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-yellow-100 text-yellow-800 text-xs">UPS</Badge>
                        <span>UPS System</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="button">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-pink-100 text-pink-800 text-xs">BUTTON</Badge>
                        <span>Button</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="other">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-gray-100 text-gray-800 text-xs">OTHER</Badge>
                        <span>Other</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-red-500 text-sm">{errors.type}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="number" className="text-sm font-semibold text-gray-700">
                  Item Number
                </Label>
                <Input
                  id="number"
                  type="number"
                  value={formData.number}
                  onChange={(e) => setFormData(prev => ({ ...prev, number: parseInt(e.target.value) || 0 }))}
                  placeholder="Enter item number"
                  className="h-12 rounded-xl border-2 border-gray-200 focus:border-indigo-500 transition-colors duration-200"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-semibold text-gray-700">
                  Status
                </Label>
                <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger className="h-12 rounded-xl border-2 border-gray-200 transition-colors duration-200">
                    <SelectValue placeholder="Select status (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-gray-500">No status</span>
                    </SelectItem>
                    <SelectItem value="working">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-100 text-green-800 text-xs">WORKING</Badge>
                        <span>Working</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="faulty">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-red-100 text-red-800 text-xs">FAULTY</Badge>
                        <span>Faulty</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="repaired">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-blue-100 text-blue-800 text-xs">REPAIRED</Badge>
                        <span>Repaired</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact & Details */}
        <Card className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl overflow-hidden shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <CardTitle>Contact & Details</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="owner" className="text-sm font-semibold text-gray-700">
                  Owner
                </Label>
                <Input
                  id="owner"
                  value={formData.owner}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner: e.target.value }))}
                  placeholder="Enter owner name"
                  className="h-12 rounded-xl border-2 border-gray-200 focus:border-indigo-500 transition-colors duration-200"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter phone number"
                  className={`h-12 rounded-xl border-2 ${errors.phone ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-indigo-500'} transition-colors duration-200`}
                />
                {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="note" className="text-sm font-semibold text-gray-700">
                  Notes
                </Label>
                <Textarea
                  id="note"
                  value={formData.note}
                  onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
                  placeholder="Enter any additional notes or comments"
                  rows={4}
                  className="rounded-xl border-2 border-gray-200 focus:border-indigo-500 transition-colors duration-200 resize-none"
                />
              </div>

              <div className="md:col-span-2">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                  <div>
                    <Label htmlFor="available" className="text-sm font-semibold text-gray-700">
                      Availability Status
                    </Label>
                    <p className="text-sm text-gray-500 mt-1">
                      Mark if this item is currently available for use
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={formData.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {formData.available ? 'Available' : 'Unavailable'}
                    </Badge>
                    <Switch
                      id="available"
                      checked={formData.available}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, available: checked }))}
                      className="data-[state=checked]:bg-green-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview Section */}
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="bg-white rounded-xl p-4 border-2 border-gray-200 shadow-inner">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-16 h-16 object-cover rounded-lg border-2 border-gray-200" />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-lg border-2 border-gray-200 flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {formData.name || 'Item Name'}
                    </h3>
                    <Badge className={getTypeColor(formData.type)}>
                      {formData.type.toUpperCase()}
                    </Badge>
                    {formData.status && formData.status !== 'none' && (
                      <Badge className={getStatusColor(formData.status)}>
                        {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    {formData.owner && <p><strong>Owner:</strong> {formData.owner}</p>}
                    {formData.number > 0 && <p><strong>Number:</strong> {formData.number}</p>}
                    {formData.phone && <p><strong>Phone:</strong> {formData.phone}</p>}
                    <div className="flex items-center gap-2">
                      <strong>Status:</strong> 
                      <Badge className={`${formData.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {formData.available ? 'Available' : 'Unavailable'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              {formData.note && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600"><strong>Note:</strong> {formData.note}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting || uploading}
            className="flex-1 h-12 rounded-xl border-2 border-gray-300 hover:border-gray-400 transition-colors duration-200"
          >
            <XCircle className="w-5 h-5 mr-2" />
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || uploading}
            className="flex-1 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl font-semibold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {item ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                {item ? 'Update Item' : 'Create Item'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}