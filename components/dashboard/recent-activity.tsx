"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"

export function RecentActivity() {
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchRecentSales() {
      try {
        const response = await fetch("/api/sales")
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            // Get the 5 most recent transactions
            setRecentTransactions(result.data.slice(0, 5))
          }
        }
      } catch (error) {
        console.error("Error fetching recent sales:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchRecentSales()
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Latest prescription sales and payments</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-[200px]">
            <p className="text-muted-foreground">Loading recent activity...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{transaction.patient_name}</p>
                    <p className="text-sm text-muted-foreground">{transaction.medicine_name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={transaction.payment_status === "Paid" ? "default" : "secondary"}>
                      {transaction.payment_status}
                    </Badge>
                    <div className="text-sm font-medium">${transaction.total_amount}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent transactions</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
