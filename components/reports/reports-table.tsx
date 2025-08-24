"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Download, FileText, CalendarIcon, BarChart3, TrendingUp, DollarSign, Users, Pill } from "lucide-react"
import { reports, dailyStats } from "@/data/reports"
import { patients } from "@/data/patients"
import { medicines } from "@/data/medicines"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

export function ReportsTable() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState<Date>()
  const [dateTo, setDateTo] = useState<Date>()

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.medicine_name.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || report.payment_status === statusFilter

    const reportDate = new Date(report.date)
    const matchesDateFrom = !dateFrom || reportDate >= dateFrom
    const matchesDateTo = !dateTo || reportDate <= dateTo

    return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo
  })

  // Calculate summary statistics
  const totalRevenue = filteredReports.reduce((sum, report) => sum + report.total_amount, 0)
  const paidRevenue = filteredReports
    .filter((report) => report.payment_status === "Paid")
    .reduce((sum, report) => sum + report.total_amount, 0)
  const pendingRevenue = filteredReports
    .filter((report) => report.payment_status === "Pending")
    .reduce((sum, report) => sum + report.total_amount, 0)
  const totalTransactions = filteredReports.length

  const exportToCsv = () => {
    const csvContent = [
      ["Date", "Patient", "Medicine", "Quantity", "Unit Price", "Total", "Status"].join(","),
      ...filteredReports.map((report) =>
        [
          report.date,
          report.patient_name,
          report.medicine_name,
          report.quantity,
          report.unit_price,
          report.total_amount,
          report.payment_status,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `sales-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Success",
      description: "Report exported to CSV successfully!",
    })
  }

  const exportToPdf = () => {
    // In a real app, this would generate a PDF
    toast({
      title: "PDF Export",
      description: "PDF export functionality would be implemented here.",
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reports & Analytics</h2>
          <p className="text-muted-foreground">View sales reports, analytics, and export data</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportToCsv} variant="outline" className="flex items-center gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={exportToPdf} variant="outline" className="flex items-center gap-2 bg-transparent">
            <FileText className="h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      <Tabs defaultValue="sales" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sales">Sales Reports</TabsTrigger>
          <TabsTrigger value="inventory">Inventory Reports</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div>
                    <div className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground">Total Revenue</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <div>
                    <div className="text-2xl font-bold text-blue-600">${paidRevenue.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground">Paid Amount</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-yellow-600" />
                  <div>
                    <div className="text-2xl font-bold text-yellow-600">${pendingRevenue.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground">Pending Amount</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-600" />
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{totalTransactions}</div>
                    <p className="text-xs text-muted-foreground">Total Transactions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Sales Report</CardTitle>
              <CardDescription>Filter and view all sales transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex items-center gap-2 flex-1">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by patient or medicine name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Payment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-[140px] justify-start text-left font-normal",
                          !dateFrom && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFrom ? format(dateFrom, "PPP") : "From date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus />
                    </PopoverContent>
                  </Popover>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-[140px] justify-start text-left font-normal",
                          !dateTo && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateTo ? format(dateTo, "PPP") : "To date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="rounded-md border mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Medicine</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>{new Date(report.date).toLocaleDateString()}</TableCell>
                        <TableCell className="font-medium">{report.patient_name}</TableCell>
                        <TableCell>{report.medicine_name}</TableCell>
                        <TableCell>{report.quantity}</TableCell>
                        <TableCell>${report.unit_price.toFixed(2)}</TableCell>
                        <TableCell className="font-medium">${report.total_amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={report.payment_status === "Paid" ? "default" : "secondary"}>
                            {report.payment_status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {filteredReports.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No transactions found matching your criteria.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5" />
                  Inventory Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Medicines:</span>
                    <span className="font-medium">{medicines.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Low Stock Items:</span>
                    <span className="font-medium text-red-600">
                      {medicines.filter((med) => med.quantity <= med.reorder_level).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Stock Value:</span>
                    <span className="font-medium">
                      ${medicines.reduce((sum, med) => sum + med.quantity * med.price_per_unit, 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Categories:</span>
                    <span className="font-medium">{new Set(medicines.map((med) => med.category)).size}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Selling Medicines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(
                    reports.reduce(
                      (acc, report) => {
                        acc[report.medicine_name] = (acc[report.medicine_name] || 0) + report.quantity
                        return acc
                      },
                      {} as Record<string, number>,
                    ),
                  )
                    .sort(([, a], [, b]) => b - a)
                    .slice(0, 5)
                    .map(([medicine, quantity]) => (
                      <div key={medicine} className="flex justify-between">
                        <span className="text-sm">{medicine}</span>
                        <Badge variant="outline">{quantity} sold</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <div>
                    <div className="text-2xl font-bold">{patients.length}</div>
                    <p className="text-xs text-muted-foreground">Total Patients</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div>
                    <div className="text-2xl font-bold">
                      ${(dailyStats.reduce((sum, stat) => sum + stat.revenue, 0) / dailyStats.length).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">Avg Daily Revenue</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                  <div>
                    <div className="text-2xl font-bold">
                      {(dailyStats.reduce((sum, stat) => sum + stat.patients, 0) / dailyStats.length).toFixed(0)}
                    </div>
                    <p className="text-xs text-muted-foreground">Avg Daily Patients</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Patient Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-2">By Gender</h4>
                  <div className="space-y-2">
                    {Object.entries(
                      patients.reduce(
                        (acc, patient) => {
                          acc[patient.gender] = (acc[patient.gender] || 0) + 1
                          return acc
                        },
                        {} as Record<string, number>,
                      ),
                    ).map(([gender, count]) => (
                      <div key={gender} className="flex justify-between">
                        <span>{gender}</span>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Outstanding Balances</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Patients with Balance:</span>
                      <Badge variant="outline">{patients.filter((p) => p.balance_due > 0).length}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Outstanding:</span>
                      <Badge variant="destructive">
                        ${patients.reduce((sum, p) => sum + p.balance_due, 0).toFixed(2)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
