"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  Calendar,
  Search,
  Filter,
  Eye,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface AlertRecord {
  id: string
  timestamp: string
  status: "sent" | "delivered" | "acknowledged" | "failed"
  message: string
  location?: {
    latitude: number
    longitude: number
    address?: string
  }
  contactsNotified: string[]
  templateUsed?: string
  responseTime?: number
}

const mockAlerts: AlertRecord[] = [
  {
    id: "1",
    timestamp: "2024-01-15T14:30:00Z",
    status: "acknowledged",
    message: "EMERGENCY: I need immediate help! Please contact me or call emergency services.",
    location: {
      latitude: 40.7128,
      longitude: -74.006,
      address: "123 Main St, New York, NY 10001",
    },
    contactsNotified: ["Mom", "Dad", "Emergency Services"],
    templateUsed: "General Emergency",
    responseTime: 45,
  },
  {
    id: "2",
    timestamp: "2024-01-10T09:15:00Z",
    status: "delivered",
    message:
      "MEDICAL EMERGENCY: I need urgent medical assistance! Please call 911 and come to my location immediately.",
    location: {
      latitude: 40.7589,
      longitude: -73.9851,
      address: "Central Park, New York, NY",
    },
    contactsNotified: ["Mom", "Emergency Services"],
    templateUsed: "Medical Emergency",
    responseTime: 120,
  },
  {
    id: "3",
    timestamp: "2024-01-05T18:45:00Z",
    status: "sent",
    message:
      "I'm in an unsafe situation and need help. Please check on me or contact authorities if you don't hear from me soon.",
    contactsNotified: ["Dad", "Best Friend"],
    templateUsed: "Safety Concern",
  },
  {
    id: "4",
    timestamp: "2024-01-02T22:20:00Z",
    status: "failed",
    message: "EMERGENCY: I need immediate help! Please contact me or call emergency services.",
    contactsNotified: ["Mom"],
    templateUsed: "General Emergency",
  },
]

export function AlertHistory() {
  const [alerts, setAlerts] = useState<AlertRecord[]>(mockAlerts)
  const [selectedAlert, setSelectedAlert] = useState<AlertRecord | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  const filteredAlerts = alerts.filter((alert) => {
    const matchesStatus = filterStatus === "all" || alert.status === filterStatus
    const matchesSearch =
      searchTerm === "" ||
      alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.templateUsed?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.contactsNotified.some((contact) => contact.toLowerCase().includes(searchTerm.toLowerCase()))

    return matchesStatus && matchesSearch
  })

  const getStatusIcon = (status: AlertRecord["status"]) => {
    switch (status) {
      case "sent":
        return <Clock className="h-4 w-4" />
      case "delivered":
        return <CheckCircle className="h-4 w-4" />
      case "acknowledged":
        return <CheckCircle className="h-4 w-4" />
      case "failed":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: AlertRecord["status"]) => {
    switch (status) {
      case "sent":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "delivered":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "acknowledged":
        return "bg-primary/10 text-primary"
      case "failed":
        return "bg-destructive/10 text-destructive"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const formatLocation = (location: AlertRecord["location"]) => {
    if (!location) return "Location unavailable"
    return location.address || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
  }

  const handleRetryAlert = (alertId: string) => {
    const updatedAlerts = alerts.map((alert) =>
      alert.id === alertId ? { ...alert, status: "sent" as const, timestamp: new Date().toISOString() } : alert,
    )
    setAlerts(updatedAlerts)

    toast({
      title: "Alert resent",
      description: "Emergency alert has been sent again to your contacts",
    })
  }

  const clearHistory = () => {
    setAlerts([])
    toast({
      title: "History cleared",
      description: "All alert history has been removed",
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Alert History</h2>
          <p className="text-muted-foreground">View and manage your emergency alert history</p>
        </div>

        {alerts.length > 0 && (
          <Button
            variant="outline"
            onClick={clearHistory}
            className="text-destructive hover:text-destructive bg-transparent"
          >
            Clear History
          </Button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search alerts, templates, or contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Alert List */}
      {filteredAlerts.length > 0 ? (
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onViewDetails={setSelectedAlert}
              onRetry={handleRetryAlert}
              getStatusIcon={getStatusIcon}
              getStatusColor={getStatusColor}
              formatTimestamp={formatTimestamp}
            />
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {searchTerm || filterStatus !== "all" ? "No matching alerts" : "No Alert History"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || filterStatus !== "all"
                ? "Try adjusting your search or filter criteria"
                : "Your emergency alerts will appear here once you send them"}
            </p>
            {(searchTerm || filterStatus !== "all") && (
              <div className="flex gap-2 justify-center">
                <Button variant="outline" onClick={() => setSearchTerm("")}>
                  Clear Search
                </Button>
                <Button variant="outline" onClick={() => setFilterStatus("all")}>
                  Clear Filter
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Alert Details Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-primary" />
              Alert Details
            </DialogTitle>
            <DialogDescription>
              Emergency alert sent on {selectedAlert && formatTimestamp(selectedAlert.timestamp).date}
            </DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-6">
              {/* Status and Timestamp */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(selectedAlert.status)}
                  <Badge className={getStatusColor(selectedAlert.status)}>
                    {selectedAlert.status.charAt(0).toUpperCase() + selectedAlert.status.slice(1)}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatTimestamp(selectedAlert.timestamp).date} at {formatTimestamp(selectedAlert.timestamp).time}
                </div>
              </div>

              {/* Message */}
              <div>
                <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Message Sent
                </h4>
                <div className="bg-muted/50 p-3 rounded-md">
                  <p className="text-sm">{selectedAlert.message}</p>
                </div>
                {selectedAlert.templateUsed && (
                  <p className="text-xs text-muted-foreground mt-2">Template used: {selectedAlert.templateUsed}</p>
                )}
              </div>

              {/* Location */}
              {selectedAlert.location && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Location Shared
                  </h4>
                  <div className="bg-muted/50 p-3 rounded-md">
                    <p className="text-sm">{formatLocation(selectedAlert.location)}</p>
                    <p className="text-xs text-muted-foreground mt-1 font-mono">
                      {selectedAlert.location.latitude.toFixed(6)}, {selectedAlert.location.longitude.toFixed(6)}
                    </p>
                  </div>
                </div>
              )}

              {/* Contacts Notified */}
              <div>
                <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Contacts Notified
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedAlert.contactsNotified.map((contact, index) => (
                    <Badge key={index} variant="outline">
                      {contact}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Response Time */}
              {selectedAlert.responseTime && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Response Time
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    First response received in {selectedAlert.responseTime} seconds
                  </p>
                </div>
              )}

              {/* Actions */}
              {selectedAlert.status === "failed" && (
                <div className="pt-4 border-t">
                  <Button
                    onClick={() => {
                      handleRetryAlert(selectedAlert.id)
                      setSelectedAlert(null)
                    }}
                    className="w-full"
                  >
                    Retry Alert
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface AlertCardProps {
  alert: AlertRecord
  onViewDetails: (alert: AlertRecord) => void
  onRetry: (alertId: string) => void
  getStatusIcon: (status: AlertRecord["status"]) => React.ReactNode
  getStatusColor: (status: AlertRecord["status"]) => string
  formatTimestamp: (timestamp: string) => { date: string; time: string }
}

function AlertCard({ alert, onViewDetails, onRetry, getStatusIcon, getStatusColor, formatTimestamp }: AlertCardProps) {
  const { date, time } = formatTimestamp(alert.timestamp)

  return (
    <Card className="border-border hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge className={getStatusColor(alert.status)}>
                <span className="flex items-center gap-1">
                  {getStatusIcon(alert.status)}
                  {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                </span>
              </Badge>
              {alert.templateUsed && (
                <Badge variant="outline" className="text-xs">
                  {alert.templateUsed}
                </Badge>
              )}
            </div>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              {date} at {time}
            </CardTitle>
            <CardDescription className="flex items-center gap-4 mt-1">
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {alert.contactsNotified.length} contacts
              </span>
              {alert.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  Location shared
                </span>
              )}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => onViewDetails(alert)} className="h-8 px-2">
              <Eye className="h-4 w-4" />
            </Button>
            {alert.status === "failed" && (
              <Button variant="outline" size="sm" onClick={() => onRetry(alert.id)} className="h-8 px-3 text-xs">
                Retry
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2">{alert.message}</p>
        {alert.responseTime && <p className="text-xs text-primary mt-2">Response received in {alert.responseTime}s</p>}
      </CardContent>
    </Card>
  )
}
