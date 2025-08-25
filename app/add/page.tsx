'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Item } from '@/lib/supabase'
import { db } from '@/lib/database'
import ItemForm from '@/components/ItemForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { toast } from 'sonner'

export default function AddItemPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (itemData: Omit<Item, 'id' | 'created_at'>) => {
    try {
      setIsSubmitting(true)
      console.log('Add page handleSubmit called with:', itemData)
      
      await db.createItem(itemData)
      toast.success('Item created successfully!')
      
      // Redirect to home page after successful creation
      router.push('/')
    } catch (error) {
      console.error('Error creating item:', error)
      toast.error(`Failed to create item: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-white/80 backdrop-blur-sm shadow-lg border-2 border-gray-200 rounded-xl hover:bg-gray-50">
                <ArrowLeft className="w-4 h-4" />
                Back to Items
              </Button>
            </Link>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <Plus className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
              Add New Item
            </h1>
            <p className="text-gray-600 text-lg">
              Add a new maintenance item to your inventory
            </p>
          </div>
        </div>

        {/* Form Card */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-2xl border-2 border-gray-200 rounded-3xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <CardTitle className="text-2xl font-bold flex items-center gap-3">
              <Plus className="w-6 h-6" />
              Item Details
            </CardTitle>
            <CardDescription className="text-indigo-100">
              Fill in the information below to add a new maintenance item
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <ItemForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}