"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Upload, DollarSign, BookOpen, Loader2, Edit2, CheckCircle2, XCircle, Clock, Search, TrendingUp } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"
import { toast } from "sonner"

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft", color: "secondary" },
  { value: "active", label: "Live / Active", color: "default" },
  { value: "inactive", label: "Inactive", color: "outline" },
  { value: "archived", label: "Archived", color: "destructive" },
]

export default function PublisherBooksPage() {
  const [books, setBooks] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  // Edit modal
  const [editBook, setEditBook] = useState<any>(null)
  const [editLoading, setEditLoading] = useState(false)
  const [editPrice, setEditPrice] = useState("")
  const [editRoyalty, setEditRoyalty] = useState("")
  const [editStatus, setEditStatus] = useState("")

  // Cover upload
  const [coverLoading, setCoverLoading] = useState<string | null>(null)

  const fetchBooks = async () => {
    const token = localStorage.getItem("token")
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/books`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setBooks(data.books)
        setFiltered(data.books)
      }
    } catch {
      toast.error("Failed to load books")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBooks() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(books.filter(b =>
      b.title?.toLowerCase().includes(q) ||
      b.author?.name?.toLowerCase().includes(q) ||
      b.genre?.toLowerCase().includes(q)
    ))
  }, [search, books])

  const openEdit = (book: any) => {
    setEditBook(book)
    setEditPrice(String(book.price ?? 19.99))
    setEditRoyalty(String(book.royaltyPercentage ?? 15))
    setEditStatus(book.status ?? "draft")
  }

  const handleSaveEdit = async () => {
    if (!editBook) return
    const token = localStorage.getItem("token")
    setEditLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/books/${editBook._id}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          price: parseFloat(editPrice),
          status: editStatus,
          royaltyPercentage: parseFloat(editRoyalty),
          contractId: editBook.contractId
        })
      })
      const data = await response.json()
      if (data.success) {
        toast.success("Book updated successfully!")
        setEditBook(null)
        fetchBooks()
      } else {
        toast.error(data.message || "Update failed")
      }
    } catch {
      toast.error("An error occurred")
    } finally {
      setEditLoading(false)
    }
  }

  const handleCoverUpload = async (bookId: string, file: File) => {
    const token = localStorage.getItem("token")
    setCoverLoading(bookId)
    const formData = new FormData()
    formData.append("coverImage", file)
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/books/${bookId}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      })
      const data = await response.json()
      if (data.success) {
        toast.success("Cover uploaded!")
        fetchBooks()
      } else {
        toast.error("Upload failed")
      }
    } catch {
      toast.error("Upload failed")
    } finally {
      setCoverLoading(null)
    }
  }

  const handleQuickStatus = async (book: any, newStatus: string) => {
    const token = localStorage.getItem("token")
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/books/${book._id}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      })
      const data = await response.json()
      if (data.success) {
        toast.success(`Book is now ${newStatus === "active" ? "Live 🎉" : newStatus}`)
        fetchBooks()
      }
    } catch {
      toast.error("Failed to update status")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge className="bg-green-500 text-white hover:bg-green-600">● Live</Badge>
      case "draft": return <Badge variant="secondary">◌ Draft</Badge>
      case "inactive": return <Badge variant="outline">○ Inactive</Badge>
      case "archived": return <Badge variant="destructive">✕ Archived</Badge>
      default: return <Badge variant="secondary">{status}</Badge>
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
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Manage Books</h1>
          <p className="text-muted-foreground">All books created from signed publishing agreements</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, author..."
              className="pl-9 bg-transparent"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-green-500/10 rounded-full p-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{books.filter(b => b.status === "active").length}</p>
              <p className="text-xs text-muted-foreground">Live Books</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-primary/10 rounded-full p-2">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{books.filter(b => b.status === "draft").length}</p>
              <p className="text-xs text-muted-foreground">Drafts (needs cover)</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-orange-500/10 rounded-full p-2">
              <TrendingUp className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{books.reduce((a, b) => a + (b.salesCount || 0), 0)}</p>
              <p className="text-xs text-muted-foreground">Total Sales</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Books list */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <BookOpen className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No books yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Books appear here automatically once an author signs a contract offer.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((book) => (
            <Card key={book._id} className={book.status === "active" ? "border-green-500/30 bg-green-500/5" : ""}>
              <CardContent className="p-6">
                <div className="flex items-start gap-5">
                  {/* Cover Image */}
                  <div className="relative shrink-0">
                    <div className="h-28 w-20 bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                      {book.coverImage ? (
                        <img
                          src={`${API_BASE_URL}${book.coverImage}`}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <BookOpen className="h-8 w-8 text-muted-foreground/30" />
                      )}
                    </div>
                    {/* Upload cover button */}
                    <label
                      htmlFor={`cover-${book._id}`}
                      className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground rounded-full p-1.5 cursor-pointer hover:bg-primary/90 transition-colors"
                      title="Upload Cover"
                    >
                      {coverLoading === book._id
                        ? <Loader2 className="h-3 w-3 animate-spin" />
                        : <Upload className="h-3 w-3" />
                      }
                    </label>
                    <input
                      id={`cover-${book._id}`}
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={e => e.target.files?.[0] && handleCoverUpload(book._id, e.target.files[0])}
                    />
                  </div>

                  {/* Book Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold">{book.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          by {book.author?.name || "Unknown"} • {book.genre || "Uncategorized"}
                        </p>
                      </div>
                      {getStatusBadge(book.status)}
                    </div>

                    {book.synopsis && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{book.synopsis}</p>
                    )}

                    {/* Stats row */}
                    <div className="grid grid-cols-4 gap-4 mt-4 text-sm">
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-muted-foreground text-xs mb-1">Sale Price</p>
                        <p className="font-bold text-lg">${book.price?.toFixed(2) || "19.99"}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-muted-foreground text-xs mb-1">Royalty Rate</p>
                        <p className="font-bold text-lg text-primary">{book.royaltyPercentage ?? 15}%</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-muted-foreground text-xs mb-1">Total Sales</p>
                        <p className="font-bold text-lg">{book.salesCount || 0}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-muted-foreground text-xs mb-1">Royalties Paid</p>
                        <p className="font-bold text-lg">${book.totalRoyalties?.toFixed(2) || "0.00"}</p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent"
                        onClick={() => openEdit(book)}
                      >
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit Details
                      </Button>

                      {book.status !== "active" && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleQuickStatus(book, "active")}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Set Live
                        </Button>
                      )}

                      {book.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-transparent border-orange-500/50 text-orange-600 hover:bg-orange-500/10"
                          onClick={() => handleQuickStatus(book, "inactive")}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Unpublish
                        </Button>
                      )}

                      {book.manuscriptFile && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`${API_BASE_URL}${book.manuscriptFile}`} target="_blank" rel="noopener noreferrer">
                            View Manuscript
                          </a>
                        </Button>
                      )}

                      {!book.coverImage && (
                        <p className="text-xs text-orange-500 flex items-center gap-1 ml-auto">
                          ⚠️ Upload a cover image before going live
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ── Edit Book Modal ── */}
      <Dialog open={!!editBook} onOpenChange={(open) => !open && setEditBook(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Book Details</DialogTitle>
            <DialogDescription>
              Update pricing, royalty rate, and status for <strong>"{editBook?.title}"</strong>
            </DialogDescription>
          </DialogHeader>

          {editBook && (
            <div className="space-y-5 pt-2">
              <div className="space-y-2">
                <Label htmlFor="edit-price">Sale Price ($)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={editPrice}
                  onChange={e => setEditPrice(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">The price customers pay to buy this book</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-royalty">Author Royalty Rate (%)</Label>
                <Input
                  id="edit-royalty"
                  type="number"
                  min="1"
                  max="50"
                  value={editRoyalty}
                  onChange={e => setEditRoyalty(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Author earns <strong>${((parseFloat(editPrice) || 0) * (parseFloat(editRoyalty) || 0) / 100).toFixed(2)}</strong> per sale at current price
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-status">Book Status</Label>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setEditStatus(opt.value)}
                      className={`p-3 rounded-lg border text-sm font-medium transition-all text-left ${
                        editStatus === opt.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-transparent hover:bg-muted"
                      }`}
                    >
                      {opt.value === "active" && <CheckCircle2 className="h-4 w-4 inline mr-1 text-green-500" />}
                      {opt.value === "draft" && <Clock className="h-4 w-4 inline mr-1 text-muted-foreground" />}
                      {opt.value === "inactive" && <XCircle className="h-4 w-4 inline mr-1 text-orange-500" />}
                      {opt.value === "archived" && <XCircle className="h-4 w-4 inline mr-1 text-red-500" />}
                      {opt.label}
                    </button>
                  ))}
                </div>
                {editStatus === "active" && !editBook.coverImage && (
                  <p className="text-xs text-orange-500">⚠️ No cover image uploaded yet. Add one for best results.</p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setEditBook(null)}>Cancel</Button>
                <Button className="flex-1" onClick={handleSaveEdit} disabled={editLoading}>
                  {editLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
