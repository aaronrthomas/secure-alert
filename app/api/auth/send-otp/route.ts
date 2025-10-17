import { type NextRequest, NextResponse } from "next/server"

// In-memory storage for OTPs (in production, use a database)
const otpStore: Record<string, { code: string; expiresAt: number }> = {}

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber } = await request.json()

    if (!phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 })
    }

    // Generate OTP
    const otp = generateOTP()
    const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutes

    // Store OTP
    otpStore[phoneNumber] = { code: otp, expiresAt }

    console.log(`[v0] OTP for ${phoneNumber}: ${otp}`)

    // For demo purposes, log the OTP to console
    // In production, send via SMS using Twilio or similar service
    // Example: await twilioClient.messages.create({
    //   body: `Your SecureAlert verification code is: ${otp}`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phoneNumber,
    // })

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      // For demo: include OTP in response (remove in production)
      demo_otp: otp,
    })
  } catch (error) {
    console.error("[v0] Error sending OTP:", error)
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 })
  }
}

// Export for use in verify-otp route
export { otpStore }
