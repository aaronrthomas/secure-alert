"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Trash2, Edit, Plus, Phone, Mail, User } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Contact {
  id: string
  name: string
  phone: string
  email?: string
  relationship: string
  isPrimary: boolean
}

const defaultContacts: Contact[] = [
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

export function ContactManagement() {
  const [contacts, setContacts] = useState<Contact[]>(defaultContacts)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    relationship: "",
    isPrimary: false,
  })
  const { toast } = useToast()

  useEffect(() => {
    const storedContacts = localStorage.getItem("emergency-contacts")
    if (storedContacts) {
      setContacts(JSON.parse(storedContacts))
    } else {
      localStorage.setItem("emergency-contacts", JSON.stringify(defaultContacts))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("emergency-contacts", JSON.stringify(contacts))
  }, [contacts])

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      email: "",
      relationship: "",
      isPrimary: false,
    })
  }

  const handleAddContact = () => {
    if (!formData.name || !formData.phone) {
      toast({
        title: "Missing information",
        description: "Name and phone number are required",
        variant: "destructive",
      })
      return
    }

    const newContact: Contact = {
      id: Date.now().toString(),
      name: formData.name,
      phone: formData.phone,
      email: formData.email || undefined,
      relationship: formData.relationship || "Other",
      isPrimary: formData.isPrimary,
    }

    setContacts([...contacts, newContact])
    setIsAddDialogOpen(false)
    resetForm()

    toast({
      title: "Contact added",
      description: `${newContact.name} has been added to your emergency contacts`,
    })
  }

  const handleEditContact = () => {
    if (!editingContact || !formData.name || !formData.phone) {
      toast({
        title: "Missing information",
        description: "Name and phone number are required",
        variant: "destructive",
      })
      return
    }

    const updatedContacts = contacts.map((contact) =>
      contact.id === editingContact.id
        ? {
            ...contact,
            name: formData.name,
            phone: formData.phone,
            email: formData.email || undefined,
            relationship: formData.relationship || "Other",
            isPrimary: formData.isPrimary,
          }
        : contact,
    )

    setContacts(updatedContacts)
    setEditingContact(null)
    resetForm()

    toast({
      title: "Contact updated",
      description: `${formData.name} has been updated`,
    })
  }

  const handleDeleteContact = (contactId: string) => {
    const contactToDelete = contacts.find((c) => c.id === contactId)
    setContacts(contacts.filter((contact) => contact.id !== contactId))

    toast({
      title: "Contact deleted",
      description: `${contactToDelete?.name} has been removed from your emergency contacts`,
    })
  }

  const openEditDialog = (contact: Contact) => {
    setEditingContact(contact)
    setFormData({
      name: contact.name,
      phone: contact.phone,
      email: contact.email || "",
      relationship: contact.relationship,
      isPrimary: contact.isPrimary,
    })
  }

  const closeDialogs = () => {
    setIsAddDialogOpen(false)
    setEditingContact(null)
    resetForm()
  }

  const primaryContacts = contacts.filter((c) => c.isPrimary)
  const secondaryContacts = contacts.filter((c) => !c.isPrimary)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Emergency Contacts</h2>
          <p className="text-muted-foreground">Manage your trusted contacts for emergency situations</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Emergency Contact</DialogTitle>
              <DialogDescription>Add a new contact who will receive emergency alerts</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter contact name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="relationship">Relationship</Label>
                <Select
                  value={formData.relationship}
                  onValueChange={(value) => setFormData({ ...formData, relationship: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Family">Family</SelectItem>
                    <SelectItem value="Friend">Friend</SelectItem>
                    <SelectItem value="Colleague">Colleague</SelectItem>
                    <SelectItem value="Emergency">Emergency Services</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPrimary"
                  checked={formData.isPrimary}
                  onChange={(e) => setFormData({ ...formData, isPrimary: e.target.checked })}
                  className="rounded border-border"
                />
                <Label htmlFor="isPrimary" className="text-sm">
                  Primary contact (will be contacted first)
                </Label>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={closeDialogs}>
                Cancel
              </Button>
              <Button onClick={handleAddContact}>Add Contact</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Primary Contacts */}
      {primaryContacts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Primary Contacts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {primaryContacts.map((contact) => (
              <ContactCard key={contact.id} contact={contact} onEdit={openEditDialog} onDelete={handleDeleteContact} />
            ))}
          </div>
        </div>
      )}

      {/* Secondary Contacts */}
      {secondaryContacts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">Secondary Contacts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {secondaryContacts.map((contact) => (
              <ContactCard key={contact.id} contact={contact} onEdit={openEditDialog} onDelete={handleDeleteContact} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {contacts.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Emergency Contacts</h3>
            <p className="text-muted-foreground mb-4">Add your first emergency contact to get started</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>Add Your First Contact</Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingContact} onOpenChange={() => setEditingContact(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Contact</DialogTitle>
            <DialogDescription>Update contact information</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter contact name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-phone">Phone Number *</Label>
              <Input
                id="edit-phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email">Email (Optional)</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="contact@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-relationship">Relationship</Label>
              <Select
                value={formData.relationship}
                onValueChange={(value) => setFormData({ ...formData, relationship: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Family">Family</SelectItem>
                  <SelectItem value="Friend">Friend</SelectItem>
                  <SelectItem value="Colleague">Colleague</SelectItem>
                  <SelectItem value="Emergency">Emergency Services</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-isPrimary"
                checked={formData.isPrimary}
                onChange={(e) => setFormData({ ...formData, isPrimary: e.target.checked })}
                className="rounded border-border"
              />
              <Label htmlFor="edit-isPrimary" className="text-sm">
                Primary contact (will be contacted first)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialogs}>
              Cancel
            </Button>
            <Button onClick={handleEditContact}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface ContactCardProps {
  contact: Contact
  onEdit: (contact: Contact) => void
  onDelete: (contactId: string) => void
}

function ContactCard({ contact, onEdit, onDelete }: ContactCardProps) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              {contact.name}
              {contact.isPrimary && (
                <Badge variant="secondary" className="text-xs">
                  Primary
                </Badge>
              )}
            </CardTitle>
            <CardDescription>{contact.relationship}</CardDescription>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => onEdit(contact)} className="h-8 w-8 p-0">
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(contact.id)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Phone className="h-4 w-4 text-muted-foreground" />
          <span className="font-mono">{contact.phone}</span>
        </div>
        {contact.email && (
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{contact.email}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
