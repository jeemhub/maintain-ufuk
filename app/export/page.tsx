'use client'
import { useEffect, useState } from 'react'
import { Item } from '@/lib/supabase'
import { db } from '@/lib/database'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Download, FileSpreadsheet, FileText, Filter } from 'lucide-react'
import { toast } from 'sonner'

export default function ExportPage() {
  const [items, setItems] = useState<Item[]>([])
  const [filteredItems, setFilteredItems] = useState<Item[]>([])
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all')
  const [uuidFilter, setUuidFilter] = useState<string>('')
  const [loading, setLoading] = useState(true)

  // Helper functions for safe text handling and formatting
  const SAFE = (text: any) => text ? String(text).replace(/[<>]/g, '') : ''
  const TYPE_LABEL = (type: string) => type.toUpperCase()
  const STATUS_LABEL = (status: string | null) => status ? status.charAt(0).toUpperCase() + status.slice(1) : '-'
  const STATUS_CLASSES: Record<string, string> = {
    working: 'status-working',
    faulty: 'status-faulty', 
    repaired: 'status-repaired'
  }
  const fmtDate = (date: Date) => date.toLocaleDateString()

  useEffect(() => {
    loadItems()
  }, [])

  useEffect(() => {
    filterItems()
  }, [items, typeFilter, availabilityFilter, uuidFilter])

  const loadItems = async () => {
    try {
      setLoading(true)
      const data = await db.getAllItems()
      setItems(data)
    } catch (error) {
      console.error('Error loading items:', error)
      toast.error('Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  const filterItems = () => {
    let filtered = items

    if (typeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === typeFilter)
    }

    if (availabilityFilter !== 'all') {
      const isAvailable = availabilityFilter === 'available'
      filtered = filtered.filter(item => item.available === isAvailable)
    }

    if (uuidFilter.trim()) {
      filtered = filtered.filter(item => 
        item.id.toLowerCase().includes(uuidFilter.toLowerCase())
      )
    }

    setFilteredItems(filtered)
  }

  const exportToCSV = () => {
    try {
      const headers = ['Name', 'Type', 'Status', 'Number', 'Owner', 'Available', 'Phone', 'Note', 'UUID', 'Created Date']
      const csvData = [
        headers.join(','),
        ...filteredItems.map(item => [
          `"${item.name.replace(/"/g, '""')}"`,
          item.type.toUpperCase(),
          item.status || '',
          item.number,
          `"${item.owner.replace(/"/g, '""')}"`,
          item.available ? 'Available' : 'Unavailable',
          item.phone || '',
          `"${(item.note || '').replace(/"/g, '""')}"`,
          item.id,
          new Date(item.created_at).toLocaleDateString()
        ].join(','))
      ].join('\n')

      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `afuq-al-basra-group-maintenance-items-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast.success('CSV export completed successfully!')
    } catch (error) {
      console.error('Export error:', error)
      toast.error('Failed to export data')
    }
  }

  const exportToPDF = () => {
    try {
      const printWindow = window.open('', '_blank')
      if (!printWindow) {
        toast.error('Please allow popups to export PDF')
        return
      }

      // Logo URL - place logo.png in the public folder
      const logoUrl = '/logo.png'

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Afuq Al Basra Group - Maintenance Items</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 20px; 
                font-size: 12px;
                line-height: 1.4;
              }
              .logo-container {
                text-align: center;
                margin-bottom: 20px;
              }
              .logo {
                max-height: 120px;
                width: auto;
                display: block;
                margin: 0 auto;
              }
              h1 { 
                color: #1e40af; 
                text-align: center; 
                margin-bottom: 10px;
                font-size: 24px;
              }
              .header-info {
                text-align: center;
                margin-bottom: 20px;
                color: #666;
              }
              table { 
                width: 100%; 
                border-collapse: collapse; 
                margin-top: 20px;
                font-size: 11px;
              }
              th, td { 
                border: 1px solid #ddd; 
                padding: 6px; 
                text-align: left;
                word-wrap: break-word;
              }
              th { 
                background-color: #1e40af; 
                color: white;
                font-weight: bold; 
              }
              tr:nth-child(even) {
                background-color: #f8f9fa;
              }
              .status-working { background-color: #d1fae5; color: #065f46; }
              .status-faulty { background-color: #fee2e2; color: #991b1b; }
              .status-repaired { background-color: #dbeafe; color: #1e40af; }
              .status-null { background-color: #f3f4f6; color: #6b7280; }
              .available { color: #059669; font-weight: bold; }
              .unavailable { color: #dc2626; font-weight: bold; }
              .type-badge {
                background: #e5e7eb;
                padding: 2px 6px;
                border-radius: 4px;
                font-size: 10px;
                font-weight: bold;
              }
              .footer { 
                margin-top: 30px; 
                text-align: center; 
                font-size: 11px; 
                color: #666; 
                border-top: 1px solid #ddd;
                padding-top: 20px;
              }
              @media print {
                body { margin: 0; }
                @page { margin: 15mm; }
              }
            </style>
          </head>
          <body>
            <div class="logo-container">
              <img src="${logoUrl}" alt="Afuq Al Basra Group Logo" class="logo" />
            </div>
            <h1>UFUK Al-Basra Group - Maintenance System</h1>
            <div class="header-info">
              <p><strong>Total Items:</strong> ${filteredItems.length}</p>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th style="width: 15%">Name</th>
                  <th style="width: 8%">Type</th>
                  <th style="width: 8%">Status</th>
                  <th style="width: 6%">Number</th>
                  <th style="width: 12%">Owner</th>
                  <th style="width: 8%">Available</th>
                  <th style="width: 10%">Phone</th>
                  <th style="width: 15%">Note</th>
                  <th style="width: 18%">UUID</th>
                </tr>
              </thead>
              <tbody>
                ${filteredItems.map(item => `
                  <tr>
                    <td><strong>${SAFE(item.name)}</strong></td>
                    <td><span class="type-badge">${TYPE_LABEL(item.type)}</span></td>
                    <td class="${STATUS_CLASSES[SAFE(item.status).toLowerCase()] ?? ''}">${STATUS_LABEL(item.status)}</td>
                    <td>${item.number || '-'}</td>
                    <td>${SAFE(item.owner)}</td>
                    <td class="${item.available ? 'available' : 'unavailable'}">${item.available ? 'Available' : 'Unavailable'}</td>
                    <td>${SAFE(item.phone) || '-'}</td>
                    <td>${SAFE(item.note) || '-'}</td>
                    <td style="font-family: monospace; font-size: 10px;">${item.id}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <div class="footer">
              
              <p>Generated on ${new Date().toLocaleString()}</p>
            </div>
          </body>
        </html>
      `

      printWindow.document.write(htmlContent)
      printWindow.document.close()
      printWindow.focus()
      
      setTimeout(() => {
        printWindow.print()
        toast.success('PDF export initiated - use browser print dialog to save as PDF')
      }, 500)
    } catch (error) {
      console.error('PDF export error:', error)
      toast.error('Failed to export PDF')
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Export Data</h1>
          <p className="text-gray-600">Export maintenance items to Excel or PDF format</p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Export Filters
            </CardTitle>
            <CardDescription>
              Apply filters to export specific items
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type Filter</label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="tool">Tool</SelectItem>
                    <SelectItem value="term">Terminal</SelectItem>
                    <SelectItem value="inv">Inverter</SelectItem>
                    <SelectItem value="ups">UPS</SelectItem>
                    <SelectItem value="button">Button</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Availability Filter</label>
                <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Items</SelectItem>
                    <SelectItem value="available">Available Only</SelectItem>
                    <SelectItem value="unavailable">Unavailable Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">UUID Filter</label>
                <Input
                  type="text"
                  placeholder="Enter UUID to filter"
                  value={uuidFilter}
                  onChange={(e) => setUuidFilter(e.target.value)}
                  className="h-10"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>Items to export:</span>
                <Badge className="bg-indigo-100 text-indigo-800">
                  {filteredItems.length} of {items.length} items
                </Badge>
              </div>
              
              {(typeFilter !== 'all' || availabilityFilter !== 'all' || uuidFilter.trim()) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setTypeFilter('all')
                    setAvailabilityFilter('all')
                    setUuidFilter('')
                  }}
                  className="text-sm"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Export Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="w-6 h-6 text-green-600" />
                Excel Export (CSV)
              </CardTitle>
              <CardDescription>
                Export data as CSV file, compatible with Excel and other spreadsheet applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  <p>• Includes all item fields</p>
                  <p>• Compatible with Excel, Google Sheets</p>
                  <p>• Easy to edit and analyze</p>
                  <p>• Proper CSV formatting with quotes</p>
                </div>
                <Button 
                  onClick={exportToCSV}
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={filteredItems.length === 0}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export to CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-red-600" />
                PDF Export
              </CardTitle>
              <CardDescription>
                Export data as PDF file with professional formatting for reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  <p>• Professional print-ready format</p>
                  <p>• Includes header and footer</p>
                  <p>• Status color coding</p>
                  <p>• Perfect for reports and documentation</p>
                </div>
                <Button 
                  onClick={exportToPDF}
                  className="w-full bg-red-600 hover:bg-red-700"
                  disabled={filteredItems.length === 0}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export to PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No items available for export with current filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}