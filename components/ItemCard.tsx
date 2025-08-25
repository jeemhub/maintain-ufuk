'use client'
import { useState } from 'react'
import { Item } from '@/lib/supabase'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Edit, Trash2, MoreVertical, Phone, User, Hash, FileText, Image as ImageIcon, Copy, Check } from 'lucide-react'

interface ItemCardProps {
  item: Item
  onEdit: (item: Item) => void
  onDelete: (item: Item) => void
  viewMode?: 'grid' | 'list'
}

export default function ItemCard({ item, onEdit, onDelete, viewMode = 'grid' }: ItemCardProps) {
  const [copiedId, setCopiedId] = useState(false)

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(true)
      setTimeout(() => setCopiedId(false), 2000)
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const getTypeColor = (type: string) => {
    const colors = {
      tool: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      term: 'bg-purple-100 text-purple-800 border-purple-200',
      inv: 'bg-orange-100 text-orange-800 border-orange-200',
      ups: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      button: 'bg-pink-100 text-pink-800 border-pink-200',
      other: 'bg-gray-100 text-gray-800 border-gray-200'
    }
    return colors[type as keyof typeof colors] || colors.other
  }

  const getStatusColor = (status: string | null) => {
    if (!status) return 'bg-gray-100 text-gray-600 border-gray-200'
    
    const colors = {
      working: 'bg-green-100 text-green-800 border-green-200',
      faulty: 'bg-red-100 text-red-800 border-red-200',
      repaired: 'bg-blue-100 text-blue-800 border-blue-200'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-600 border-gray-200'
  }

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement
    target.style.display = 'none'
    const placeholder = target.nextElementSibling as HTMLElement
    if (placeholder) {
      placeholder.style.display = 'flex'
    }
  }

  if (viewMode === 'list') {
    return (
      <Card className="group hover:shadow-lg transition-all duration-200 bg-white/90 backdrop-blur-sm border-2 border-gray-200 rounded-xl overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            {/* Image */}
            <div className="relative w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden flex-shrink-0">
              {item.image ? (
                <>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={handleImageError}
                  />
                  <div 
                    className="hidden w-full h-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200"
                    style={{ position: 'absolute', top: 0, left: 0 }}
                  >
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-gray-900 truncate mb-1">
                    {item.name}
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`${getTypeColor(item.type)} text-xs`}>
                      {item.type.toUpperCase()}
                    </Badge>
                    {item.status && (
                      <Badge className={`${getStatusColor(item.status)} text-xs`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </Badge>
                    )}
                    <Badge className={`${item.available ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white text-xs`}>
                      {item.available ? 'Available' : 'Unavailable'}
                    </Badge>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(item)}
                    className="h-8 px-3 rounded-lg border-gray-300 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(item)}
                    className="h-8 px-3 rounded-lg border-gray-300 hover:border-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                {/* UUID with copy functionality */}
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="truncate font-mono text-xs">{item.id}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(item.id)}
                    className="h-6 w-6 p-0 hover:bg-gray-100"
                  >
                    {copiedId ? (
                      <Check className="w-3 h-3 text-green-600" />
                    ) : (
                      <Copy className="w-3 h-3 text-gray-500" />
                    )}
                  </Button>
                </div>

                {item.owner && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{item.owner}</span>
                  </div>
                )}
                {item.number > 0 && (
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span>{item.number}</span>
                  </div>
                )}
                {item.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{item.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Note */}
              {item.note && (
                <div className="mt-3 flex items-start gap-2 text-sm text-gray-600">
                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{item.note}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Grid view (default)
  return (
    <Card className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 bg-white/90 backdrop-blur-sm border-2 border-gray-200 rounded-2xl overflow-hidden">
      <CardHeader className="p-0 relative">
        {/* Image Section */}
        <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
          {item.image ? (
            <>
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                onError={handleImageError}
              />
              <div 
                className="hidden w-full h-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200"
                style={{ position: 'absolute', top: 0, left: 0 }}
              >
                <ImageIcon className="w-16 h-16 text-gray-400" />
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <ImageIcon className="w-16 h-16 text-gray-400" />
            </div>
          )}
          
          {/* Availability Badge */}
          <div className="absolute top-3 left-3">
            <Badge className={`${item.available ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white shadow-lg`}>
              {item.available ? 'Available' : 'Unavailable'}
            </Badge>
          </div>

          {/* Actions Menu */}
          <div className="absolute top-3 right-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="w-8 h-8 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => onEdit(item)} className="cursor-pointer">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onDelete(item)} 
                  className="cursor-pointer text-red-600 focus:text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Title and Type */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <h3 className="font-bold text-lg text-gray-900 line-clamp-2 flex-1">
            {item.name}
          </h3>
          <Badge className={`${getTypeColor(item.type)} flex-shrink-0 font-semibold`}>
            {item.type.toUpperCase()}
          </Badge>
        </div>

        {/* Status Badge */}
        {item.status && (
          <div className="mb-4">
            <Badge className={`${getStatusColor(item.status)} font-medium`}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Badge>
          </div>
        )}

        {/* Details */}
        <div className="space-y-3">
          {/* UUID with copy functionality */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="truncate font-mono text-xs">{item.id}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(item.id)}
              className="h-6 w-6 p-0 hover:bg-gray-100"
            >
              {copiedId ? (
                <Check className="w-3 h-3 text-green-600" />
              ) : (
                <Copy className="w-3 h-3 text-gray-500" />
              )}
            </Button>
          </div>

          {item.owner && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">{item.owner}</span>
            </div>
          )}

          {item.number > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{item.number}</span>
            </div>
          )}

          {item.phone && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">{item.phone}</span>
            </div>
          )}

          {item.note && (
            <div className="flex items-start gap-2 text-sm text-gray-600">
              <FileText className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <span className="line-clamp-2">{item.note}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {new Date(item.created_at).toLocaleDateString()}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(item)}
                className="h-8 px-3 rounded-lg border-gray-300 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
              >
                <Edit className="w-3 h-3 mr-1" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(item)}
                className="h-8 px-3 rounded-lg border-gray-300 hover:border-red-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}