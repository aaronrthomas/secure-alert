import { type NextRequest, NextResponse } from "next/server"
import { otpStore } from "../send-otp/route"

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, otp } = await request.json()

    if (!phoneNumber || !otp) {
      return NextResponse.json({ error: "Phone number and OTP are required" }, { status: 400 })
    }

    // Check if OTP exists and is valid
    const storedOTP = otpStore[phoneNumber]

    if (!storedOTP) {
      return NextResponse.json({ error: "OTP not found. Please request a new one." }, { status: 400 })
    }

    if (Date.now() > storedOTP.expiresAt) {
      delete otpStore[phoneNumber]
      return NextResponse.json({ error: "OTP has expired. Please request a new one." }, { status: 400 })
    }

    if (storedOTP.code !== otp) {
      return NextResponse.json({ error: "Invalid OTP. Please try again." }, { status: 400 })
    }

    // OTP is valid, generate auth token
    const token = Buffer.from(`${phoneNumber}:${Date.now()}`).toString("base64")

    // Clean up used OTP
    delete otpStore[phoneNumber]

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
      token,
    })
  } catch (error) {
    console.error("[v0] Error verifying OTP:", error)
    return NextResponse.json({ error: "Failed to verify OTP" }, { status: 500 })
  }
}
