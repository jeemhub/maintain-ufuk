'use client'
import { useEffect, useState } from 'react'
import { LogEntry } from '@/lib/supabase'
import { db } from '@/lib/database'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, Plus, Edit, Trash2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

const getActionIcon = (action: string) => {
  switch (action) {
    case 'Add':
      return <Plus className="w-4 h-4" />
    case 'Edit':
      return <Edit className="w-4 h-4" />
    case 'Delete':
      return <Trash2 className="w-4 h-4" />
    default:
      return <FileText className="w-4 h-4" />
  }
}

const getActionColor = (action: string) => {
  switch (action) {
    case 'Add':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'Edit':
      return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'Delete':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    try {
      setLoading(true)
      const data = await db.getLogs(100) // Load last 100 logs
      setLogs(data)
    } catch (error) {
      console.error('Error loading logs:', error)
      toast.error('Failed to load activity logs')
    } finally {
      setLoading(false)
    }
  }

  const formatChanges = (changes: Record<string, any>) => {
    if (!changes || typeof changes !== 'object') return 'No details available'
    
    return Object.entries(changes)
      .map(([key, value]) => {
        if (key === 'item' && typeof value === 'object') {
          return `Item: ${value.name || 'Unknown'}`
        }
        if (key === 'updates' && typeof value === 'object') {
          return Object.entries(value)
            .map(([field, newValue]) => `${field}: ${newValue}`)
            .join(', ')
        }
        return `${key}: ${value}`
      })
      .join(', ')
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Activity Logs</h1>
            <p className="text-gray-600">Track all changes made to maintenance items</p>
          </div>
          <Button onClick={loadLogs} variant="outline" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No activity logs found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <Card key={log.id} className="hover:shadow-md transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge className={`${getActionColor(log.action)} flex items-center gap-1`}>
                        {getActionIcon(log.action)}
                        {log.action}
                      </Badge>
                      <CardTitle className="text-lg font-semibold text-gray-900">
                        {log.action} Action
                      </CardTitle>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-700 font-mono">
                      {formatChanges(log.changes)}
                    </p>
                    {log.item_id && (
                      <p className="text-xs text-gray-500 mt-2">
                        Item ID: {log.item_id}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}