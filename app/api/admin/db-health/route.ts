import { NextResponse } from "next/server"
import { checkDatabaseHealth, getDatabaseStats, validateData } from "@/lib/db-utils"

// GET /api/admin/db-health - Get database health status
export async function GET() {
  try {
    const health = checkDatabaseHealth()
    const stats = getDatabaseStats()
    const validation = validateData()

    return NextResponse.json({
      success: true,
      data: {
        health,
        stats,
        validation,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("Error checking database health:", error)
    return NextResponse.json({ success: false, error: "Failed to check database health" }, { status: 500 })
  }
}
