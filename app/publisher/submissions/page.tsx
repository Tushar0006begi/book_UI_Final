"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Eye, Check, X, Download, Loader2, FileText, User, Calendar, BookOpen, AlignLeft, Send, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { API_BASE_URL } from "@/lib/api"

export default function SubmissionsInboxPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)

  // Modal states
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isContractModalOpen, setIsContractModalOpen] = useState(false)
  const [contractSent, setContractSent] = useState(false)

  // Contract offer form
  const [royalty, setRoyalty] = useState(15)
  const [advance, setAdvance] = useState(5000)
  const [terms, setTerms] = useState("Standard publishing terms apply. The Publisher reserves the right to edit, design, and distribute the work in all formats and markets.")
  const [sendingContract, setSendingContract] = useState(false)

  const fetchSubmissions = async () => {
    const token = localStorage.getItem("token")
    if (!token) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/submissions`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) setSubmissions(data.submissions)
      else toast.error("Failed to load submissions")
    } catch {
      toast.error("An error occurred while loading submissions")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSubmissions() }, [])

  const handleReject = async (submissionId: string) => {
    const token = localStorage.getItem("token")
    if (!token) return
    setActionLoading(submissionId)
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/submissions/${submissionId}/status`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected" })
      })
      const data = await response.json()
      if (data.success) {
        toast.success("Submission rejected")
        fetchSubmissions()
        setIsDetailsOpen(false)
      } else toast.error(data.message || "Action failed")
    } catch {
      toast.error("An error occurred")
    } finally {
      setActionLoading(null)
    }
  }

  // Step 1: Accept submission → open contract offer modal
  const handleAcceptAndOffer = async (submission: any) => {
    const token = localStorage.getItem("token")
    if (!token) return
    setActionLoading(submission._id)

    // First mark as accepted
    try {
      await fetch(`${API_BASE_URL}/api/publisher/submissions/${submission._id}/status`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: "accepted" })
      })
    } catch {
      toast.error("Failed to accept submission")
      setActionLoading(null)
      return
    }
    setActionLoading(null)

    // Then open contract offer form
    setSelectedSubmission(submission)
    setIsDetailsOpen(false)
    setContractSent(false)
    setIsContractModalOpen(true)
  }

  // Step 2: Send the contract offer
  const handleSendContract = async () => {
    if (!selectedSubmission) return
    const token = localStorage.getItem("token")
    if (!token) return

    setSendingContract(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/publisher/contracts`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: selectedSubmission._id,
          authorId: selectedSubmission.author._id,
          terms,
          royaltyPercentage: royalty,
          advanceAmount: advance
        })
      })
      const data = await response.json()
      if (data.success) {
        setContractSent(true)
        fetchSubmissions()
      } else {
        toast.error(data.message || "Failed to send contract")
      }
    } catch {
      toast.error("An error occurred")
    } finally {
      setSendingContract(false)
    }
  }

  const openDetails = (submission: any) => {
    setSelectedSubmission(submission)
    setIsDetailsOpen(true)
  }

  const getBadgeVariant = (status: string) => {
    if (status === "accepted") return "default"
    if (status === "contract_offered") return "outline"
    if (status === "rejected") return "destructive"
    return "secondary"
  }

  const pending = submissions.filter(s => s.status === "pending")
  const accepted = submissions.filter(s => s.status === "accepted" || s.status === "contract_offered")
  const rejected = submissions.filter(s => s.status === "rejected")

  const SubmissionCard = ({ submission }: { submission: any }) => {
    const manuscriptUrl = submission.manuscriptFile ? `${API_BASE_URL}${submission.manuscriptFile}` : null
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="mb-1">{submission.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                by {submission.author?.name || "Unknown Author"} • {submission.genre || "Uncategorized"}
              </p>
            </div>
            <Badge variant={getBadgeVariant(submission.status)}>
              {submission.status?.replace("_", " ")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Submitted</p>
                <p className="font-medium">{new Date(submission.submittedAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Word Count</p>
                <p className="font-medium">{submission.wordCount?.toLocaleString() || "N/A"}</p>
              </div>
            </div>
            {submission.synopsis && (
              <p className="text-sm text-muted-foreground line-clamp-2">{submission.synopsis}</p>
            )}

            {/* Status banner for accepted/contract_offered */}
            {submission.status === "accepted" && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded p-2 text-xs text-blue-700 dark:text-blue-400">
                ✓ Accepted — Send a contract offer to the author to proceed.
              </div>
            )}
            {submission.status === "contract_offered" && (
              <div className="bg-primary/10 border border-primary/20 rounded p-2 text-xs text-primary">
                📄 Contract offer sent — waiting for author to sign.
              </div>
            )}

            <div className="flex gap-2 flex-wrap items-center pt-1">
              <Button variant="outline" size="sm" className="bg-transparent" onClick={() => openDetails(submission)}>
                <Eye className="h-4 w-4 mr-2" />View Details
              </Button>

              {manuscriptUrl ? (
                <Button variant="outline" size="sm" className="bg-transparent" asChild>
                  <a href={manuscriptUrl} download target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4 mr-2" />Download
                  </a>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled className="bg-transparent">
                  <Download className="h-4 w-4 mr-2" />No File
                </Button>
              )}

              {/* Pending: Accept (triggers contract flow) or Reject */}
              {submission.status === "pending" && (
                <>
                  <Button
                    size="sm"
                    className="ml-auto"
                    onClick={() => handleAcceptAndOffer(submission)}
                    disabled={actionLoading === submission._id}
                  >
                    {actionLoading === submission._id
                      ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      : <Check className="h-4 w-4 mr-2" />}
                    Accept & Send Offer
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReject(submission._id)}
                    disabled={actionLoading === submission._id}
                  >
                    <X className="h-4 w-4 mr-2" />Reject
                  </Button>
                </>
              )}

              {/* Accepted but no contract yet → send contract */}
              {submission.status === "accepted" && (
                <Button
                  size="sm"
                  className="ml-auto"
                  onClick={() => { setSelectedSubmission(submission); setContractSent(false); setIsContractModalOpen(true) }}
                >
                  <Send className="h-4 w-4 mr-2" />Send Contract Offer
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const EmptyState = ({ message }: { message: string }) => (
    <Card><CardContent className="p-12 text-center"><p className="text-muted-foreground">{message}</p></CardContent></Card>
  )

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
        <h1 className="text-4xl font-bold mb-2">Submissions Inbox</h1>
        <p className="text-muted-foreground">Review and manage manuscript submissions from authors</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({accepted.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({rejected.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="space-y-4">
          {pending.length === 0 ? <EmptyState message="No pending submissions" /> : pending.map(s => <SubmissionCard key={s._id} submission={s} />)}
        </TabsContent>
        <TabsContent value="accepted" className="space-y-4">
          {accepted.length === 0 ? <EmptyState message="No accepted submissions" /> : accepted.map(s => <SubmissionCard key={s._id} submission={s} />)}
        </TabsContent>
        <TabsContent value="rejected" className="space-y-4">
          {rejected.length === 0 ? <EmptyState message="No rejected submissions" /> : rejected.map(s => <SubmissionCard key={s._id} submission={s} />)}
        </TabsContent>
      </Tabs>

      {/* ── View Details Modal ── */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedSubmission?.title}</DialogTitle>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Author</p>
                    <p className="font-medium">{selectedSubmission.author?.name || "Unknown"}</p>
                    <p className="text-sm text-muted-foreground">{selectedSubmission.author?.email || ""}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Submitted On</p>
                    <p className="font-medium">{new Date(selectedSubmission.submittedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Genre</p>
                    <p className="font-medium">{selectedSubmission.genre || "Uncategorized"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Word Count</p>
                    <p className="font-medium">{selectedSubmission.wordCount?.toLocaleString() || "N/A"} words</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">Status:</p>
                <Badge variant={getBadgeVariant(selectedSubmission.status)}>
                  {selectedSubmission.status?.replace("_", " ")}
                </Badge>
              </div>
              {selectedSubmission.synopsis && (
                <div className="flex items-start gap-3">
                  <AlignLeft className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Synopsis</p>
                    <p className="text-sm leading-relaxed">{selectedSubmission.synopsis}</p>
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-2 border-t">
                {selectedSubmission.manuscriptFile ? (
                  <>
                    <Button variant="outline" className="bg-transparent flex-1" asChild>
                      <a href={`${API_BASE_URL}${selectedSubmission.manuscriptFile}`} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-2" />View Manuscript
                      </a>
                    </Button>
                    <Button variant="outline" className="bg-transparent flex-1" asChild>
                      <a href={`${API_BASE_URL}${selectedSubmission.manuscriptFile}`} download>
                        <Download className="h-4 w-4 mr-2" />Download
                      </a>
                    </Button>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No manuscript file uploaded.</p>
                )}
              </div>
              {selectedSubmission.status === "pending" && (
                <div className="flex gap-3">
                  <Button className="flex-1" onClick={() => handleAcceptAndOffer(selectedSubmission)} disabled={!!actionLoading}>
                    {actionLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                    Accept & Send Offer
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => handleReject(selectedSubmission._id)} disabled={!!actionLoading}>
                    {actionLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <X className="h-4 w-4 mr-2" />}
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Send Contract Offer Modal ── */}
      <Dialog open={isContractModalOpen} onOpenChange={(open) => { if (!open) { setIsContractModalOpen(false); setContractSent(false) } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {contractSent ? "Offer Sent!" : "Send Contract Offer"}
            </DialogTitle>
            {!contractSent && (
              <DialogDescription>
                Set the publishing terms for <strong>"{selectedSubmission?.title}"</strong> by {selectedSubmission?.author?.name}
              </DialogDescription>
            )}
          </DialogHeader>

          {contractSent ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="h-14 w-14 text-green-500 mx-auto" />
              <div>
                <p className="font-semibold text-lg">Contract offer sent successfully!</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedSubmission?.author?.name} will receive the offer in their <br />
                  <strong>My Submissions</strong> page and can review & sign it.
                </p>
              </div>
              <div className="bg-muted rounded-lg p-4 text-left text-sm space-y-1">
                <p><span className="text-muted-foreground">Royalty:</span> <strong>{royalty}%</strong></p>
                <p><span className="text-muted-foreground">Advance:</span> <strong>${advance.toLocaleString()}</strong></p>
              </div>
              <div className="text-xs text-muted-foreground bg-primary/5 p-3 rounded">
                📚 <strong>Next step:</strong> Once signed, the book will auto-appear as a draft in <strong>Manage Books</strong>. Add a cover image and set it to <em>Active</em> to publish.
              </div>
              <Button className="w-full" onClick={() => { setIsContractModalOpen(false); setContractSent(false) }}>
                Done
              </Button>
            </div>
          ) : (
            <div className="space-y-5 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="royalty">Royalty Percentage (%)</Label>
                  <Input
                    id="royalty"
                    type="number"
                    min={1}
                    max={50}
                    value={royalty}
                    onChange={e => setRoyalty(Number(e.target.value))}
                  />
                  <p className="text-xs text-muted-foreground">Typical range: 10–20%</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="advance">Advance Amount ($)</Label>
                  <Input
                    id="advance"
                    type="number"
                    min={0}
                    value={advance}
                    onChange={e => setAdvance(Number(e.target.value))}
                  />
                  <p className="text-xs text-muted-foreground">Paid upon signing</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="terms">Contract Terms</Label>
                <textarea
                  id="terms"
                  className="w-full min-h-[100px] rounded-md border bg-transparent px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  value={terms}
                  onChange={e => setTerms(e.target.value)}
                />
              </div>

              <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
                📌 After sending, the author will see this offer in <strong>My Submissions</strong> and must sign it to proceed. Once signed, the book is auto-created as a draft in your catalog.
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setIsContractModalOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleSendContract} disabled={sendingContract}>
                  {sendingContract ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                  Send Offer to Author
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
