"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem("authToken")
    const isAuthPage = pathname?.startsWith("/auth")

    if (token) {
      setIsAuthenticated(true)
      // If on auth page and authenticated, redirect to home
      if (isAuthPage) {
        router.push("/")
      }
    } else {
      setIsAuthenticated(false)
      // If not on auth page and not authenticated, redirect to login
      if (!isAuthPage && pathname !== "/") {
        router.push("/auth/login")
      }
    }

    setIsLoading(false)
  }, [pathname, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
