"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, DollarSign, Save } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"
import { toast } from "sonner"

export default function PublisherSalesPage() {
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  
  const [selectedBook, setSelectedBook] = useState<string>("")
  const [quantity, setQuantity] = useState<number>(1)
  const [format, setFormat] = useState<string>("physical")
  const [totalRevenue, setTotalRevenue] = useState<string>("")

  useEffect(() => {
    async function fetchBooks() {
      const token = localStorage.getItem("token")
      if (!token) return
      try {
        const response = await fetch(`${API_BASE_URL}/api/publisher/books`, {
          headers: { "Authorization": `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success) {
          setBooks(data.books)
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchBooks()
  }, [])

  // Auto-calculate expected revenue when book or quantity changes
  useEffect(() => {
    if (selectedBook && quantity > 0) {
      const book = books.find(b => b._id === selectedBook)
      if (book) {
        setTotalRevenue((book.price * quantity).toFixed(2))
      }
    }
  }, [selectedBook, quantity, books])

  const handleRecordSale = async () => {
    if (!selectedBook) {
      toast.error("Please select a book")
      return
    }
    if (quantity < 1) {
      toast.error("Quantity must be at least 1")
      return
    }
    if (!totalRevenue || isNaN(Number(totalRevenue))) {
      toast.error("Please enter a valid revenue amount")
      return
    }

    setSubmitting(true)
    const token = localStorage.getItem("token")
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/sales`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          bookId: selectedBook,
          quantity: quantity,
          amount: Number(totalRevenue),
          formatSold: format
        })
      })
      
      const data = await response.json()
      if (data.success) {
        toast.success(`Successfully logged ${quantity} sales!`)
        // Reset form
        setSelectedBook("")
        setQuantity(1)
        setTotalRevenue("")
      } else {
        toast.error(data.message || "Failed to log sale")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setSubmitting(false)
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
        <h1 className="text-4xl font-bold mb-2">Offline Sales</h1>
        <p className="text-muted-foreground">Manually log physical books sold to bookstores, events, or wholesale</p>
      </div>

      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-primary" />
              Record Bulk Sale
            </CardTitle>
            <CardDescription>
              Logging sales here will calculate author royalties and automatically deduct physical stock from your inventory.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            <div className="space-y-2">
              <Label>Select Book</Label>
              <Select value={selectedBook} onValueChange={setSelectedBook}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a book from catalog" />
                </SelectTrigger>
                <SelectContent>
                  {books.map(book => (
                    <SelectItem key={book._id} value={book._id}>
                      {book.title} (by {book.author?.name}) - ${book.price}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Format Sold</Label>
                <Select value={format} onValueChange={setFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="physical">Physical (Deducts Stock)</SelectItem>
                    <SelectItem value="digital">Digital</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Quantity Sold</Label>
                <Input 
                  type="number" 
                  min="1" 
                  value={quantity} 
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 0)} 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Total Revenue Received ($)</Label>
              <p className="text-xs text-muted-foreground mb-1">
                You can override this if you sold them at a bulk/wholesale discount. 
                Author royalties will be calculated as a percentage of this final total.
              </p>
              <Input 
                type="number" 
                step="0.01"
                min="0"
                value={totalRevenue} 
                onChange={(e) => setTotalRevenue(e.target.value)} 
                placeholder="0.00"
              />
            </div>

            <Button 
              className="w-full" 
              size="lg" 
              onClick={handleRecordSale}
              disabled={submitting || !selectedBook}
            >
              {submitting ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <Save className="h-5 w-5 mr-2" />}
              Log Sale to Dashboard
            </Button>

          </CardContent>
        </Card>
      </div>
    </div>
  )
}
