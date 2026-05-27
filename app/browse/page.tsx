"use client"

import { useEffect, useState } from "react"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Search, Filter, BookOpen, Loader2 } from "lucide-react"
import Link from "next/link"
import { API_BASE_URL } from "@/lib/api"

export default function BrowsePage() {
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [buyingId, setBuyingId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchBooks() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/books`)
        const data = await response.json()
        if (data.success) {
          setBooks(data.books)
        }
      } catch (error) {
        console.error("Error fetching books:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchBooks()
  }, [])

  const handleBuy = async (bookId: string) => {
    setBuyingId(bookId)
    try {
      const response = await fetch(`${API_BASE_URL}/api/books/${bookId}/buy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      })
      const data = await response.json()
      if (data.success) {
        alert("Purchase successful! The author just earned a royalty.")
      } else {
        alert("Failed to purchase book.")
      }
    } catch (error) {
      alert("Error processing purchase.")
    } finally {
      setBuyingId(null)
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="container py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Browse Catalog</h1>
            <p className="text-muted-foreground">Discover your next favorite story</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by title, author, or genre..." className="pl-9" />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : books.length === 0 ? (
          <Card className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No books available at the moment. Check back soon!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {books.map((book) => (
              <Card key={book._id} className="overflow-hidden group flex flex-col h-full">
                <Link href={`/book/${book._id}`}>
                  <div className="aspect-[3/4] overflow-hidden bg-muted relative">
                    {book.coverImage ? (
                      <img
                        src={`${API_BASE_URL}${book.coverImage}`}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="h-10 w-10 text-muted-foreground/20" />
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-4 flex-1">
                  <p className="text-xs font-medium text-primary uppercase mb-1">{book.genre}</p>
                  <Link href={`/book/${book._id}`}>
                    <h3 className="font-bold mb-1 group-hover:text-primary transition-colors line-clamp-1">{book.title}</h3>
                  </Link>
                  <p className="text-sm text-muted-foreground mb-4">by {book.author?.name || "Unknown"}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex items-center justify-between border-t border-muted pt-4">
                  <span className="font-bold text-lg">${book.price?.toFixed(2) || "0.00"}</span>
                  <Button size="sm" onClick={() => handleBuy(book._id)} disabled={buyingId === book._id}>
                    {buyingId === book._id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Buy Now"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
