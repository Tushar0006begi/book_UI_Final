"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { API_BASE_URL } from "@/lib/api"
import { Loader2, CheckCircle2, BookOpen, DollarSign, ArrowRight } from "lucide-react"

interface ContractSignModalProps {
  isOpen: boolean
  onClose: () => void
  contract: any
  onSigned: () => void
}

export function ContractSignModal({ isOpen, onClose, contract, onSigned }: ContractSignModalProps) {
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [signed, setSigned] = useState(false)

  const handleSign = async () => {
    if (!agreed) {
      toast.error("Please agree to the terms first")
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/author/contracts/${contract._id}/sign`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const data = await response.json()
      if (data.success) {
        setSigned(true)
        onSigned()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error("Failed to sign contract")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setSigned(false)
    setAgreed(false)
    onClose()
  }

  if (!contract) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">

        {signed ? (
          /* ── Success State ── */
          <div className="py-8 text-center space-y-6">
            <div className="flex justify-center">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Contract Signed!</h2>
              <p className="text-muted-foreground">
                You've successfully signed the publishing agreement for<br />
                <strong>"{contract.submission?.title}"</strong>
              </p>
            </div>

            <div className="bg-muted rounded-lg p-6 text-left space-y-4">
              <p className="text-sm font-semibold text-center mb-4">What happens next:</p>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 rounded-full p-2 shrink-0">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Book Added to Catalog</p>
                  <p className="text-xs text-muted-foreground">Your manuscript has been added as a draft in the publisher's catalog. They will add a cover and set a publish date.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 rounded-full p-2 shrink-0">
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Royalties of {contract.royaltyPercentage}% Locked In</p>
                  <p className="text-xs text-muted-foreground">Once the book goes live and sales begin, you'll earn {contract.royaltyPercentage}% on every sale. Track it in Sales & Royalties.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 rounded-full p-2 shrink-0">
                  <ArrowRight className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Advance of ${contract.advanceAmount}</p>
                  <p className="text-xs text-muted-foreground">Your advance payment will be processed by the publisher per your agreement terms.</p>
                </div>
              </div>
            </div>

            <Button className="w-full" onClick={handleClose}>
              Done — Back to My Submissions
            </Button>
          </div>
        ) : (
          /* ── Review & Sign State ── */
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Publishing Agreement</DialogTitle>
              <DialogDescription>Please review the terms for "{contract.submission?.title}"</DialogDescription>
            </DialogHeader>

            <div className="bg-muted p-6 rounded-md my-4 font-serif text-sm leading-relaxed">
              <h3 className="font-bold text-center mb-4 uppercase">Publishing Contract</h3>
              <p className="mb-4">This agreement is made between <strong>BookHub Publishing</strong> (the "Publisher") and <strong>{typeof window !== "undefined" ? localStorage.getItem("authorName") : ""}</strong> (the "Author").</p>

              <h4 className="font-bold mb-2">1. GRANT OF RIGHTS</h4>
              <p className="mb-4">The Author grants the Publisher the exclusive right to publish and sell the work titled "{contract.submission?.title}" in digital and print formats.</p>

              <h4 className="font-bold mb-2">2. ROYALTIES</h4>
              <p className="mb-4">The Publisher shall pay the Author a royalty of <strong>{contract.royaltyPercentage}%</strong> on all net sales. An advance of <strong>${contract.advanceAmount}</strong> will be paid upon signing.</p>

              <h4 className="font-bold mb-2">3. TERMS</h4>
              <div className="p-4 bg-background/50 rounded italic border-l-4 border-primary">
                {contract.terms}
              </div>
            </div>

            <div className="flex items-start space-x-2 p-4 border rounded-md bg-primary/5">
              <Checkbox id="terms" checked={agreed} onCheckedChange={(checked) => setAgreed(checked as boolean)} />
              <label htmlFor="terms" className="text-sm font-medium leading-none cursor-pointer">
                I have read and agree to the terms and conditions of this publishing agreement.
              </label>
            </div>

            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={handleClose} disabled={loading}>Cancel</Button>
              <Button onClick={handleSign} disabled={loading || !agreed}>
                {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Sign and Accept Offer
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}



