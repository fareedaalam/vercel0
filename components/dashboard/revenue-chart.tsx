"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState } from "react"

export function RevenueChart() {
  const [dailyStats, setDailyStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDailyStats() {
      try {
        const response = await fetch("/api/dashboard/daily-stats")
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            setDailyStats(result.data.reverse()) // Reverse to show chronological order
          }
        }
      } catch (error) {
        console.error("Error fetching daily stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDailyStats()
  }, [])

  const maxRevenue = Math.max(...dailyStats.map((stat) => stat.revenue), 1)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Revenue</CardTitle>
        <CardDescription>Revenue and patient visits over the last 8 days</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-[300px]">
            <p className="text-muted-foreground">Loading chart data...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dailyStats.map((stat, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-16 text-sm text-muted-foreground">
                  {new Date(stat.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">${stat.revenue}</span>
                    <span className="text-xs text-muted-foreground">({stat.patients} patients)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(stat.revenue / maxRevenue) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
