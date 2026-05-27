import type React from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { AuthGuard } from "@/components/auth-guard"

export default function AuthorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRole="author">
      <div className="flex min-h-screen">
        <DashboardSidebar role="author" />
        <main className="flex-1">{children}</main>
      </div>
    </AuthGuard>
  )
}

