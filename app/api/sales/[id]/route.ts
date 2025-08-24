import { type NextRequest, NextResponse } from "next/server"
import { salesQueries, patientQueries, initializeDatabase } from "@/lib/database"

// Initialize database on first API call
let dbInitialized = false

async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase()
    dbInitialized = true
  }
}

// PUT /api/sales/[id] - Update payment status
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ensureDbInitialized()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Invalid sale ID" }, { status: 400 })
    }

    const body = await request.json()

    // Validate payment status
    if (!body.payment_status || !["Paid", "Pending", "Cancelled"].includes(body.payment_status)) {
      return NextResponse.json(
        { success: false, error: "Payment status must be Paid, Pending, or Cancelled" },
        { status: 400 },
      )
    }

    // Get the sale details first
    const sales = salesQueries.getAll()
    const sale = sales.find((s) => s.id === id)

    if (!sale) {
      return NextResponse.json({ success: false, error: "Sale not found" }, { status: 404 })
    }

    const oldStatus = sale.payment_status
    const newStatus = body.payment_status

    // Update payment status
    const result = salesQueries.updatePaymentStatus(id, newStatus)

    if (result.changes === 0) {
      return NextResponse.json({ success: false, error: "No changes made" }, { status: 400 })
    }

    // Update patient balance based on status change
    if (oldStatus !== newStatus) {
      const patient = patientQueries.getById(sale.patient_id)
      if (patient) {
        let newBalance = patient.balance_due

        // If changing from Pending to Paid, reduce balance
        if (oldStatus === "Pending" && newStatus === "Paid") {
          newBalance = Math.max(0, patient.balance_due - sale.total_amount)
        }
        // If changing from Paid to Pending, increase balance
        else if (oldStatus === "Paid" && newStatus === "Pending") {
          newBalance = patient.balance_due + sale.total_amount
        }
        // If changing from Pending to Cancelled, reduce balance
        else if (oldStatus === "Pending" && newStatus === "Cancelled") {
          newBalance = Math.max(0, patient.balance_due - sale.total_amount)
        }
        // If changing from Cancelled to Pending, increase balance
        else if (oldStatus === "Cancelled" && newStatus === "Pending") {
          newBalance = patient.balance_due + sale.total_amount
        }

        if (newBalance !== patient.balance_due) {
          patientQueries.update(sale.patient_id, {
            ...patient,
            balance_due: newBalance,
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Payment status updated successfully",
    })
  } catch (error) {
    console.error("Error updating payment status:", error)
    return NextResponse.json({ success: false, error: "Failed to update payment status" }, { status: 500 })
  }
}
