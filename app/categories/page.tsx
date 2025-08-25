'use client'
import { useEffect, useState } from 'react'
import { Item, ItemType } from '@/lib/supabase'
import { db } from '@/lib/database'
import ItemCard from '@/components/ItemCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import ItemForm from '@/components/ItemForm'
import { toast } from 'sonner'

const categories = [
  { 
    type: 'tool' as ItemType, 
    name: 'Tools', 
    description: 'Maintenance tools and equipment',
    color: 'bg-indigo-100 text-indigo-800'
  },
  { 
    type: 'term' as ItemType, 
    name: 'Terminals', 
    description: 'Terminal equipment and devices',
    color: 'bg-purple-100 text-purple-800'
  },
  { 
    type: 'inv' as ItemType, 
    name: 'Inverter', 
    description: 'Inverter equipment and devices',
    color: 'bg-orange-100 text-orange-800'
  },
  { 
    type: 'ups' as ItemType, 
    name: 'UPS Systems', 
    description: 'Uninterruptible power supplies',
    color: 'bg-yellow-100 text-yellow-800'
  },
  { 
    type: 'button' as ItemType, 
    name: 'Buttons', 
    description: 'Control buttons and switches',
    color: 'bg-pink-100 text-pink-800'
  },
  { 
    type: 'other' as ItemType, 
    name: 'Other', 
    description: 'Miscellaneous items',
    color: 'bg-gray-100 text-gray-800'
  },
]

export default function CategoriesPage() {
  const [categoryCounts, setCategoryCounts] = useState<Record<ItemType, number>>({} as Record<ItemType, number>)
  const [selectedCategory, setSelectedCategory] = useState<ItemType | null>(null)
  const [categoryItems, setCategoryItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [deletingItem, setDeletingItem] = useState<Item | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

  useEffect(() => {
    loadCategoryCounts()
  }, [])

  const loadCategoryCounts = async () => {
    try {
      setLoading(true)
      const items = await db.getAllItems()
      const counts = categories.reduce((acc, cat) => {
        acc[cat.type] = items.filter(item => item.type === cat.type).length
        return acc
      }, {} as Record<ItemType, number>)
      setCategoryCounts(counts)
    } catch (error) {
      console.error('Error loading category counts:', error)
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  const loadCategoryItems = async (type: ItemType) => {
    try {
      const items = await db.getItemsByType(type)
      setCategoryItems(items)
      setSelectedCategory(type)
    } catch (error) {
      console.error('Error loading category items:', error)
      toast.error('Failed to load category items')
    }
  }

  const handleEdit = (item: Item) => {
    setEditingItem(item)
    setIsFormOpen(true)
  }

  const handleDelete = (item: Item) => {
    setDeletingItem(item)
  }

  const confirmDelete = async () => {
    if (!deletingItem) return
    
    try {
      await db.deleteItem(deletingItem.id)
      toast.success('Item deleted successfully')
      if (selectedCategory) {
        loadCategoryItems(selectedCategory)
      }
      loadCategoryCounts()
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('Failed to delete item')
    } finally {
      setDeletingItem(null)
    }
  }

  const handleSubmit = async (itemData: Omit<Item, 'id' | 'created_at'>) => {
    try {
      if (editingItem) {
        await db.updateItem(editingItem.id, itemData)
        toast.success('Item updated successfully')
      } else {
        await db.createItem(itemData)
        toast.success('Item created successfully')
      }
      setIsFormOpen(false)
      setEditingItem(null)
      if (selectedCategory) {
        loadCategoryItems(selectedCategory)
      }
      loadCategoryCounts()
    } catch (error) {
      console.error('Submit error:', error)
      toast.error(`Failed to ${editingItem ? 'update' : 'create'} item`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Categories</h1>
          <p className="text-gray-600">Browse items by category</p>
        </div>

        {!selectedCategory ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Card 
                key={category.type} 
                className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
                onClick={() => loadCategoryItems(category.type)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{category.name}</CardTitle>
                    <Badge className={category.color}>
                      {categoryCounts[category.type] || 0} items
                    </Badge>
                  </div>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    View Items
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-4 mb-6">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSelectedCategory(null)
                  setCategoryItems([])
                }}
              >
                ← Back to Categories
              </Button>
              <h2 className="text-2xl font-bold text-gray-900">
                {categories.find(c => c.type === selectedCategory)?.name} 
                <Badge className="ml-2">
                  {categoryItems.length} items
                </Badge>
              </h2>
            </div>

            {categoryItems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No items found in this category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {categoryItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={isFormOpen} onOpenChange={(open) => {
          setIsFormOpen(open)
          if (!open) setEditingItem(null)
        }}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </DialogTitle>
              <DialogDescription>
                {editingItem ? 'Update the item details below.' : 'Fill in the details to add a new item.'}
              </DialogDescription>
            </DialogHeader>
            <ItemForm
              item={editingItem || undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setIsFormOpen(false)
                setEditingItem(null)
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deletingItem} onOpenChange={() => setDeletingItem(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Item</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deletingItem?.name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}