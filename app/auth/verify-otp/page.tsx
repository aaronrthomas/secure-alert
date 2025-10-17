"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Shield, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function VerifyOTPPage() {
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [resendTimer, setResendTimer] = useState(0)
  const [generatedOTP, setGeneratedOTP] = useState("")
  const router = useRouter()

  useEffect(() => {
    // Get phone number and OTP from session storage
    const phone = sessionStorage.getItem("pendingPhoneNumber")
    const storedOTP = sessionStorage.getItem("generatedOTP")

    if (!phone || !storedOTP) {
      router.push("/auth/login")
      return
    }

    setPhoneNumber(phone)
    setGeneratedOTP(storedOTP)
  }, [router])

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendTimer])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (otp.length !== 6) {
      setError("OTP must be 6 digits")
      setLoading(false)
      return
    }

    if (otp === generatedOTP) {
      // Store auth token and user phone
      localStorage.setItem("authToken", "user_" + Date.now())
      localStorage.setItem("userPhone", phoneNumber)
      sessionStorage.removeItem("pendingPhoneNumber")
      sessionStorage.removeItem("generatedOTP")

      setLoading(false)
      // Redirect to home page
      router.push("/")
    } else {
      setError("Invalid OTP. Please try again.")
      setLoading(false)
    }
  }

  const handleResendOTP = () => {
    setError("")
    setLoading(true)

    const newOTP = Math.floor(100000 + Math.random() * 900000).toString()
    sessionStorage.setItem("generatedOTP", newOTP)

    console.log(`[v0] New OTP sent to ${phoneNumber}: ${newOTP}`)

    setResendTimer(60)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md border-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Verify OTP</CardTitle>
          <CardDescription>Enter the 6-digit code sent to {phoneNumber}</CardDescription>
        </CardHeader>
        <CardContent>
          {generatedOTP && (
            <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-lg text-center">
              <p className="text-xs text-muted-foreground mb-2">Demo OTP (for testing):</p>
              <p className="text-2xl font-bold font-mono text-primary tracking-widest">{generatedOTP}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="otp" className="text-sm font-medium text-foreground">
                One-Time Password
              </label>
              <Input
                id="otp"
                type="text"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                className="text-center text-2xl tracking-widest font-mono"
                disabled={loading}
                autoFocus
              />
              <p className="text-xs text-muted-foreground">Check your SMS for the verification code</p>
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading || otp.length !== 6}>
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>

            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent"
                onClick={handleResendOTP}
                disabled={resendTimer > 0 || loading}
              >
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
              </Button>

              <Link href="/auth/login">
                <Button variant="ghost" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Change Phone Number
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
