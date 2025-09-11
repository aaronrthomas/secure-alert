"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle, MapPin, Phone } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"

interface Location {
  latitude: number
  longitude: number
  accuracy?: number
}

interface Contact {
  id: string
  name: string
  phone: string
  email?: string
  relationship: string
  isPrimary: boolean
}

const getStoredContacts = (): Contact[] => {
  if (typeof window === "undefined") return []

  const stored = localStorage.getItem("emergency-contacts")
  if (stored) {
    return JSON.parse(stored)
  }

  // Default contacts if none stored
  return [
    {
      id: "1",
      name: "Mom",
      phone: "+1 (555) 123-4567",
      email: "mom@example.com",
      relationship: "Family",
      isPrimary: true,
    },
    {
      id: "2",
      name: "Dad",
      phone: "+1 (555) 987-6543",
      email: "dad@example.com",
      relationship: "Family",
      isPrimary: false,
    },
    {
      id: "3",
      name: "Emergency Services",
      phone: "911",
      relationship: "Emergency",
      isPrimary: true,
    },
  ]
}

const saveAlertToHistory = (alertData: any) => {
  if (typeof window === "undefined") return

  const existingAlerts = JSON.parse(localStorage.getItem("alert-history") || "[]")
  const newAlert = {
    id: Date.now().toString(),
    ...alertData,
    status: "sent",
  }

  existingAlerts.unshift(newAlert)
  localStorage.setItem("alert-history", JSON.stringify(existingAlerts.slice(0, 50))) // Keep last 50 alerts
}

export function EmergencyButton() {
  const [isPressed, setIsPressed] = useState(false)
  const [progress, setProgress] = useState(0)
  const [location, setLocation] = useState<Location | null>(null)
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [alertSent, setAlertSent] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])
  const timeoutRef = useRef<NodeJS.Timeout>()
  const intervalRef = useRef<NodeJS.Timeout>()
  const { toast } = useToast()

  const HOLD_DURATION = 3000 // 3 seconds

  useEffect(() => {
    // Get location on component mount
    getCurrentLocation()
    loadContacts()
  }, [])

  const loadContacts = () => {
    setContacts(getStoredContacts())
  }

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "emergency-contacts") {
        loadContacts()
      }
    }

    window.addEventListener("storage", handleStorageChange)

    // Also listen for focus events to reload contacts when user returns from contacts page
    const handleFocus = () => {
      loadContacts()
    }

    window.addEventListener("focus", handleFocus)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("focus", handleFocus)
    }
  }, [])

  const getCurrentLocation = () => {
    setIsGettingLocation(true)

    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support location services",
        variant: "destructive",
      })
      setIsGettingLocation(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        })
        setIsGettingLocation(false)
        toast({
          title: "Location updated",
          description: "Your current location has been captured",
        })
      },
      (error) => {
        console.error("Location error:", error)
        setIsGettingLocation(false)
        toast({
          title: "Location unavailable",
          description: "Unable to get your location. Emergency alert will be sent without location.",
          variant: "destructive",
        })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      },
    )
  }

  const handleMouseDown = () => {
    setIsPressed(true)
    setProgress(0)

    // Start progress animation
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 100 / (HOLD_DURATION / 100)
        return Math.min(newProgress, 100)
      })
    }, 100)

    // Set timeout for emergency alert
    timeoutRef.current = setTimeout(() => {
      sendEmergencyAlert()
    }, HOLD_DURATION)
  }

  const handleMouseUp = () => {
    setIsPressed(false)
    setProgress(0)

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
  }

  const sendEmergencyAlert = async () => {
    setIsPressed(false)
    setProgress(0)
    setAlertSent(true)

    // Clear intervals
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)

    const currentContacts = getStoredContacts()
    const primaryContacts = currentContacts.filter((contact) => contact.isPrimary)

    if (primaryContacts.length === 0) {
      toast({
        title: "No Primary Contacts Found",
        description: "Please add primary contacts in the Contacts section to receive emergency alerts.",
        variant: "destructive",
        duration: 8000,
      })
      setAlertSent(false)
      return
    }

    // Create alert message
    const locationText = location
      ? `My location: https://maps.google.com/maps?q=${location.latitude},${location.longitude}`
      : "Location unavailable"

    const alertMessage = `🚨 EMERGENCY ALERT 🚨\n\nI need immediate help! Please contact me or emergency services.\n\n${locationText}\n\nSent from SecureAlert at ${new Date().toLocaleString()}`

    console.log(
      "[v0] Sending emergency alert to primary contacts:",
      primaryContacts.map((c) => c.name),
    )

    try {
      const response = await fetch("/api/send-alert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: alertMessage,
          location: location,
          contacts: primaryContacts.map((c) => ({
            name: c.name,
            phone: c.phone,
            email: c.email,
          })),
        }),
      })

      const result = await response.json()
      console.log("[v0] Alert API response:", result)

      if (result.success) {
        // Save to alert history
        const alertData = {
          timestamp: new Date().toISOString(),
          location: location,
          message: alertMessage,
          contactsNotified: primaryContacts.map((c) => ({ name: c.name, phone: c.phone, email: c.email })),
          type: "emergency",
          results: result.results,
        }
        saveAlertToHistory(alertData)

        const { sent, failed } = result.summary

        if (failed === 0) {
          toast({
            title: "✅ Emergency Alert Sent Successfully!",
            description: `Alert sent to ${sent} primary contact(s): ${primaryContacts.map((c) => c.name).join(", ")}`,
            duration: 8000,
          })
        } else {
          const failedContacts = result.results.filter((r: any) => r.status === "failed").map((r: any) => r.contact)

          toast({
            title: "⚠️ Alert Partially Sent",
            description: `Sent to ${sent} contacts. Failed: ${failedContacts.join(", ")}`,
            variant: "destructive",
            duration: 8000,
          })
        }
      } else {
        throw new Error(result.error || "Failed to send alert")
      }
    } catch (error) {
      console.error("[v0] Failed to send emergency alert:", error)
      toast({
        title: "❌ Alert Failed",
        description: "Failed to send emergency alert. Please try again or contact emergency services directly.",
        variant: "destructive",
        duration: 10000,
      })
    }

    // Reset after 5 seconds
    setTimeout(() => {
      setAlertSent(false)
    }, 5000)
  }

  const formatLocation = (loc: Location) => {
    return `${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}`
  }

  const primaryContacts = contacts.filter((c) => c.isPrimary)

  return (
    <div className="space-y-6">
      {/* Emergency Button */}
      <div className="text-center">
        <div className="relative inline-block">
          <Button
            size="lg"
            className={`h-40 w-40 rounded-full text-xl font-bold transition-all duration-200 ${
              isPressed
                ? "bg-destructive/80 scale-95"
                : alertSent
                  ? "bg-primary hover:bg-primary/90"
                  : "bg-destructive hover:bg-destructive/90"
            } text-white shadow-lg`}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchEnd={handleMouseUp}
            disabled={alertSent}
          >
            {alertSent ? (
              <div className="flex flex-col items-center gap-2">
                <Phone className="h-8 w-8" />
                <span className="text-sm">ALERT SENT</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <AlertTriangle className="h-8 w-8" />
                <span>EMERGENCY</span>
              </div>
            )}
          </Button>

          {/* Progress Ring */}
          {isPressed && (
            <div className="absolute inset-0 rounded-full">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  className="text-white/30"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                  className="text-white transition-all duration-100 ease-linear"
                />
              </svg>
            </div>
          )}
        </div>

        <p className="text-sm text-muted-foreground mt-4">
          {alertSent
            ? `Emergency alert sent to ${primaryContacts.length} primary contact(s)`
            : "Press and hold for 3 seconds to send emergency alert"}
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Location Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4" />
              Location Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isGettingLocation ? (
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <span className="text-sm text-muted-foreground">Getting location...</span>
              </div>
            ) : location ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-primary rounded-full" />
                  <span className="text-sm text-foreground">Location available</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">{formatLocation(location)}</p>
                {location.accuracy && (
                  <p className="text-xs text-muted-foreground">Accuracy: ±{Math.round(location.accuracy)}m</p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-destructive rounded-full" />
                  <span className="text-sm text-muted-foreground">Location unavailable</span>
                </div>
                <Button variant="outline" size="sm" onClick={getCurrentLocation} className="text-xs bg-transparent">
                  Retry Location
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency Contacts Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Phone className="h-4 w-4" />
              Emergency Contacts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {primaryContacts.length > 0 ? (
                <>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 bg-primary rounded-full" />
                    <span className="text-sm text-foreground">
                      {primaryContacts.length} primary contact{primaryContacts.length !== 1 ? "s" : ""} configured
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{primaryContacts.map((c) => c.name).join(", ")}</p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 bg-destructive rounded-full" />
                    <span className="text-sm text-muted-foreground">No primary contacts</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Add primary contacts to receive alerts</p>
                </>
              )}
              <a href="/contacts">
                <Button variant="outline" size="sm" className="text-xs bg-transparent">
                  Manage Contacts
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar for Press and Hold */}
      {isPressed && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-foreground font-medium">Sending Emergency Alert...</span>
                <span className="text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">Release to cancel • Keep holding to send alert</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
