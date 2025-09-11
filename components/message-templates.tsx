"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Trash2, Edit, Plus, MessageSquare, Copy, Check } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface MessageTemplate {
  id: string
  title: string
  message: string
  category: string
  isDefault: boolean
}

const defaultTemplates: MessageTemplate[] = [
  {
    id: "1",
    title: "General Emergency",
    message:
      "EMERGENCY: I need immediate help! Please contact me or call emergency services. My current location will be shared with this message.",
    category: "Emergency",
    isDefault: true,
  },
  {
    id: "2",
    title: "Medical Emergency",
    message:
      "MEDICAL EMERGENCY: I need urgent medical assistance! Please call 911 and come to my location immediately.",
    category: "Medical",
    isDefault: true,
  },
  {
    id: "3",
    title: "Safety Concern",
    message:
      "I'm in an unsafe situation and need help. Please check on me or contact authorities if you don't hear from me soon.",
    category: "Safety",
    isDefault: true,
  },
  {
    id: "4",
    title: "Travel Emergency",
    message:
      "I'm having an emergency while traveling. Please contact local authorities at my location and notify my family.",
    category: "Travel",
    isDefault: false,
  },
]

export function MessageTemplates() {
  const [templates, setTemplates] = useState<MessageTemplate[]>(defaultTemplates)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    category: "",
    isDefault: false,
  })
  const { toast } = useToast()

  const resetForm = () => {
    setFormData({
      title: "",
      message: "",
      category: "",
      isDefault: false,
    })
  }

  const handleAddTemplate = () => {
    if (!formData.title || !formData.message) {
      toast({
        title: "Missing information",
        description: "Title and message are required",
        variant: "destructive",
      })
      return
    }

    const newTemplate: MessageTemplate = {
      id: Date.now().toString(),
      title: formData.title,
      message: formData.message,
      category: formData.category || "Custom",
      isDefault: formData.isDefault,
    }

    setTemplates([...templates, newTemplate])
    setIsAddDialogOpen(false)
    resetForm()

    toast({
      title: "Template added",
      description: `"${newTemplate.title}" has been added to your message templates`,
    })
  }

  const handleEditTemplate = () => {
    if (!editingTemplate || !formData.title || !formData.message) {
      toast({
        title: "Missing information",
        description: "Title and message are required",
        variant: "destructive",
      })
      return
    }

    const updatedTemplates = templates.map((template) =>
      template.id === editingTemplate.id
        ? {
            ...template,
            title: formData.title,
            message: formData.message,
            category: formData.category || "Custom",
            isDefault: formData.isDefault,
          }
        : template,
    )

    setTemplates(updatedTemplates)
    setEditingTemplate(null)
    resetForm()

    toast({
      title: "Template updated",
      description: `"${formData.title}" has been updated`,
    })
  }

  const handleDeleteTemplate = (templateId: string) => {
    const templateToDelete = templates.find((t) => t.id === templateId)
    if (templateToDelete?.isDefault) {
      toast({
        title: "Cannot delete default template",
        description: "Default templates cannot be deleted, but you can edit them",
        variant: "destructive",
      })
      return
    }

    setTemplates(templates.filter((template) => template.id !== templateId))

    toast({
      title: "Template deleted",
      description: `"${templateToDelete?.title}" has been removed`,
    })
  }

  const handleCopyMessage = async (template: MessageTemplate) => {
    try {
      await navigator.clipboard.writeText(template.message)
      setCopiedId(template.id)
      setTimeout(() => setCopiedId(null), 2000)

      toast({
        title: "Message copied",
        description: "Template message copied to clipboard",
      })
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy message to clipboard",
        variant: "destructive",
      })
    }
  }

  const openEditDialog = (template: MessageTemplate) => {
    setEditingTemplate(template)
    setFormData({
      title: template.title,
      message: template.message,
      category: template.category,
      isDefault: template.isDefault,
    })
  }

  const closeDialogs = () => {
    setIsAddDialogOpen(false)
    setEditingTemplate(null)
    resetForm()
  }

  const groupedTemplates = templates.reduce(
    (acc, template) => {
      const category = template.category
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(template)
      return acc
    },
    {} as Record<string, MessageTemplate[]>,
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Message Templates</h2>
          <p className="text-muted-foreground">Pre-written messages for different emergency situations</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Message Template</DialogTitle>
              <DialogDescription>Create a new emergency message template for quick access</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Template Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Car Breakdown Emergency"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Emergency">Emergency</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                    <SelectItem value="Safety">Safety</SelectItem>
                    <SelectItem value="Travel">Travel</SelectItem>
                    <SelectItem value="Work">Work</SelectItem>
                    <SelectItem value="Custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message Content *</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Enter your emergency message..."
                  rows={4}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Your location will be automatically included when the alert is sent
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="rounded border-border"
                />
                <Label htmlFor="isDefault" className="text-sm">
                  Set as default template (will appear first in emergency selection)
                </Label>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={closeDialogs}>
                Cancel
              </Button>
              <Button onClick={handleAddTemplate}>Add Template</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Template Groups */}
      {Object.entries(groupedTemplates).map(([category, categoryTemplates]) => (
        <div key={category}>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            {category} Templates
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {categoryTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onEdit={openEditDialog}
                onDelete={handleDeleteTemplate}
                onCopy={handleCopyMessage}
                isCopied={copiedId === template.id}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Empty State */}
      {templates.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Message Templates</h3>
            <p className="text-muted-foreground mb-4">Create your first message template for emergency situations</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>Create Your First Template</Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingTemplate} onOpenChange={() => setEditingTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
            <DialogDescription>Update your message template</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Template Title *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Car Breakdown Emergency"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                  <SelectItem value="Medical">Medical</SelectItem>
                  <SelectItem value="Safety">Safety</SelectItem>
                  <SelectItem value="Travel">Travel</SelectItem>
                  <SelectItem value="Work">Work</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-message">Message Content *</Label>
              <Textarea
                id="edit-message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Enter your emergency message..."
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Your location will be automatically included when the alert is sent
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="rounded border-border"
              />
              <Label htmlFor="edit-isDefault" className="text-sm">
                Set as default template (will appear first in emergency selection)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialogs}>
              Cancel
            </Button>
            <Button onClick={handleEditTemplate}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface TemplateCardProps {
  template: MessageTemplate
  onEdit: (template: MessageTemplate) => void
  onDelete: (templateId: string) => void
  onCopy: (template: MessageTemplate) => void
  isCopied: boolean
}

function TemplateCard({ template, onEdit, onDelete, onCopy, isCopied }: TemplateCardProps) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base flex items-center gap-2 mb-1">
              {template.title}
              {template.isDefault && (
                <Badge variant="secondary" className="text-xs">
                  Default
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-xs">{template.category}</CardDescription>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy(template)}
              className="h-8 w-8 p-0"
              title="Copy message"
            >
              {isCopied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(template)}
              className="h-8 w-8 p-0"
              title="Edit template"
            >
              <Edit className="h-4 w-4" />
            </Button>
            {!template.isDefault && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(template.id)}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                title="Delete template"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground leading-relaxed">{template.message}</p>
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground">+ Location will be automatically included</p>
        </div>
      </CardContent>
    </Card>
  )
}
