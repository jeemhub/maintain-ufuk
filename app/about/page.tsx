'use client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Info, User, Code, Database, Globe, Shield, Zap, Users } from 'lucide-react'

export default function AboutPage() {
  const features = [
    {
      icon: <Database className="w-5 h-5" />,
      title: "Supabase Integration",
      description: "Real-time database with PostgreSQL and secure file storage"
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Data Security",
      description: "Row-level security policies and secure data handling"
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Performance",
      description: "Optimized queries and responsive user interface"
    },
    {
      icon: <Globe className="w-5 h-5" />,
      title: "Responsive Design",
      description: "Works perfectly on desktop, tablet, and mobile devices"
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Multi-User Ready",
      description: "Designed for workshop technicians and maintenance supervisors"
    },
    {
      icon: <Code className="w-5 h-5" />,
      title: "Modern Stack",
      description: "Built with Next.js, TypeScript, and Tailwind CSS"
    }
  ]

  const techStack = [
    { name: "Next.js", type: "Frontend Framework", color: "bg-black" },
    { name: "TypeScript", type: "Language", color: "bg-blue-600" },
    { name: "Tailwind CSS", type: "Styling", color: "bg-cyan-600" },
    { name: "Supabase", type: "Backend & Database", color: "bg-green-600" },
    { name: "PostgreSQL", type: "Database", color: "bg-blue-800" },
    { name: "Vercel", type: "Hosting", color: "bg-gray-900" }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-white font-bold text-2xl">UA</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Ufuk Al Basra Maintenance System
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A comprehensive internal web application for tracking and managing maintenance tools, 
            devices, and equipment with real-time updates and audit logging.
          </p>
        </div>

        {/* System Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Purpose</h3>
                <p className="text-gray-600 text-sm">
                  Centralize maintenance records, enable easy data entry and fast retrieval, 
                  categorize items with filtered views, and track all changes with comprehensive audit logging.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Target Users</h3>
                <ul className="text-gray-600 text-sm space-y-1">
                  <li>• Workshop technicians</li>
                  <li>• Maintenance supervisors</li>
                  <li>• Inventory managers</li>
                  <li>• Administrative staff</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Key Features</CardTitle>
            <CardDescription>
              Comprehensive functionality designed for efficient maintenance management
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="text-indigo-600 mt-1">
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">{feature.title}</h4>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Technology Stack */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Technology Stack</CardTitle>
            <CardDescription>
              Modern, reliable technologies for optimal performance and scalability
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {techStack.map((tech, index) => (
                <div key={index} className="text-center">
                  <Badge className={`${tech.color} text-white mb-2 px-3 py-1`}>
                    {tech.name}
                  </Badge>
                  <p className="text-xs text-gray-500">{tech.type}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Item Categories */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Supported Item Categories</CardTitle>
            <CardDescription>
              Six distinct categories for comprehensive maintenance tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-indigo-50 rounded-lg">
                <Badge className="bg-indigo-100 text-indigo-800 mb-2">TOOL</Badge>
                <p className="text-sm text-gray-600">Maintenance tools and equipment</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Badge className="bg-purple-100 text-purple-800 mb-2">TERM</Badge>
                <p className="text-sm text-gray-600">Terminal equipment and devices</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Badge className="bg-orange-100 text-orange-800 mb-2">INV</Badge>
                <p className="text-sm text-gray-600">Inverter equipment and devices</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <Badge className="bg-yellow-100 text-yellow-800 mb-2">UPS</Badge>
                <p className="text-sm text-gray-600">Uninterruptible power supplies</p>
              </div>
              <div className="text-center p-4 bg-pink-50 rounded-lg">
                <Badge className="bg-pink-100 text-pink-800 mb-2">BUTTON</Badge>
                <p className="text-sm text-gray-600">Control buttons and switches</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Badge className="bg-gray-100 text-gray-800 mb-2">OTHER</Badge>
                <p className="text-sm text-gray-600">Miscellaneous items</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Developer Info */}
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              <User className="w-5 h-5" />
              Developer Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-indigo-50 rounded-lg p-6">
              <h3 className="text-2xl font-bold text-indigo-900 mb-2">
                Eng. Jassim Al-Otaibi
              </h3>
              <p className="text-indigo-700 font-medium mb-4">
                System Developer & Engineer
              </p>
              <div className="text-sm text-indigo-600 space-y-2">
                <p>Specialized in modern web applications and database systems</p>
                <p>Focused on user experience and efficient maintenance workflows</p>
                <p className="font-semibold mt-4 pt-4 border-t border-indigo-200">
                  "This system was developed by Eng. Jassim Al-Otaibi"
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}