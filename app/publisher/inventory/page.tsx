"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Package, AlertCircle, Loader2, Save } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"
import { toast } from "sonner"

export default function InventoryPage() {
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [editStates, setEditStates] = useState<{ [key: string]: any }>({})

  const fetchBooks = async () => {
    const token = localStorage.getItem("token")
    if (!token) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/books`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setBooks(data.books)
        const initialStates: { [key: string]: any } = {}
        data.books.forEach((book: any) => {
          initialStates[book._id] = {
            format: book.format || "digital",
            stock: book.stock || 0,
            printOnDemand: book.printOnDemand || false,
            isbn: book.isbn || ""
          }
        })
        setEditStates(initialStates)
      } else {
        toast.error("Failed to load inventory")
      }
    } catch {
      toast.error("An error occurred")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBooks() }, [])

  const handleUpdate = async (bookId: string) => {
    const token = localStorage.getItem("token")
    setUpdatingId(bookId)
    const state = editStates[bookId]

    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/books/${bookId}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          format: state.format,
          stock: state.format === "digital" ? 0 : Number(state.stock),
          printOnDemand: state.printOnDemand,
          isbn: state.isbn
        })
      })
      const data = await response.json()
      if (data.success) {
        toast.success("Inventory updated successfully")
        setBooks(books.map(b => b._id === bookId ? { ...b, ...data.book } : b))
      } else {
        toast.error("Update failed")
      }
    } catch {
      toast.error("Failed to update inventory")
    } finally {
      setUpdatingId(null)
    }
  }

  const updateState = (bookId: string, field: string, value: any) => {
    setEditStates(prev => ({
      ...prev,
      [bookId]: { ...prev[bookId], [field]: value }
    }))
  }

  const lowStockThreshold = 50
  const isLowStock = (bookId: string) => {
    const state = editStates[bookId]
    if (!state) return false
    return (state.format === "physical" || state.format === "both") && state.stock > 0 && state.stock <= lowStockThreshold
  }

  const totalPhysicalBooks = books.filter(b => b.format === "physical" || b.format === "both").length
  const lowStockItems = books.filter(b => (b.format === "physical" || b.format === "both") && b.stock > 0 && b.stock <= lowStockThreshold).length
  const podItems = books.filter(b => b.printOnDemand).length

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
        <h1 className="text-4xl font-bold mb-2">Inventory Management</h1>
        <p className="text-muted-foreground">Manage book formats, stock levels, and print-on-demand settings</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Physical/Both Titles</p>
              <Package className="h-5 w-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{totalPhysicalBooks}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Low Stock Alerts (&lt;= {lowStockThreshold})</p>
              <AlertCircle className="h-5 w-5 text-destructive" />
            </div>
            <p className="text-3xl font-bold">{lowStockItems}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Print-on-Demand</p>
              <Package className="h-5 w-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{podItems}</p>
          </CardContent>
        </Card>
      </div>

      {/* Inventory List */}
      <div className="space-y-4">
        {books.length === 0 ? (
          <Card><CardContent className="py-20 text-center text-muted-foreground">No books found in inventory.</CardContent></Card>
        ) : (
          books.map((book) => {
            const state = editStates[book._id] || {}
            const lowStock = isLowStock(book._id)

            return (
              <Card key={book._id} className={lowStock ? "border-orange-500/50" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="mb-2">{book.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">by {book.author?.name || "Unknown Author"}</p>
                    </div>
                    {lowStock ? (
                      <Badge variant="destructive">Low Stock</Badge>
                    ) : state.format === "digital" ? (
                      <Badge variant="secondary">Digital (Unlimited)</Badge>
                    ) : (
                      <Badge>In Stock</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4 items-end">
                    
                    {/* Format */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Format</p>
                      <Select 
                        value={state.format} 
                        onValueChange={v => updateState(book._id, "format", v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="digital">Digital</SelectItem>
                          <SelectItem value="physical">Physical</SelectItem>
                          <SelectItem value="both">Both</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Stock */}
                    <div>
                      <Label htmlFor={`stock-${book._id}`} className="text-sm text-muted-foreground mb-2 block">
                        Stock Level
                      </Label>
                      <Input
                        id={`stock-${book._id}`}
                        type="number"
                        min="0"
                        value={state.format === "digital" ? "" : state.stock}
                        onChange={e => updateState(book._id, "stock", e.target.value)}
                        disabled={state.format === "digital"}
                        placeholder={state.format === "digital" ? "Unlimited" : "0"}
                      />
                    </div>

                    {/* Print on Demand */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Print-on-Demand</p>
                      <Select 
                        value={state.printOnDemand ? "enabled" : "disabled"}
                        onValueChange={v => updateState(book._id, "printOnDemand", v === "enabled")}
                        disabled={state.format === "digital"}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="enabled">Enabled</SelectItem>
                          <SelectItem value="disabled">Disabled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* ISBN */}
                    <div>
                      <Label htmlFor={`isbn-${book._id}`} className="text-sm text-muted-foreground mb-2 block">
                        ISBN
                      </Label>
                      <Input
                        id={`isbn-${book._id}`}
                        type="text"
                        value={state.isbn}
                        onChange={e => updateState(book._id, "isbn", e.target.value)}
                        placeholder="e.g. 978-..."
                      />
                    </div>

                    {/* Action */}
                    <div>
                      <Button 
                        variant="outline" 
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground border-0" 
                        onClick={() => handleUpdate(book._id)}
                        disabled={updatingId === book._id}
                      >
                        {updatingId === book._id ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Save className="h-4 w-4 mr-2"/>}
                        Save
                      </Button>
                    </div>
                  </div>
                  
                  {lowStock && (
                    <div className="flex items-center gap-2 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg mt-2">
                      <AlertCircle className="h-4 w-4 text-orange-600" />
                      <p className="text-sm text-orange-600">
                        Physical stock is running low ({state.stock} remaining). Consider printing more or enabling Print-on-Demand.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
