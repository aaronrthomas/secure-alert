import { type NextRequest, NextResponse } from "next/server"

interface Contact {
  name: string
  phone: string
  email?: string
}

interface AlertRequest {
  message: string
  location?: {
    latitude: number
    longitude: number
  }
  contacts: Contact[]
}

export async function POST(request: NextRequest) {
  try {
    const { message, location, contacts }: AlertRequest = await request.json()

    console.log(
      "[v0] Sending emergency alert to contacts:",
      contacts.map((c) => c.name),
    )

    const results = []

    for (const contact of contacts) {
      try {
        // For now, we'll simulate the SMS sending
        // In production, you would integrate with Twilio, AWS SNS, or another SMS service

        if (contact.phone && contact.phone !== "911") {
          // Simulate SMS API call
          const smsResult = await simulateSMSSend(contact.phone, message)
          results.push({
            contact: contact.name,
            phone: contact.phone,
            status: smsResult.success ? "sent" : "failed",
            method: "sms",
            error: smsResult.error,
          })
        }

        // Handle emergency services separately
        if (contact.phone === "911") {
          results.push({
            contact: contact.name,
            phone: contact.phone,
            status: "logged",
            method: "emergency_services",
            note: "Emergency services contact logged - user should call 911 directly",
          })
        }

        // Send email if available
        if (contact.email) {
          const emailResult = await simulateEmailSend(contact.email, "Emergency Alert", message)
          results.push({
            contact: contact.name,
            email: contact.email,
            status: emailResult.success ? "sent" : "failed",
            method: "email",
            error: emailResult.error,
          })
        }
      } catch (error) {
        console.error(`[v0] Failed to send alert to ${contact.name}:`, error)
        results.push({
          contact: contact.name,
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }

    const successCount = results.filter((r) => r.status === "sent" || r.status === "logged").length
    const failedCount = results.filter((r) => r.status === "failed").length

    console.log("[v0] Alert sending complete:", { successCount, failedCount })

    return NextResponse.json({
      success: true,
      results,
      summary: {
        total: contacts.length,
        sent: successCount,
        failed: failedCount,
      },
    })
  } catch (error) {
    console.error("[v0] Error in send-alert API:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

async function simulateSMSSend(phone: string, message: string) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

  // Simulate 95% success rate
  const success = Math.random() > 0.05

  if (success) {
    console.log(`[v0] SMS sent successfully to ${phone}`)
    return { success: true }
  } else {
    console.log(`[v0] SMS failed to ${phone}`)
    return { success: false, error: "SMS delivery failed" }
  }
}

async function simulateEmailSend(email: string, subject: string, message: string) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200))

  // Simulate 98% success rate for email
  const success = Math.random() > 0.02

  if (success) {
    console.log(`[v0] Email sent successfully to ${email}`)
    return { success: true }
  } else {
    console.log(`[v0] Email failed to ${email}`)
    return { success: false, error: "Email delivery failed" }
  }
}
