import { createClient } from '@supabase/supabase-js'
import { Item, LogEntry } from './supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export class Database {
  // Item operations
  async getAllItems(): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching items:', error)
      throw new Error(`Failed to fetch items: ${error.message}`)
    }

    return data || []
  }

  async getItemsByType(type: string): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('type', type)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching items by type:', error)
      throw new Error(`Failed to fetch items by type: ${error.message}`)
    }

    return data || []
  }

  async getItemById(id: string): Promise<Item | null> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching item by id:', error)
      throw new Error(`Failed to fetch item: ${error.message}`)
    }

    return data
  }

  async createItem(itemData: Omit<Item, 'id' | 'created_at'>): Promise<Item> {
    const { data, error } = await supabase
      .from('items')
      .insert([itemData])
      .select()
      .single()

    if (error) {
      console.error('Error creating item:', error)
      throw new Error(`Failed to create item: ${error.message}`)
    }

    // Log the creation
    await this.createLog('Add', data.id, { item: data })

    return data
  }

  async updateItem(id: string, updates: Partial<Omit<Item, 'id' | 'created_at'>>): Promise<Item> {
    // Get the current item to log changes
    const currentItem = await this.getItemById(id)
    
    const { data, error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating item:', error)
      throw new Error(`Failed to update item: ${error.message}`)
    }

    // Log the update with changes
    const changes = Object.keys(updates).reduce((acc, key) => {
      if (currentItem && updates[key as keyof typeof updates] !== currentItem[key as keyof Item]) {
        acc[key] = {
          from: currentItem[key as keyof Item],
          to: updates[key as keyof typeof updates]
        }
      }
      return acc
    }, {} as Record<string, any>)

    await this.createLog('Edit', id, { updates: changes })

    return data
  }

  async deleteItem(id: string): Promise<void> {
    // Get the item before deletion to log it
    const item = await this.getItemById(id)
    
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting item:', error)
      throw new Error(`Failed to delete item: ${error.message}`)
    }

    // Log the deletion
    if (item) {
      await this.createLog('Delete', id, { item })
    }
  }

  async searchItems(query: string): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .or(`name.ilike.%${query}%,owner.ilike.%${query}%,note.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error searching items:', error)
      throw new Error(`Failed to search items: ${error.message}`)
    }

    return data || []
  }

  // Log operations
  async createLog(action: string, itemId: string, changes: Record<string, any>): Promise<void> {
    const { error } = await supabase
      .from('logs')
      .insert([{
        action,
        item_id: itemId,
        changes
      }])

    if (error) {
      console.error('Error creating log:', error)
      // Don't throw error for logging failures as they're not critical
    }
  }

  async getLogs(limit: number = 100): Promise<LogEntry[]> {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching logs:', error)
      throw new Error(`Failed to fetch logs: ${error.message}`)
    }

    return data || []
  }

  async getLogsByItemId(itemId: string): Promise<LogEntry[]> {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .eq('item_id', itemId)
      .order('timestamp', { ascending: false })

    if (error) {
      console.error('Error fetching logs by item id:', error)
      throw new Error(`Failed to fetch logs: ${error.message}`)
    }

    return data || []
  }

  // Statistics
  async getItemStats(): Promise<{
    total: number
    byType: Record<string, number>
    byStatus: Record<string, number>
    available: number
    unavailable: number
  }> {
    const { data, error } = await supabase
      .from('items')
      .select('type, status, available')

    if (error) {
      console.error('Error fetching item stats:', error)
      throw new Error(`Failed to fetch item stats: ${error.message}`)
    }

    const stats = {
      total: data.length,
      byType: {} as Record<string, number>,
      byStatus: {} as Record<string, number>,
      available: 0,
      unavailable: 0
    }

    data.forEach(item => {
      // Count by type
      stats.byType[item.type] = (stats.byType[item.type] || 0) + 1
      
      // Count by status
      if (item.status) {
        stats.byStatus[item.status] = (stats.byStatus[item.status] || 0) + 1
      }
      
      // Count by availability
      if (item.available) {
        stats.available++
      } else {
        stats.unavailable++
      }
    })

    return stats
  }

  // Image upload operations
  async uploadImage(file: File, itemId?: string): Promise<string> {
    const fileExt = file.name.split('.').pop()
    const fileName = itemId ? `${itemId}-${Date.now()}.${fileExt}` : `temp-${Date.now()}.${fileExt}`

    const { data, error } = await supabase.storage
      .from('item-images')
      .upload(fileName, file)

    if (error) {
      console.error('Error uploading image:', error)
      throw new Error(`Failed to upload image: ${error.message}`)
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('item-images')
      .getPublicUrl(fileName)

    return urlData.publicUrl
  }

  async deleteImage(fileName: string): Promise<void> {
    const { error } = await supabase.storage
      .from('item-images')
      .remove([fileName])

    if (error) {
      console.error('Error deleting image:', error)
      throw new Error(`Failed to delete image: ${error.message}`)
    }
  }
}

export const db = new Database()