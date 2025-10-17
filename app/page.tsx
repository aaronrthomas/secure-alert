"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Shield, Users, MessageSquare, History, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmergencyButton } from "@/components/emergency-button"
import Link from "next/link"

export default function HomePage() {
  const [userPhone, setUserPhone] = useState("")
  const router = useRouter()

  useEffect(() => {
    const phone = localStorage.getItem("userPhone")
    setUserPhone(phone || "")
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("userPhone")
    router.push("/auth/login")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">SecureAlert</h1>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm text-muted-foreground hidden sm:block">{userPhone}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2 bg-transparent"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Emergency Button Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Emergency Alert System</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Quick access to emergency contacts and location sharing when you need help most. Your safety is our
            priority.
          </p>

          {/* Large Panic Button */}
          <div className="mb-8">
            <EmergencyButton />
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Emergency Contacts
              </CardTitle>
              <CardDescription>Manage your trusted contacts who will receive emergency alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/contacts">
                <Button variant="outline" className="w-full bg-transparent">
                  Manage Contacts
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Message Templates
              </CardTitle>
              <CardDescription>Pre-written emergency messages for different situations</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/templates">
                <Button variant="outline" className="w-full bg-transparent">
                  Edit Messages
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Alert History
              </CardTitle>
              <CardDescription>View past emergency alerts and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/history">
                <Button variant="outline" className="w-full bg-transparent">
                  View History
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Safety Tips */}
        <Card className="bg-muted/50 border-border">
          <CardHeader>
            <CardTitle className="text-primary">Safety Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Keep your emergency contacts updated and test the system regularly</li>
              <li>• Share your location with trusted contacts when traveling</li>
              <li>• Set up message templates for different emergency scenarios</li>
              <li>• Ensure your device has location services enabled</li>
              <li>• Mark your most important contacts as "Primary" to receive emergency alerts</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
