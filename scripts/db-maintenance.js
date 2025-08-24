import {
  backupDatabase,
  checkDatabaseHealth,
  cleanupDatabase,
  getDatabaseStats,
  validateData,
} from "../lib/db-utils.js"

async function runMaintenance() {
  console.log("🔧 Starting database maintenance...\n")

  try {
    // 1. Health check
    console.log("1. Running health check...")
    const health = await checkDatabaseHealth()
    if (health.healthy) {
      console.log("✅ Database is healthy")
    } else {
      console.log("⚠️  Issues found:")
      health.issues.forEach((issue) => console.log(`   - ${issue}`))
    }
    console.log()

    // 2. Data validation
    console.log("2. Validating data integrity...")
    const validation = await validateData()
    if (validation.valid) {
      console.log("✅ Data validation passed")
    } else {
      console.log("⚠️  Validation issues:")
      validation.issues.forEach((issue) => console.log(`   - ${issue}`))
    }
    console.log()

    // 3. Database stats
    console.log("3. Database statistics:")
    const stats = await getDatabaseStats()
    console.log(`   - Patients: ${stats.patients}`)
    console.log(`   - Medicines: ${stats.medicines}`)
    console.log(`   - Sales: ${stats.sales}`)
    console.log(`   - Total Revenue: $${stats.totalRevenue.toFixed(2)}`)
    console.log(`   - Pending Revenue: $${stats.pendingRevenue.toFixed(2)}`)
    console.log(`   - Low Stock Items: ${stats.lowStockMedicines}`)
    console.log(`   - Expired Medicines: ${stats.expiredMedicines}`)
    console.log()

    // 4. Backup
    console.log("4. Creating backup...")
    const backupPath = await backupDatabase()
    console.log(`✅ Backup created: ${backupPath}`)
    console.log()

    // 5. Cleanup (optional)
    const shouldCleanup = process.argv.includes("--cleanup")
    if (shouldCleanup) {
      console.log("5. Running cleanup...")
      const cleanupResult = await cleanupDatabase()
      if (cleanupResult.success) {
        console.log("✅ Cleanup completed")
      } else {
        console.log(`❌ Cleanup failed: ${cleanupResult.error}`)
      }
    } else {
      console.log("5. Skipping cleanup (use --cleanup flag to enable)")
    }

    console.log("\n🎉 Maintenance completed successfully!")
  } catch (error) {
    console.error("❌ Maintenance failed:", error)
    process.exit(1)
  }
}

export { runMaintenance }

// Run maintenance if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runMaintenance()
}
