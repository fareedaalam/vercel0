import Database from "better-sqlite3"
import path from "path"
import fs from "fs"

const dbPath = path.join(process.cwd(), "data", "medical_inventory.db")

// Ensure data directory exists
const dataDir = path.dirname(dbPath)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// Initialize database connection
let db: Database.Database

export function getDatabase() {
  if (!db) {
    db = new Database(dbPath)
    db.pragma("journal_mode = WAL")
    db.pragma("foreign_keys = ON")
  }
  return db
}

// Initialize database with schema and seed data
export async function initializeDatabase() {
  const database = getDatabase()

  try {
    // Read and execute schema creation script
    const schemaPath = path.join(process.cwd(), "scripts", "01-create-tables.sql")
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, "utf8")
      database.exec(schema)
      console.log("Database schema created successfully")
    }

    // Read and execute seed data script
    const seedPath = path.join(process.cwd(), "scripts", "02-seed-data.sql")
    if (fs.existsSync(seedPath)) {
      const seedData = fs.readFileSync(seedPath, "utf8")
      database.exec(seedData)
      console.log("Database seeded successfully")
    }
  } catch (error) {
    console.error("Database initialization error:", error)
    throw error
  }
}

// Patient operations
export const patientQueries = {
  getAll: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT id, name, age, gender, phone, address, balance_due, last_visit, medical_history
      FROM patients 
      ORDER BY name
    `)
      .all()
      .map((patient) => ({
        ...patient,
        medical_history: JSON.parse(patient.medical_history || "[]"),
      }))
  },

  getById: (id: number) => {
    const db = getDatabase()
    const patient = db
      .prepare(`
      SELECT id, name, age, gender, phone, address, balance_due, last_visit, medical_history
      FROM patients 
      WHERE id = ?
    `)
      .get(id)

    if (patient) {
      return {
        ...patient,
        medical_history: JSON.parse(patient.medical_history || "[]"),
      }
    }
    return null
  },

  create: (patient: any) => {
    const db = getDatabase()
    const stmt = db.prepare(`
      INSERT INTO patients (name, age, gender, phone, address, balance_due, last_visit, medical_history)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)

    return stmt.run(
      patient.name,
      patient.age,
      patient.gender,
      patient.phone,
      patient.address,
      patient.balance_due || 0,
      patient.last_visit,
      JSON.stringify(patient.medical_history || []),
    )
  },

  update: (id: number, patient: any) => {
    const db = getDatabase()
    const stmt = db.prepare(`
      UPDATE patients 
      SET name = ?, age = ?, gender = ?, phone = ?, address = ?, 
          balance_due = ?, last_visit = ?, medical_history = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)

    return stmt.run(
      patient.name,
      patient.age,
      patient.gender,
      patient.phone,
      patient.address,
      patient.balance_due,
      patient.last_visit,
      JSON.stringify(patient.medical_history || []),
      id,
    )
  },

  delete: (id: number) => {
    const db = getDatabase()
    return db.prepare("DELETE FROM patients WHERE id = ?").run(id)
  },
}

// Medicine operations
export const medicineQueries = {
  getAll: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT id, name, category, quantity, expiry_date, price_per_unit, 
             reorder_level, supplier, batch_number
      FROM medicines 
      ORDER BY name
    `)
      .all()
  },

  getById: (id: number) => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT id, name, category, quantity, expiry_date, price_per_unit, 
             reorder_level, supplier, batch_number
      FROM medicines 
      WHERE id = ?
    `)
      .get(id)
  },

  create: (medicine: any) => {
    const db = getDatabase()
    const stmt = db.prepare(`
      INSERT INTO medicines (name, category, quantity, expiry_date, price_per_unit, reorder_level, supplier, batch_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)

    return stmt.run(
      medicine.name,
      medicine.category,
      medicine.quantity,
      medicine.expiry_date,
      medicine.price_per_unit,
      medicine.reorder_level,
      medicine.supplier,
      medicine.batch_number,
    )
  },

  update: (id: number, medicine: any) => {
    const db = getDatabase()
    const stmt = db.prepare(`
      UPDATE medicines 
      SET name = ?, category = ?, quantity = ?, expiry_date = ?, 
          price_per_unit = ?, reorder_level = ?, supplier = ?, batch_number = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)

    return stmt.run(
      medicine.name,
      medicine.category,
      medicine.quantity,
      medicine.expiry_date,
      medicine.price_per_unit,
      medicine.reorder_level,
      medicine.supplier,
      medicine.batch_number,
      id,
    )
  },

  delete: (id: number) => {
    const db = getDatabase()
    return db.prepare("DELETE FROM medicines WHERE id = ?").run(id)
  },

  getLowStock: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT id, name, category, quantity, reorder_level
      FROM medicines 
      WHERE quantity <= reorder_level
      ORDER BY quantity ASC
    `)
      .all()
  },
}

// Sales operations
export const salesQueries = {
  getAll: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT s.id, s.date, p.name as patient_name, m.name as medicine_name,
             s.quantity, s.unit_price, s.total_amount, s.payment_status
      FROM sales s
      JOIN patients p ON s.patient_id = p.id
      JOIN medicines m ON s.medicine_id = m.id
      ORDER BY s.date DESC, s.id DESC
    `)
      .all()
  },

  create: (sale: any) => {
    const db = getDatabase()
    const stmt = db.prepare(`
      INSERT INTO sales (date, patient_id, medicine_id, quantity, unit_price, total_amount, payment_status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)

    return stmt.run(
      sale.date,
      sale.patient_id,
      sale.medicine_id,
      sale.quantity,
      sale.unit_price,
      sale.total_amount,
      sale.payment_status,
    )
  },

  updatePaymentStatus: (id: number, status: string) => {
    const db = getDatabase()
    return db.prepare("UPDATE sales SET payment_status = ? WHERE id = ?").run(status, id)
  },
}

// Dashboard stats
export const statsQueries = {
  getDashboardStats: () => {
    const db = getDatabase()

    const totalPatients = db.prepare("SELECT COUNT(*) as count FROM patients").get().count
    const totalMedicines = db.prepare("SELECT COUNT(*) as count FROM medicines").get().count
    const lowStockCount = db
      .prepare("SELECT COUNT(*) as count FROM medicines WHERE quantity <= reorder_level")
      .get().count
    const pendingBalance = db.prepare("SELECT SUM(balance_due) as total FROM patients").get().total || 0

    const today = new Date().toISOString().split("T")[0]
    const todayRevenue = db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE date = ?").get(today).total || 0
    const todayPatients = db
      .prepare("SELECT COUNT(DISTINCT patient_id) as count FROM sales WHERE date = ?")
      .get(today).count

    return {
      totalPatients,
      totalMedicines,
      lowStockCount,
      pendingBalance,
      todayRevenue,
      todayPatients,
    }
  },

  getDailyStats: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT date, patients_count, revenue
      FROM daily_stats
      ORDER BY date DESC
      LIMIT 30
    `)
      .all()
  },
}

// Close database connection
export function closeDatabase() {
  if (db) {
    db.close()
  }
}
