import type React from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { AuthGuard } from "@/components/auth-guard"

export default function PublisherLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRole="publisher">
      <div className="flex min-h-screen">
        <DashboardSidebar role="publisher" />
        <main className="flex-1">{children}</main>
      </div>
    </AuthGuard>
  )
}

