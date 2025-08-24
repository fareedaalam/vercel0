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

// GET /api/patients/[id] - Get patient by ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid patient ID" }, { status: 400 })
    }

    const patient = patientQueries.getById(id)

    if (!patient) {
      return NextResponse.json({ success: false, error: "Patient not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: patient })
  } catch (error) {
    console.error("Error fetching patient:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch patient" }, { status: 500 })
  }
}

// PUT /api/patients/[id] - Update patient
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid patient ID" }, { status: 400 })
    }

    // Check if patient exists
    const existingPatient = patientQueries.getById(id)
    if (!existingPatient) {
      return NextResponse.json({ success: false, error: "Patient not found" }, { status: 404 })
    }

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

    const result = patientQueries.update(id, {
      name: body.name,
      age: body.age,
      gender: body.gender,
      phone: body.phone,
      address: body.address,
      balance_due: body.balance_due || 0,
      last_visit: body.last_visit || null,
      medical_history: body.medical_history || [],
    })

    if (result.changes === 0) {
      return NextResponse.json({ success: false, error: "No changes made" }, { status: 400 })
    }

    // Get the updated patient
    const updatedPatient = patientQueries.getById(id)

    return NextResponse.json({
      success: true,
      data: updatedPatient,
      message: "Patient updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating patient:", error)

    // Handle unique constraint violation (duplicate phone)
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return NextResponse.json({ success: false, error: "Phone number already exists" }, { status: 409 })
    }

    return NextResponse.json({ success: false, error: "Failed to update patient" }, { status: 500 })
  }
}

// DELETE /api/patients/[id] - Delete patient
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid patient ID" }, { status: 400 })
    }

    // Check if patient exists
    const existingPatient = patientQueries.getById(id)
    if (!existingPatient) {
      return NextResponse.json({ success: false, error: "Patient not found" }, { status: 404 })
    }

    const result = patientQueries.delete(id)

    if (result.changes === 0) {
      return NextResponse.json({ success: false, error: "Failed to delete patient" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      message: "Patient deleted successfully",
    })
  } catch (error: any) {
    console.error("Error deleting patient:", error)

    // Handle foreign key constraint (patient has sales records)
    if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return NextResponse.json(
        { success: false, error: "Cannot delete patient with existing sales records" },
        { status: 409 },
      )
    }

    return NextResponse.json({ success: false, error: "Failed to delete patient" }, { status: 500 })
  }
}
