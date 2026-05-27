"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, BookOpen, Users, TrendingUp, Loader2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { API_BASE_URL } from "@/lib/api"
import { toast } from "sonner"

export default function PublisherDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalRoyalties: 0,
    activeBooks: 0,
    activeAuthors: 0,
    pendingSubmissions: 0,
    recentSales: [] as any[],
    topBooks: [] as any[]
  })

  useEffect(() => {
    const fetchAnalytics = async () => {
      const token = localStorage.getItem("token")
      if (!token) return

      try {
        const response = await fetch(`${API_BASE_URL}/api/publisher/analytics/overview`, {
          headers: { "Authorization": `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success) {
          setStats(data.stats)
        } else {
          toast.error("Failed to load dashboard data")
        }
      } catch (error) {
        toast.error("An error occurred while loading dashboard")
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const platformRevenue = stats.totalRevenue - stats.totalRoyalties

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Publisher Dashboard</h1>
        <p className="text-muted-foreground">Overview of your publishing business performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">${stats.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Platform gross
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Books Published</p>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{stats.activeBooks}</p>
            <p className="text-xs text-muted-foreground">Active catalog</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Active Authors</p>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{stats.activeAuthors}</p>
            <p className="text-xs text-muted-foreground">Registered creators</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Pending Submissions</p>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{stats.pendingSubmissions}</p>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sales */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Recent Sales</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentSales.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No recent sales found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead className="text-right">Units Sold</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentSales.map((sale, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{sale.book}</TableCell>
                    <TableCell>{sale.author}</TableCell>
                    <TableCell className="text-right">{sale.units}</TableCell>
                    <TableCell className="text-right">${(sale.revenue ?? 0).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Books</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topBooks.length === 0 ? (
              <p className="text-muted-foreground">No sales data available yet.</p>
            ) : (
              <div className="space-y-4">
                {stats.topBooks.map((book, index) => (
                  <div key={index} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">{book.title}</p>
                      <p className="text-sm text-muted-foreground">${book.revenue.toLocaleString()} revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payout Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-border">
                <div>
                  <p className="font-medium">Total Author Royalties</p>
                  <p className="text-sm text-muted-foreground">Owed to creators</p>
                </div>
                <p className="text-lg font-bold text-amber-500">${stats.totalRoyalties.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-border">
                <div>
                  <p className="font-medium">Net Platform Revenue</p>
                  <p className="text-sm text-muted-foreground">Total retained</p>
                </div>
                <p className="text-lg font-bold text-green-500">${platformRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Average royalty rate</p>
                <p className="font-medium">{stats.totalRevenue > 0 ? Math.round((stats.totalRoyalties / stats.totalRevenue) * 100) : 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
