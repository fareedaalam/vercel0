import { type NextRequest, NextResponse } from "next/server"
import { patientQueries, initializeDatabase } from "@/lib/database"

// Initialize database on first API call
let dbInitialized = false

async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase()
    dbInitialized = true
  }
}

// GET /api/patients - Get all patients
export async function GET() {
  try {
    await ensureDbInitialized()
    const patients = patientQueries.getAll()
    return NextResponse.json({ success: true, data: patients })
  } catch (error) {
    console.error("Error fetching patients:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch patients" }, { status: 500 })
  }
}

// POST /api/patients - Create new patient
export async function POST(request: NextRequest) {
  try {
    await ensureDbInitialized()
    const body = await request.json()

    // Validate required fields
    const requiredFields = ["name", "age", "gender", "phone", "address"]
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ success: false, error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Validate age
    if (typeof body.age !== "number" || body.age < 0 || body.age > 150) {
      return NextResponse.json(
        { success: false, error: "Age must be a valid number between 0 and 150" },
        { status: 400 },
      )
    }

    // Validate gender
    if (!["Male", "Female", "Other"].includes(body.gender)) {
      return NextResponse.json({ success: false, error: "Gender must be Male, Female, or Other" }, { status: 400 })
    }

    const result = patientQueries.create({
      name: body.name,
      age: body.age,
      gender: body.gender,
      phone: body.phone,
      address: body.address,
      balance_due: body.balance_due || 0,
      last_visit: body.last_visit || null,
      medical_history: body.medical_history || [],
    })

    // Get the created patient
    const newPatient = patientQueries.getById(result.lastInsertRowid as number)

    return NextResponse.json(
      { success: true, data: newPatient, message: "Patient created successfully" },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Error creating patient:", error)

    // Handle unique constraint violation (duplicate phone)
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return NextResponse.json({ success: false, error: "Phone number already exists" }, { status: 409 })
    }

    return NextResponse.json({ success: false, error: "Failed to create patient" }, { status: 500 })
  }
}
