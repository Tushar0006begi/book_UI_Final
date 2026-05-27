"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Eye, Download, FileSignature, Loader2, BookOpen, Calendar, AlignLeft, Hash } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"
import { ContractSignModal } from "@/components/contract-sign-modal"

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [contracts, setContracts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedContract, setSelectedContract] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const fetchData = async () => {
    const authorId = localStorage.getItem("authorId")
    if (!authorId) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/author/submissions/${authorId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const data = await response.json()
      if (data.success) {
        setSubmissions(data.submissions)
        setContracts(data.contracts || [])
      }
    } catch (error) {
      console.error("Error fetching submissions:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted": return "default"
      case "pending": return "secondary"
      case "rejected": return "destructive"
      case "contract_offered": return "outline"
      default: return "secondary"
    }
  }

  const openDetails = (submission: any) => {
    setSelectedSubmission(submission)
    setIsDetailsOpen(true)
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Submissions</h1>
          <p className="text-muted-foreground">Track the status of your manuscript submissions</p>
        </div>
        <Button asChild>
          <a href="/author/submit">New Submission</a>
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Contracts Section */}
          {contracts.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                <FileSignature className="h-5 w-5" />
                Pending Contracts
              </h2>
              {contracts.map((contract) => (
                <Card key={contract._id} className="border-primary/50 bg-primary/5 shadow-lg">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">New Offer for "{contract.submission?.title}"</h3>
                      <p className="text-sm text-muted-foreground">Royalty: {contract.royaltyPercentage}% • Advance: ${contract.advanceAmount}</p>
                    </div>
                    <Button onClick={() => { setSelectedContract(contract); setIsModalOpen(true) }}>
                      Review & Sign
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Submissions List */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Manuscript History</h2>
            {submissions.length === 0 ? (
              <Card className="p-12 text-center text-muted-foreground">
                No submissions found. Start by submitting your first manuscript!
              </Card>
            ) : (
              submissions.map((submission) => (
                <Card key={submission._id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="mb-2">{submission.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {submission.genre} • Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant={getStatusColor(submission.status)}>{submission.status.replace("_", " ")}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {submission.status === "contract_offered" && (
                        <div className="bg-muted p-3 rounded-md text-sm border-l-4 border-primary">
                          <strong>Update:</strong> A publishing contract has been offered for this manuscript! Check your pending contracts above.
                        </div>
                      )}
                      {submission.status === "accepted" && (
                        <div className="bg-green-500/10 p-3 rounded-md text-sm border-l-4 border-green-500">
                          <strong>Accepted!</strong> Your manuscript has been accepted by the publisher.
                        </div>
                      )}
                      {submission.status === "rejected" && (
                        <div className="bg-destructive/10 p-3 rounded-md text-sm border-l-4 border-destructive">
                          <strong>Not accepted.</strong> Unfortunately this submission was not accepted at this time.
                        </div>
                      )}
                      <div className="flex gap-2">
                        {/* View Details - always visible */}
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-transparent"
                          onClick={() => openDetails(submission)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>

                        {/* Download Manuscript */}
                        {submission.manuscriptFile ? (
                          <Button variant="outline" size="sm" className="bg-transparent" asChild>
                            <a href={`${API_BASE_URL}${submission.manuscriptFile}`} download target="_blank" rel="noopener noreferrer">
                              <Download className="h-4 w-4 mr-2" />
                              Download Manuscript
                            </a>
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" className="bg-transparent" disabled>
                            <Download className="h-4 w-4 mr-2" />
                            No File
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* View Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedSubmission?.title}</DialogTitle>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-5 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Genre</p>
                    <p className="font-medium">{selectedSubmission.genre || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Submitted On</p>
                    <p className="font-medium">
                      {new Date(selectedSubmission.submittedAt).toLocaleDateString("en-US", {
                        year: "numeric", month: "long", day: "numeric"
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Hash className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Word Count</p>
                    <p className="font-medium">{selectedSubmission.wordCount?.toLocaleString() || "N/A"} words</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 flex items-center justify-center mt-0.5">
                    <span className="text-muted-foreground text-xs font-bold">ST</span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge variant={getStatusColor(selectedSubmission.status)} className="mt-1">
                      {selectedSubmission.status?.replace("_", " ")}
                    </Badge>
                  </div>
                </div>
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
                        <Eye className="h-4 w-4 mr-2" />
                        View Manuscript
                      </a>
                    </Button>
                    <Button className="flex-1" asChild>
                      <a href={`${API_BASE_URL}${selectedSubmission.manuscriptFile}`} download>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </a>
                    </Button>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No manuscript file was attached to this submission.</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ContractSignModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        contract={selectedContract}
        onSigned={fetchData}
      />
    </div>
  )
}

