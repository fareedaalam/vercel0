"use client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PrescriptionForm } from "@/components/prescriptions/prescription-form"
import { PrescriptionsList } from "@/components/prescriptions/prescriptions-list"

export default function PrescriptionsPage() {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="new" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="new">New Prescription</TabsTrigger>
          <TabsTrigger value="history">Prescription History</TabsTrigger>
        </TabsList>
        <TabsContent value="new" className="space-y-4">
          <PrescriptionForm />
        </TabsContent>
        <TabsContent value="history" className="space-y-4">
          <PrescriptionsList />
        </TabsContent>
      </Tabs>
    </div>
  )
}
