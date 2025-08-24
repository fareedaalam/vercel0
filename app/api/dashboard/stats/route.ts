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

// GET /api/dashboard/stats - Get dashboard statistics
export async function GET() {
  try {
    await ensureDbInitialized()
    const stats = statsQueries.getDashboardStats()
    return NextResponse.json({ success: true, data: stats })
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch dashboard stats" }, { status: 500 })
  }
}
