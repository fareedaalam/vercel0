import { NextResponse } from "next/server"
import { statsQueries, initializeDatabase } from "@/lib/database"

// Initialize database on first API call
let dbInitialized = false

async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase()
    dbInitialized = true
  }
}

// GET /api/dashboard/daily-stats - Get daily statistics for charts
export async function GET() {
  try {
    await ensureDbInitialized()
    const dailyStats = statsQueries.getDailyStats()
    return NextResponse.json({ success: true, data: dailyStats })
  } catch (error) {
    console.error("Error fetching daily stats:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch daily stats" }, { status: 500 })
  }
}
