import { createClient } from '@supabase/supabase-js'

// Supabase client configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Type definitions for the maintenance system
export type ItemType = 'tool' | 'term' | 'inv' | 'ups' | 'button' | 'other'
export type ItemStatus = 'working' | 'faulty' | 'repaired' | null

export interface Item {
  id: string
  name: string
  image: string
  status: ItemStatus
  number: number
  owner: string
  type: ItemType
  available: boolean
  phone: string | null
  note: string | null
  created_at: string
}

export interface LogEntry {
  id: string
  action: 'Add' | 'Edit' | 'Delete'
  item_id: string | null
  changes: Record<string, any>
  timestamp: string
}

// Database table names
export const TABLES = {
  ITEMS: 'items',
  LOGS: 'logs'
} as const

// Storage bucket names
export const STORAGE_BUCKETS = {
  ITEM_IMAGES: 'item-images'
} as const

// Item type labels for display
export const ITEM_TYPE_LABELS: Record<ItemType, string> = {
  tool: 'Tool',
  term: 'Terminal',
  inv: 'Inverter',
  ups: 'UPS System',
  button: 'Button',
  other: 'Other'
}

// Item type colors for UI
export const ITEM_TYPE_COLORS: Record<ItemType, string> = {
  tool: 'bg-indigo-100 text-indigo-800',
  term: 'bg-purple-100 text-purple-800',
  inv: 'bg-orange-100 text-orange-800',
  ups: 'bg-yellow-100 text-yellow-800',
  button: 'bg-pink-100 text-pink-800',
  other: 'bg-gray-100 text-gray-800'
}

// Status labels for display
export const STATUS_LABELS: Record<NonNullable<ItemStatus>, string> = {
  working: 'Working',
  faulty: 'Faulty',
  repaired: 'Repaired'
}

// Status colors for UI
export const STATUS_COLORS: Record<NonNullable<ItemStatus>, string> = {
  working: 'bg-green-100 text-green-800',
  faulty: 'bg-red-100 text-red-800',
  repaired: 'bg-blue-100 text-blue-800'
}

// Validation schemas
export const ITEM_VALIDATION = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 100
  },
  owner: {
    required: true,
    minLength: 2,
    maxLength: 100
  },
  number: {
    min: 0,
    max: 999999
  },
  phone: {
    maxLength: 20,
    pattern: /^[\+]?[0-9\s\-\(\)]+$/
  },
  note: {
    maxLength: 500
  }
} as const

// Helper functions
export const formatItemType = (type: ItemType): string => {
  return ITEM_TYPE_LABELS[type]
}

export const formatStatus = (status: ItemStatus): string => {
  return status ? STATUS_LABELS[status] : 'No Status'
}

export const getItemTypeColor = (type: ItemType): string => {
  return ITEM_TYPE_COLORS[type]
}

export const getStatusColor = (status: ItemStatus): string => {
  return status ? STATUS_COLORS[status] : 'bg-gray-100 text-gray-800'
}

export const isItemAvailable = (item: Item): boolean => {
  return item.available
}

export const getItemAge = (createdAt: string): string => {
  const now = new Date()
  const created = new Date(createdAt)
  const diffInMs = now.getTime() - created.getTime()
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))
  
  if (diffInDays === 0) return 'Today'
  if (diffInDays === 1) return 'Yesterday'
  if (diffInDays < 7) return `${diffInDays} days ago`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`
  return `${Math.floor(diffInDays / 365)} years ago`
}

// Search and filter utilities
export const filterItemsByType = (items: Item[], type: ItemType | 'all'): Item[] => {
  if (type === 'all') return items
  return items.filter(item => item.type === type)
}

export const filterItemsByStatus = (items: Item[], status: ItemStatus | 'all'): Item[] => {
  if (status === 'all') return items
  return items.filter(item => item.status === status)
}

export const filterItemsByAvailability = (items: Item[], available: boolean | 'all'): Item[] => {
  if (available === 'all') return items
  return items.filter(item => item.available === available)
}

export const searchItems = (items: Item[], query: string): Item[] => {
  if (!query.trim()) return items
  
  const searchTerm = query.toLowerCase()
  return items.filter(item => 
    item.name.toLowerCase().includes(searchTerm) ||
    item.owner.toLowerCase().includes(searchTerm) ||
    (item.note && item.note.toLowerCase().includes(searchTerm)) ||
    item.type.toLowerCase().includes(searchTerm) ||
    (item.status && item.status.toLowerCase().includes(searchTerm))
  )
}

// Sort utilities
export const sortItemsByDate = (items: Item[], ascending: boolean = false): Item[] => {
  return [...items].sort((a, b) => {
    const dateA = new Date(a.created_at).getTime()
    const dateB = new Date(b.created_at).getTime()
    return ascending ? dateA - dateB : dateB - dateA
  })
}

export const sortItemsByName = (items: Item[], ascending: boolean = true): Item[] => {
  return [...items].sort((a, b) => {
    const nameA = a.name.toLowerCase()
    const nameB = b.name.toLowerCase()
    return ascending ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA)
  })
}

export const sortItemsByOwner = (items: Item[], ascending: boolean = true): Item[] => {
  return [...items].sort((a, b) => {
    const ownerA = a.owner.toLowerCase()
    const ownerB = b.owner.toLowerCase()
    return ascending ? ownerA.localeCompare(ownerB) : ownerB.localeCompare(ownerA)
  })
}

// Export utilities
export const prepareItemsForExport = (items: Item[]) => {
  return items.map(item => ({
    Name: item.name,
    Type: formatItemType(item.type),
    Status: formatStatus(item.status),
    Number: item.number || '',
    Owner: item.owner,
    Available: item.available ? 'Yes' : 'No',
    Phone: item.phone || '',
    Note: item.note || '',
    'Created Date': new Date(item.created_at).toLocaleDateString()
  }))
}

// Image utilities
export const getImageUrl = (imagePath: string): string => {
  if (!imagePath) return ''
  if (imagePath.startsWith('http')) return imagePath
  
  // If it's a relative path, construct the full URL
  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKETS.ITEM_IMAGES}/${imagePath}`
}

export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  const maxSize = 5 * 1024 * 1024 // 5MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  
  if (file.size > maxSize) {
    return { valid: false, error: 'Image size must be less than 5MB' }
  }
  
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WebP images are allowed' }
  }
  
  return { valid: true }
}