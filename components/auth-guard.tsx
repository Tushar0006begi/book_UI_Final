"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"

interface AuthGuardProps {
  children: React.ReactNode
  allowedRole: "author" | "publisher"
}

export function AuthGuard({ children, allowedRole }: AuthGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Bypass auth check for login and register pages
    if (pathname.endsWith("/login") || pathname.endsWith("/register")) {
      setIsAuthenticated(true)
      return
    }

    const token = localStorage.getItem("token")
    const role = localStorage.getItem("role")

    if (!token || role !== allowedRole) {
      if (allowedRole === "author") {
        router.push("/author/login")
      } else {
        router.push("/publisher/login")
      }
    } else {
      setIsAuthenticated(true)
    }
  }, [allowedRole, router, pathname])

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  return <>{children}</>
}
