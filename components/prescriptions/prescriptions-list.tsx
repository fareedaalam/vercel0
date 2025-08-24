"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Eye, FileText } from "lucide-react"
import { reports } from "@/data/reports"

export function PrescriptionsList() {
  const [searchTerm, setSearchTerm] = useState("")

  // Group reports by patient and date to simulate prescriptions
  const prescriptions = reports.reduce(
    (acc, report) => {
      const key = `${report.patient_name}-${report.date}`
      if (!acc[key]) {
        acc[key] = {
          id: report.id,
          patient_name: report.patient_name,
          date: report.date,
          items: [],
          total_amount: 0,
          payment_status: report.payment_status,
        }
      }
      acc[key].items.push({
        medicine_name: report.medicine_name,
        quantity: report.quantity,
        unit_price: report.unit_price,
        total: report.total_amount,
      })
      acc[key].total_amount += report.total_amount
      return acc
    },
    {} as Record<string, any>,
  )

  const prescriptionsList = Object.values(prescriptions).sort(
    (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  const filteredPrescriptions = prescriptionsList.filter((prescription: any) =>
    prescription.patient_name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Prescription History</h2>
        <p className="text-muted-foreground">View all past prescriptions and their status</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            All Prescriptions
          </CardTitle>
          <CardDescription>Search and view prescription records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search prescriptions by patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Medicines</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPrescriptions.map((prescription: any) => (
                  <TableRow key={`${prescription.patient_name}-${prescription.date}`}>
                    <TableCell>{new Date(prescription.date).toLocaleDateString()}</TableCell>
                    <TableCell className="font-medium">{prescription.patient_name}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {prescription.items.slice(0, 2).map((item: any, index: number) => (
                          <div key={index} className="text-sm">
                            {item.medicine_name} (x{item.quantity})
                          </div>
                        ))}
                        {prescription.items.length > 2 && (
                          <div className="text-xs text-muted-foreground">+{prescription.items.length - 2} more</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">${prescription.total_amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={prescription.payment_status === "Paid" ? "default" : "secondary"}>
                        {prescription.payment_status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredPrescriptions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No prescriptions found matching your search criteria.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
