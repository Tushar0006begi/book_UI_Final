"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { User, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { API_BASE_URL } from "@/lib/api"

export default function AuthorProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    penName: "",
    email: "",
    bio: "",
    website: "",
    paymentInfo: {
      bankName: "",
      accountNumber: "",
      routingNumber: "",
      taxId: ""
    }
  })

  useEffect(() => {
    const fetchProfile = async () => {
      const authorId = localStorage.getItem("authorId")
      const token = localStorage.getItem("token")
      if (!authorId || !token) return
      
      try {
        const response = await fetch(`${API_BASE_URL}/api/author/profile/${authorId}`, {
          headers: { "Authorization": `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success && data.author) {
          const fullName = data.author.name || ""
          const firstSpaceIdx = fullName.indexOf(' ')
          const firstName = firstSpaceIdx === -1 ? fullName : fullName.slice(0, firstSpaceIdx)
          const lastName = firstSpaceIdx === -1 ? "" : fullName.slice(firstSpaceIdx + 1)

          setFormData({
            firstName,
            lastName,
            penName: data.author.penName || "",
            email: data.author.email || "",
            bio: data.author.bio || "",
            website: data.author.website || "",
            paymentInfo: {
              bankName: data.author.paymentInfo?.bankName || "",
              accountNumber: data.author.paymentInfo?.accountNumber || "",
              routingNumber: data.author.paymentInfo?.routingNumber || "",
              taxId: data.author.paymentInfo?.taxId || ""
            }
          })
        }
      } catch (error) {
        toast.error("Failed to load profile")
      } finally {
        setLoading(false)
      }
    }
    
    fetchProfile()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({
      ...prev,
      paymentInfo: { ...prev.paymentInfo, [id]: value }
    }))
  }

  const handleSubmit = async () => {
    const authorId = localStorage.getItem("authorId")
    const token = localStorage.getItem("token")
    if (!authorId || !token) return
    
    setSaving(true)
    try {
      const submitData = {
        ...formData,
        name: `${formData.firstName} ${formData.lastName}`.trim()
      }

      const response = await fetch(`${API_BASE_URL}/api/author/profile/${authorId}`, {
        method: "PUT",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(submitData)
      })
      const data = await response.json()
      if (data.success) {
        toast.success("Profile updated successfully!")
      } else {
        toast.error(data.message || "Failed to update profile")
      }
    } catch (error) {
      toast.error("An error occurred while saving")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Author Profile</h1>
        <p className="text-muted-foreground">Manage your author information and payment details</p>
      </div>

      <div className="max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
                <User className="h-10 w-10 text-muted-foreground" />
              </div>
              <Button variant="outline" className="bg-transparent">
                Upload Photo
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" value={formData.firstName} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" value={formData.lastName} onChange={handleChange} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={formData.email} onChange={handleChange} disabled />
              <p className="text-xs text-muted-foreground">Email address cannot be changed.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Biography</Label>
              <Textarea
                id="bio"
                rows={6}
                placeholder="Tell readers about yourself..."
                value={formData.bio}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input id="website" type="url" placeholder="https://yourwebsite.com" value={formData.website} onChange={handleChange} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <Input id="bankName" placeholder="Enter bank name" value={formData.paymentInfo.bankName} onChange={handlePaymentChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input id="accountNumber" placeholder="Enter account number" value={formData.paymentInfo.accountNumber} onChange={handlePaymentChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="routingNumber">Routing Number</Label>
              <Input id="routingNumber" placeholder="Enter routing number" value={formData.paymentInfo.routingNumber} onChange={handlePaymentChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxId">Tax ID / EIN</Label>
              <Input id="taxId" placeholder="Enter tax identification number" value={formData.paymentInfo.taxId} onChange={handlePaymentChange} />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button size="lg" onClick={handleSubmit} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
          <Button size="lg" variant="outline" className="bg-transparent" disabled={saving}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}
