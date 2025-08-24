import { type NextRequest, NextResponse } from "next/server"
import { medicineQueries, initializeDatabase } from "@/lib/database"

// Initialize database on first API call
let dbInitialized = false

async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase()
    dbInitialized = true
  }
}

// GET /api/medicines/[id] - Get medicine by ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid medicine ID" }, { status: 400 })
    }

    const medicine = medicineQueries.getById(id)

    if (!medicine) {
      return NextResponse.json({ success: false, error: "Medicine not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: medicine })
  } catch (error) {
    console.error("Error fetching medicine:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch medicine" }, { status: 500 })
  }
}

// PUT /api/medicines/[id] - Update medicine
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid medicine ID" }, { status: 400 })
    }

    // Check if medicine exists
    const existingMedicine = medicineQueries.getById(id)
    if (!existingMedicine) {
      return NextResponse.json({ success: false, error: "Medicine not found" }, { status: 404 })
    }

    const body = await request.json()

    // Validate required fields
    const requiredFields = ["name", "category", "quantity", "expiry_date", "price_per_unit", "supplier", "batch_number"]
    for (const field of requiredFields) {
      if (!body[field] && body[field] !== 0) {
        return NextResponse.json({ success: false, error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Validate numeric fields
    if (typeof body.quantity !== "number" || body.quantity < 0) {
      return NextResponse.json({ success: false, error: "Quantity must be a non-negative number" }, { status: 400 })
    }

    if (typeof body.price_per_unit !== "number" || body.price_per_unit <= 0) {
      return NextResponse.json({ success: false, error: "Price per unit must be a positive number" }, { status: 400 })
    }

    if (body.reorder_level && (typeof body.reorder_level !== "number" || body.reorder_level < 0)) {
      return NextResponse.json(
        { success: false, error: "Reorder level must be a non-negative number" },
        { status: 400 },
      )
    }

    // Validate expiry date
    const expiryDate = new Date(body.expiry_date)
    if (isNaN(expiryDate.getTime())) {
      return NextResponse.json({ success: false, error: "Invalid expiry date format" }, { status: 400 })
    }

    const result = medicineQueries.update(id, {
      name: body.name,
      category: body.category,
      quantity: body.quantity,
      expiry_date: body.expiry_date,
      price_per_unit: body.price_per_unit,
      reorder_level: body.reorder_level || 10,
      supplier: body.supplier,
      batch_number: body.batch_number,
    })

    if (result.changes === 0) {
      return NextResponse.json({ success: false, error: "No changes made" }, { status: 400 })
    }

    // Get the updated medicine
    const updatedMedicine = medicineQueries.getById(id)

    return NextResponse.json({
      success: true,
      data: updatedMedicine,
      message: "Medicine updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating medicine:", error)

    // Handle unique constraint violation (duplicate batch number)
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return NextResponse.json({ success: false, error: "Batch number already exists" }, { status: 409 })
    }

    return NextResponse.json({ success: false, error: "Failed to update medicine" }, { status: 500 })
  }
}

// DELETE /api/medicines/[id] - Delete medicine
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid medicine ID" }, { status: 400 })
    }

    // Check if medicine exists
    const existingMedicine = medicineQueries.getById(id)
    if (!existingMedicine) {
      return NextResponse.json({ success: false, error: "Medicine not found" }, { status: 404 })
    }

    const result = medicineQueries.delete(id)

    if (result.changes === 0) {
      return NextResponse.json({ success: false, error: "Failed to delete medicine" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      message: "Medicine deleted successfully",
    })
  } catch (error: any) {
    console.error("Error deleting medicine:", error)

    // Handle foreign key constraint (medicine has sales records)
    if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return NextResponse.json(
        { success: false, error: "Cannot delete medicine with existing sales records" },
        { status: 409 },
      )
    }

    return NextResponse.json({ success: false, error: "Failed to delete medicine" }, { status: 500 })
  }
}
