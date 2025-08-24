import { type NextRequest, NextResponse } from "next/server"
import { salesQueries, medicineQueries, patientQueries, initializeDatabase } from "@/lib/database"

// Initialize database on first API call
let dbInitialized = false

async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase()
    dbInitialized = true
  }
}

// GET /api/sales - Get all sales/reports
export async function GET(request: NextRequest) {
  try {
    await ensureDbInitialized()
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const patientId = searchParams.get("patientId")
    const paymentStatus = searchParams.get("paymentStatus")

    // For now, get all sales - can add filtering later
    const sales = salesQueries.getAll()

    // Apply filters if provided
    let filteredSales = sales

    if (startDate) {
      filteredSales = filteredSales.filter((sale) => sale.date >= startDate)
    }

    if (endDate) {
      filteredSales = filteredSales.filter((sale) => sale.date <= endDate)
    }

    if (patientId) {
      const patientIdNum = Number.parseInt(patientId)
      if (!isNaN(patientIdNum)) {
        filteredSales = filteredSales.filter((sale) => sale.patient_id === patientIdNum)
      }
    }

    if (paymentStatus) {
      filteredSales = filteredSales.filter((sale) => sale.payment_status === paymentStatus)
    }

    return NextResponse.json({ success: true, data: filteredSales })
  } catch (error) {
    console.error("Error fetching sales:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch sales" }, { status: 500 })
  }
}

// POST /api/sales - Create new sale
export async function POST(request: NextRequest) {
  try {
    await ensureDbInitialized()
    const body = await request.json()

    // Validate required fields
    const requiredFields = ["patient_id", "medicine_id", "quantity", "payment_status"]
    for (const field of requiredFields) {
      if (!body[field] && body[field] !== 0) {
        return NextResponse.json({ success: false, error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Validate patient exists
    const patient = patientQueries.getById(body.patient_id)
    if (!patient) {
      return NextResponse.json({ success: false, error: "Patient not found" }, { status: 404 })
    }

    // Validate medicine exists and has sufficient stock
    const medicine = medicineQueries.getById(body.medicine_id)
    if (!medicine) {
      return NextResponse.json({ success: false, error: "Medicine not found" }, { status: 404 })
    }

    if (medicine.quantity < body.quantity) {
      return NextResponse.json(
        { success: false, error: `Insufficient stock. Available: ${medicine.quantity}` },
        { status: 400 },
      )
    }

    // Validate quantity
    if (typeof body.quantity !== "number" || body.quantity <= 0) {
      return NextResponse.json({ success: false, error: "Quantity must be a positive number" }, { status: 400 })
    }

    // Validate payment status
    if (!["Paid", "Pending", "Cancelled"].includes(body.payment_status)) {
      return NextResponse.json(
        { success: false, error: "Payment status must be Paid, Pending, or Cancelled" },
        { status: 400 },
      )
    }

    // Calculate total amount
    const unitPrice = body.unit_price || medicine.price_per_unit
    const totalAmount = unitPrice * body.quantity
    const saleDate = body.date || new Date().toISOString().split("T")[0]

    // Create the sale
    const result = salesQueries.create({
      date: saleDate,
      patient_id: body.patient_id,
      medicine_id: body.medicine_id,
      quantity: body.quantity,
      unit_price: unitPrice,
      total_amount: totalAmount,
      payment_status: body.payment_status,
    })

    // Update medicine stock
    const updatedQuantity = medicine.quantity - body.quantity
    medicineQueries.update(body.medicine_id, {
      ...medicine,
      quantity: updatedQuantity,
    })

    // Update patient balance if payment is pending
    if (body.payment_status === "Pending") {
      const updatedBalance = patient.balance_due + totalAmount
      patientQueries.update(body.patient_id, {
        ...patient,
        balance_due: updatedBalance,
        last_visit: saleDate,
      })
    } else if (body.payment_status === "Paid") {
      // Update last visit date
      patientQueries.update(body.patient_id, {
        ...patient,
        last_visit: saleDate,
      })
    }

    return NextResponse.json(
      {
        success: true,
        data: { id: result.lastInsertRowid, ...body, unit_price: unitPrice, total_amount: totalAmount },
        message: "Sale created successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating sale:", error)
    return NextResponse.json({ success: false, error: "Failed to create sale" }, { status: 500 })
  }
}
