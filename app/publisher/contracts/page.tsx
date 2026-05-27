"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, FileText, Download, CheckCircle2, Clock } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"
import { toast } from "sonner"

export default function PublisherContractsPage() {
  const [contracts, setContracts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedContract, setSelectedContract] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    async function fetchContracts() {
      const token = localStorage.getItem("token")
      if (!token) return
      
      try {
        const response = await fetch(`${API_BASE_URL}/api/publisher/contracts`, {
          headers: { "Authorization": `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success) {
          setContracts(data.contracts)
        } else {
          toast.error("Failed to load contracts")
        }
      } catch (error) {
        toast.error("An error occurred")
      } finally {
        setLoading(false)
      }
    }
    fetchContracts()
  }, [])

  const openContractDetails = (contract: any) => {
    setSelectedContract(contract)
    setIsModalOpen(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "signed": return <Badge className="bg-green-500 hover:bg-green-600 text-white"><CheckCircle2 className="w-3 h-3 mr-1"/> Signed</Badge>
      case "pending": return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1"/> Pending Signature</Badge>
      case "rejected": return <Badge variant="destructive">Declined</Badge>
      case "expired": return <Badge variant="outline">Expired</Badge>
      default: return <Badge>{status}</Badge>
    }
  }

  const signedCount = contracts.filter(c => c.status === "signed").length
  const pendingCount = contracts.filter(c => c.status === "pending").length

  return (
    <div className="p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold">Contracts & Agreements</h1>
          <p className="text-muted-foreground">Track sent contract offers and signed agreements</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-primary/10 rounded-full p-2">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">Pending Signatures</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-green-500/10 rounded-full p-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{signedCount}</p>
              <p className="text-xs text-muted-foreground">Signed Agreements</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Contracts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : contracts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No contracts found.</p>
              <p className="text-sm mt-1">Send a contract offer from the Submissions Inbox.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Manuscript</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent Date</TableHead>
                  <TableHead>Signed Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contracts.map((contract) => (
                  <TableRow key={contract._id}>
                    <TableCell className="font-medium">{contract.submission?.title || "Unknown Manuscript"}</TableCell>
                    <TableCell>{contract.author?.name || "Unknown Author"}</TableCell>
                    <TableCell>{getStatusBadge(contract.status)}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(contract.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {contract.status === "signed" && contract.signedDate ? new Date(contract.signedDate).toLocaleDateString() : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => openContractDetails(contract)}>
                        <FileText className="h-4 w-4 mr-2" />
                        View Terms
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Contract Details Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Publishing Agreement</DialogTitle>
          </DialogHeader>

          {selectedContract && (
            <div className="space-y-6 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{selectedContract.submission?.title}</h3>
                  <p className="text-sm text-muted-foreground">Author: {selectedContract.author?.name}</p>
                </div>
                {getStatusBadge(selectedContract.status)}
              </div>

              <div className="bg-muted p-6 rounded-md font-serif text-sm leading-relaxed whitespace-pre-wrap">
                <h3 className="font-bold text-center mb-4 uppercase">Publishing Contract Terms</h3>
                <p className="mb-4">This agreement is made between <strong>{selectedContract.publisher}</strong> and <strong>{selectedContract.author?.name}</strong>.</p>
                
                <h4 className="font-bold mb-2">1. GRANT OF RIGHTS</h4>
                <p className="mb-4">The Author grants the Publisher the exclusive right to publish and sell the work titled "{selectedContract.submission?.title}" in digital and print formats.</p>

                <h4 className="font-bold mb-2">2. FINANCIAL TERMS</h4>
                <p className="mb-4">The Publisher shall pay the Author a royalty of <strong>{selectedContract.royaltyPercentage}%</strong> on all net sales. An advance of <strong>${selectedContract.advanceAmount?.toLocaleString() || "0"}</strong> will be paid upon signing.</p>

                <h4 className="font-bold mb-2">3. ADDITIONAL TERMS</h4>
                <div className="p-4 bg-background/50 rounded italic border-l-4 border-primary">
                  {selectedContract.terms}
                </div>
              </div>

              {selectedContract.status === "signed" && (
                <div className="bg-green-500/10 border border-green-500/20 rounded p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-green-800 dark:text-green-400">Electronically Signed</p>
                    <p className="text-xs text-green-700 dark:text-green-500 mt-1">
                      Agreed to by {selectedContract.author?.name} on {new Date(selectedContract.signedDate).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
