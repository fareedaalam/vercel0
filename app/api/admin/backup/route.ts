import { NextResponse } from "next/server"
import { backupDatabase } from "@/lib/db-utils"

// POST /api/admin/backup - Create database backup
export async function POST() {
  try {
    const backupPath = backupDatabase()

    return NextResponse.json({
      success: true,
      data: {
        backupPath,
        timestamp: new Date().toISOString(),
      },
      message: "Database backup created successfully",
    })
  } catch (error) {
    console.error("Error creating backup:", error)
    return NextResponse.json({ success: false, error: "Failed to create backup" }, { status: 500 })
  }
}
