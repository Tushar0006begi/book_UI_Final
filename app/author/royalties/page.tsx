"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DollarSign, TrendingUp, Calendar, Loader2 } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"

export default function AuthorRoyaltiesPage() {
  const [sales, setSales] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const authorId = localStorage.getItem("authorId")
    if (!authorId) return

    async function fetchRoyalties() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/author/royalties/${authorId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const data = await response.json()
        if (data.success) {
          setSales(data.sales)
          setSummary(data.summary)
        }
      } catch (error) {
        console.error("Error fetching royalties:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchRoyalties()
  }, [])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Sales & Royalties</h1>
        <p className="text-muted-foreground">Track your earnings and book performance</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-primary text-primary-foreground border-none">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
                <DollarSign className="h-4 w-4 text-primary-foreground/70" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">${summary?.totalEarned?.toFixed(2) || "0.00"}</div>
                <p className="text-xs text-primary-foreground/70 mt-1">Life-time earnings</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary?.salesCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Units sold across all titles</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">May 15, 2024</div>
                <p className="text-xs text-muted-foreground mt-1">Estimated payout schedule</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {sales.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">No sales recorded yet.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Book Title</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Total Sale Amount</TableHead>
                      <TableHead className="text-right">Royalty Earned</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((sale) => (
                      <TableRow key={sale._id}>
                        <TableCell className="text-muted-foreground">
                          {new Date(sale.saleDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-medium">{sale.book?.title}</TableCell>
                        <TableCell>{sale.quantity || 1}</TableCell>
                        <TableCell>${sale.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-bold text-primary">
                          +${sale.royaltyAmount.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}


