import { getDatabase } from "./database"
import fs from "fs"
import path from "path"

// Database backup utility
export async function backupDatabase(backupPath?: string) {
  const db = getDatabase()
  const defaultBackupPath = path.join(process.cwd(), "backups", `backup-${Date.now()}.db`)
  const finalBackupPath = backupPath || defaultBackupPath

  // Ensure backup directory exists
  const backupDir = path.dirname(finalBackupPath)
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true })
  }

  try {
    db.backup(finalBackupPath)
    console.log(`Database backed up to: ${finalBackupPath}`)
    return finalBackupPath
  } catch (error) {
    console.error("Backup failed:", error)
    throw error
  }
}

// Database health check
export async function checkDatabaseHealth() {
  const db = getDatabase()

  try {
    // Check if all tables exist
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
    const expectedTables = ["patients", "medicines", "sales", "daily_stats"]

    const existingTables = tables.map((t) => t.name)
    const missingTables = expectedTables.filter((table) => !existingTables.includes(table))

    if (missingTables.length > 0) {
      return {
        healthy: false,
        issues: [`Missing tables: ${missingTables.join(", ")}`],
      }
    }

    // Check for data integrity
    const issues = []

    // Check for orphaned sales records
    const orphanedSales = db
      .prepare(`
      SELECT COUNT(*) as count FROM sales s 
      WHERE NOT EXISTS (SELECT 1 FROM patients p WHERE p.id = s.patient_id)
         OR NOT EXISTS (SELECT 1 FROM medicines m WHERE m.id = s.medicine_id)
    `)
      .get()

    if (orphanedSales.count > 0) {
      issues.push(`${orphanedSales.count} orphaned sales records found`)
    }

    // Check for negative medicine quantities
    const negativeStock = db.prepare("SELECT COUNT(*) as count FROM medicines WHERE quantity < 0").get()
    if (negativeStock.count > 0) {
      issues.push(`${negativeStock.count} medicines with negative stock`)
    }

    // Check for invalid dates
    const invalidDates = db
      .prepare(`
      SELECT COUNT(*) as count FROM sales 
      WHERE date NOT LIKE '____-__-__' OR date < '2020-01-01' OR date > date('now', '+1 year')
    `)
      .get()

    if (invalidDates.count > 0) {
      issues.push(`${invalidDates.count} sales with invalid dates`)
    }

    return {
      healthy: issues.length === 0,
      issues: issues,
      tableCount: existingTables.length,
      tables: existingTables,
    }
  } catch (error) {
    return {
      healthy: false,
      issues: [`Database error: ${error.message}`],
    }
  }
}

// Clean up orphaned records
export async function cleanupDatabase() {
  const db = getDatabase()

  try {
    db.transaction(() => {
      // Remove orphaned sales records
      const orphanedSalesResult = db
        .prepare(`
        DELETE FROM sales 
        WHERE NOT EXISTS (SELECT 1 FROM patients p WHERE p.id = sales.patient_id)
           OR NOT EXISTS (SELECT 1 FROM medicines m WHERE m.id = sales.medicine_id)
      `)
        .run()

      console.log(`Removed ${orphanedSalesResult.changes} orphaned sales records`)

      // Update daily stats based on actual sales data
      db.prepare("DELETE FROM daily_stats").run()

      const dailyStatsInsert = db.prepare(`
        INSERT INTO daily_stats (date, patients_count, revenue)
        SELECT 
          date,
          COUNT(DISTINCT patient_id) as patients_count,
          SUM(CASE WHEN payment_status = 'Paid' THEN total_amount ELSE 0 END) as revenue
        FROM sales 
        GROUP BY date
        ORDER BY date
      `)

      const statsResult = dailyStatsInsert.run()
      console.log(`Regenerated ${statsResult.changes} daily stats records`)
    })()

    return { success: true, message: "Database cleanup completed successfully" }
  } catch (error) {
    console.error("Cleanup failed:", error)
    return { success: false, error: error.message }
  }
}

// Reset database to initial state
export async function resetDatabase() {
  const db = getDatabase()

  try {
    // Drop all tables
    db.prepare("DROP TABLE IF EXISTS sales").run()
    db.prepare("DROP TABLE IF EXISTS daily_stats").run()
    db.prepare("DROP TABLE IF EXISTS medicines").run()
    db.prepare("DROP TABLE IF EXISTS patients").run()

    console.log("All tables dropped successfully")
    return { success: true, message: "Database reset completed. Run initialization to restore schema." }
  } catch (error) {
    console.error("Reset failed:", error)
    return { success: false, error: error.message }
  }
}

// Get database statistics
export async function getDatabaseStats() {
  const db = getDatabase()

  try {
    const stats = {
      patients: db.prepare("SELECT COUNT(*) as count FROM patients").get().count,
      medicines: db.prepare("SELECT COUNT(*) as count FROM medicines").get().count,
      sales: db.prepare("SELECT COUNT(*) as count FROM sales").get().count,
      dailyStats: db.prepare("SELECT COUNT(*) as count FROM daily_stats").get().count,
      totalRevenue:
        db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE payment_status = 'Paid'").get().total || 0,
      pendingRevenue:
        db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE payment_status = 'Pending'").get().total || 0,
      lowStockMedicines: db.prepare("SELECT COUNT(*) as count FROM medicines WHERE quantity <= reorder_level").get()
        .count,
      expiredMedicines: db.prepare("SELECT COUNT(*) as count FROM medicines WHERE expiry_date < date('now')").get()
        .count,
    }

    return stats
  } catch (error) {
    console.error("Error getting database stats:", error)
    throw error
  }
}

// Validate data integrity
export async function validateData() {
  const db = getDatabase()
  const issues = []

  try {
    // Check for duplicate phone numbers
    const duplicatePhones = db
      .prepare(`
      SELECT phone, COUNT(*) as count 
      FROM patients 
      GROUP BY phone 
      HAVING COUNT(*) > 1
    `)
      .all()

    if (duplicatePhones.length > 0) {
      issues.push(`Duplicate phone numbers found: ${duplicatePhones.map((p) => p.phone).join(", ")}`)
    }

    // Check for duplicate batch numbers
    const duplicateBatches = db
      .prepare(`
      SELECT batch_number, COUNT(*) as count 
      FROM medicines 
      GROUP BY batch_number 
      HAVING COUNT(*) > 1
    `)
      .all()

    if (duplicateBatches.length > 0) {
      issues.push(`Duplicate batch numbers found: ${duplicateBatches.map((b) => b.batch_number).join(", ")}`)
    }

    // Check for invalid medical history JSON
    const patients = db.prepare("SELECT id, medical_history FROM patients").all()
    for (const patient of patients) {
      try {
        JSON.parse(patient.medical_history)
      } catch {
        issues.push(`Invalid medical history JSON for patient ID ${patient.id}`)
      }
    }

    return {
      valid: issues.length === 0,
      issues: issues,
    }
  } catch (error) {
    return {
      valid: false,
      issues: [`Validation error: ${error.message}`],
    }
  }
}
