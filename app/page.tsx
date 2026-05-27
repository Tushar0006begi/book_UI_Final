"use client"

import { useEffect, useState } from "react"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Search, TrendingUp, Award, Users, BookOpen, Loader2 } from "lucide-react"
import Link from "next/link"
import { API_BASE_URL } from "@/lib/api"

export default function HomePage() {
  const [featuredBooks, setFeaturedBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/books`)
        const data = await response.json()
        if (data.success) {
          setFeaturedBooks(data.books.slice(0, 4))
        }
      } catch (error) {
        console.error("Failed to fetch featured books:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero Section */}
      <section className="container py-20 md:py-28 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Discover Your Next Great Read
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8">
            Explore thousands of books from independent authors and established publishers. Support creators directly through our platform.
          </p>
          <div className="flex gap-2 max-w-xl mx-auto">
            <Input type="search" placeholder="Search books, authors, or ISBN..." className="flex-1" />
            <Button size="lg">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold mb-1">Featured Books</h2>
            <p className="text-muted-foreground">Handpicked excellence from our top authors</p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/browse">View All</Link>
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : featuredBooks.length === 0 ? (
          <div className="text-center py-20 bg-muted/50 rounded-xl">
            <p className="text-muted-foreground">Check back soon for new arrivals!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredBooks.map((book) => (
              <Card key={book._id} className="overflow-hidden group">
                <Link href={`/book/${book._id}`}>
                  <div className="aspect-[3/4] overflow-hidden bg-muted">
                    {book.coverImage ? (
                      <img
                        src={`${API_BASE_URL}${book.coverImage}`}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                         <BookOpen className="h-12 w-12 text-muted-foreground/20" />
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-4">
                  <Link href={`/book/${book._id}`}>
                    <h3 className="font-bold text-lg mb-1 truncate">{book.title}</h3>
                  </Link>
                  <p className="text-sm text-muted-foreground truncate">by {book.author?.name || "Unknown Author"}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex items-center justify-between">
                  <span className="text-lg font-bold">${book.price?.toFixed(2) || "0.00"}</span>
                  <Button size="sm" variant="secondary">View Details</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Stats Section */}
      <section className="bg-muted py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-3xl font-bold">10K+</h3>
              <p className="text-muted-foreground">Active Authors</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Award className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-3xl font-bold">50K+</h3>
              <p className="text-muted-foreground">Published Books</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-3xl font-bold">2M+</h3>
              <p className="text-muted-foreground">Books Sold</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Are you an author or publisher?</h2>
            <p className="text-lg mb-8 text-primary-foreground/90">
              Join our platform to publish your work and reach millions of readers worldwide.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/author">Author Portal</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/publisher">Publisher Portal</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
