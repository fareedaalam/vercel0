"use client"

import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { User, Phone, MapPin, Heart, DollarSign, FileText } from "lucide-react"
import type { patients } from "@/data/patients"
import { reports } from "@/data/reports"

interface PatientDetailModalProps {
  patient: (typeof patients)[0] | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PatientDetailModal({ patient, open, onOpenChange }: PatientDetailModalProps) {
  if (!patient) return null

  // Get patient's prescriptions and payments from reports
  const patientTransactions = reports.filter((report) => report.patient_name === patient.name)
  const patientPrescriptions = patientTransactions.map((transaction) => ({
    id: transaction.id,
    date: transaction.date,
    medicine: transaction.medicine_name,
    quantity: transaction.quantity,
    amount: transaction.total_amount,
    status: transaction.payment_status,
  }))

  const patientPayments = patientTransactions
    .filter((transaction) => transaction.payment_status === "Paid")
    .map((transaction) => ({
      id: transaction.id,
      date: transaction.date,
      amount: transaction.total_amount,
      description: `Payment for ${transaction.medicine_name}`,
    }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {patient.name}
          </DialogTitle>
          <DialogDescription>
            Patient ID: #{patient.id} • Last visit: {new Date(patient.last_visit).toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Patient Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Age & Gender</p>
                    <p className="text-sm text-muted-foreground">
                      {patient.age} years, {patient.gender}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Contact</p>
                    <p className="text-sm text-muted-foreground">{patient.phone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Balance Due</p>
                    <Badge variant={patient.balance_due > 0 ? "destructive" : "default"}>
                      ${patient.balance_due.toFixed(2)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Address */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Address</p>
                  <p className="text-sm text-muted-foreground">{patient.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medical History */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-2">
                <Heart className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Medical History</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {patient.medical_history.map((condition, index) => (
                      <Badge key={index} variant="secondary">
                        {condition}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for detailed information */}
          <Tabs defaultValue="prescriptions" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
            </TabsList>

            <TabsContent value="prescriptions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Prescription History
                  </CardTitle>
                  <CardDescription>All prescriptions and medications for this patient</CardDescription>
                </CardHeader>
                <CardContent>
                  {patientPrescriptions.length > 0 ? (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Medicine</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {patientPrescriptions.map((prescription) => (
                            <TableRow key={prescription.id}>
                              <TableCell>{new Date(prescription.date).toLocaleDateString()}</TableCell>
                              <TableCell>{prescription.medicine}</TableCell>
                              <TableCell>{prescription.quantity}</TableCell>
                              <TableCell>${prescription.amount.toFixed(2)}</TableCell>
                              <TableCell>
                                <Badge variant={prescription.status === "Paid" ? "default" : "secondary"}>
                                  {prescription.status}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No prescriptions found</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Payment History
                  </CardTitle>
                  <CardDescription>All payments made by this patient</CardDescription>
                </CardHeader>
                <CardContent>
                  {patientPayments.length > 0 ? (
                    <div className="space-y-3">
                      {patientPayments.map((payment) => (
                        <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{payment.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(payment.date).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-green-600">${payment.amount.toFixed(2)}</p>
                            <Badge variant="default">Paid</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No payments found</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}
