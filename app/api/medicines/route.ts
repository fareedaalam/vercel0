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

// GET /api/medicines - Get all medicines
export async function GET(request: NextRequest) {
  try {
    await ensureDbInitialized()
    const { searchParams } = new URL(request.url)
    const lowStock = searchParams.get("lowStock")

    let medicines
    if (lowStock === "true") {
      medicines = medicineQueries.getLowStock()
    } else {
      medicines = medicineQueries.getAll()
    }

    return NextResponse.json({ success: true, data: medicines })
  } catch (error) {
    console.error("Error fetching medicines:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch medicines" }, { status: 500 })
  }
}

// POST /api/medicines - Create new medicine
export async function POST(request: NextRequest) {
  try {
    await ensureDbInitialized()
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

    const result = medicineQueries.create({
      name: body.name,
      category: body.category,
      quantity: body.quantity,
      expiry_date: body.expiry_date,
      price_per_unit: body.price_per_unit,
      reorder_level: body.reorder_level || 10,
      supplier: body.supplier,
      batch_number: body.batch_number,
    })

    // Get the created medicine
    const newMedicine = medicineQueries.getById(result.lastInsertRowid as number)

    return NextResponse.json(
      { success: true, data: newMedicine, message: "Medicine created successfully" },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Error creating medicine:", error)

    // Handle unique constraint violation (duplicate batch number)
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return NextResponse.json({ success: false, error: "Batch number already exists" }, { status: 409 })
    }

    return NextResponse.json({ success: false, error: "Failed to create medicine" }, { status: 500 })
  }
}
