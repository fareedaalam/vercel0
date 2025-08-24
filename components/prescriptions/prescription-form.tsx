"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Plus, Trash2, User, Pill, Calculator, Save, UserPlus, Check, ChevronsUpDown } from "lucide-react"
import { patients } from "@/data/patients"
import { medicines } from "@/data/medicines"
import { useToast } from "@/hooks/use-toast"
import { AddPatientModal } from "@/components/patients/add-patient-modal"
import { cn } from "@/lib/utils"

interface PrescriptionItem {
  medicineId: number
  medicineName: string
  quantity: number
  pricePerUnit: number
  total: number
}

export function PrescriptionForm() {
  const { toast } = useToast()
  const [selectedPatientId, setSelectedPatientId] = useState<string>("")
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([])
  const [selectedMedicineId, setSelectedMedicineId] = useState<string>("")
  const [quantity, setQuantity] = useState<string>("1")
  const [doctorNotes, setDoctorNotes] = useState<string>("")
  const [showAddPatientModal, setShowAddPatientModal] = useState(false)
  const [dynamicPatients, setDynamicPatients] = useState(patients)
  const [openPatientCombobox, setOpenPatientCombobox] = useState(false)
  const [openMedicineCombobox, setOpenMedicineCombobox] = useState(false)

  const selectedPatient = dynamicPatients.find((p) => p.id.toString() === selectedPatientId)
  const availableMedicines = medicines.filter((med) => med.quantity > 0)

  const handlePatientAdded = (newPatient: any) => {
    setDynamicPatients((prev) => [...prev, newPatient])
    setSelectedPatientId(newPatient.id.toString())
    toast({
      title: "Patient Added",
      description: `${newPatient.name} has been added and selected for this prescription.`,
    })
  }

  const addMedicine = () => {
    if (!selectedMedicineId || !quantity) {
      toast({
        title: "Error",
        description: "Please select a medicine and enter quantity.",
        variant: "destructive",
      })
      return
    }

    const medicine = medicines.find((m) => m.id.toString() === selectedMedicineId)
    if (!medicine) return

    const qty = Number.parseInt(quantity)
    if (qty <= 0 || qty > medicine.quantity) {
      toast({
        title: "Error",
        description: `Invalid quantity. Available stock: ${medicine.quantity}`,
        variant: "destructive",
      })
      return
    }

    const existingIndex = prescriptionItems.findIndex((item) => item.medicineId === medicine.id)
    if (existingIndex >= 0) {
      const updatedItems = [...prescriptionItems]
      updatedItems[existingIndex].quantity += qty
      updatedItems[existingIndex].total = updatedItems[existingIndex].quantity * medicine.price_per_unit
      setPrescriptionItems(updatedItems)
    } else {
      const newItem: PrescriptionItem = {
        medicineId: medicine.id,
        medicineName: medicine.name,
        quantity: qty,
        pricePerUnit: medicine.price_per_unit,
        total: qty * medicine.price_per_unit,
      }
      setPrescriptionItems([...prescriptionItems, newItem])
    }

    setSelectedMedicineId("")
    setQuantity("1")
  }

  const removeMedicine = (medicineId: number) => {
    setPrescriptionItems(prescriptionItems.filter((item) => item.medicineId !== medicineId))
  }

  const updateQuantity = (medicineId: number, newQuantity: number) => {
    if (newQuantity <= 0) return

    const medicine = medicines.find((m) => m.id === medicineId)
    if (!medicine || newQuantity > medicine.quantity) {
      toast({
        title: "Error",
        description: `Invalid quantity. Available stock: ${medicine?.quantity || 0}`,
        variant: "destructive",
      })
      return
    }

    setPrescriptionItems(
      prescriptionItems.map((item) =>
        item.medicineId === medicineId
          ? { ...item, quantity: newQuantity, total: newQuantity * item.pricePerUnit }
          : item,
      ),
    )
  }

  const totalAmount = prescriptionItems.reduce((sum, item) => sum + item.total, 0)

  const savePrescription = () => {
    if (!selectedPatientId) {
      toast({
        title: "Error",
        description: "Please select a patient.",
        variant: "destructive",
      })
      return
    }

    if (prescriptionItems.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one medicine.",
        variant: "destructive",
      })
      return
    }

    const prescriptionData = {
      patientId: selectedPatientId,
      patientName: selectedPatient?.name,
      items: prescriptionItems,
      totalAmount,
      doctorNotes,
      date: new Date().toISOString().split("T")[0],
    }

    console.log("Saving prescription:", prescriptionData)

    toast({
      title: "Success",
      description: "Prescription saved successfully!",
    })

    setSelectedPatientId("")
    setPrescriptionItems([])
    setDoctorNotes("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">New Prescription</h2>
        <p className="text-muted-foreground">Create a new prescription for a patient</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient Information
            </CardTitle>
            <CardDescription>Select the patient for this prescription</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Select Patient</Label>
              <div className="flex gap-2">
                <Popover open={openPatientCombobox} onOpenChange={setOpenPatientCombobox}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openPatientCombobox}
                      className="flex-1 justify-between bg-transparent"
                    >
                      {selectedPatientId
                        ? dynamicPatients.find((patient) => patient.id.toString() === selectedPatientId)?.name
                        : "Choose a patient"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command>
                      <CommandInput placeholder="Search patients..." />
                      <CommandList>
                        <CommandEmpty>No patient found.</CommandEmpty>
                        <CommandGroup>
                          {dynamicPatients.map((patient) => (
                            <CommandItem
                              key={patient.id}
                              value={`${patient.name} ${patient.age} ${patient.gender}`}
                              onSelect={() => {
                                setSelectedPatientId(patient.id.toString())
                                setOpenPatientCombobox(false)
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedPatientId === patient.id.toString() ? "opacity-100" : "opacity-0",
                                )}
                              />
                              {patient.name} - {patient.age}y, {patient.gender}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowAddPatientModal(true)}
                  title="Add New Patient"
                >
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Can't find the patient? Click the + button to add a new patient.
              </p>
            </div>

            {selectedPatient && (
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Patient:</span>
                  <span>{selectedPatient.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Age:</span>
                  <span>{selectedPatient.age} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Phone:</span>
                  <span>{selectedPatient.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Balance Due:</span>
                  <Badge variant={selectedPatient.balance_due > 0 ? "destructive" : "default"}>
                    ${selectedPatient.balance_due.toFixed(2)}
                  </Badge>
                </div>
                {selectedPatient.medical_history.length > 0 && (
                  <div>
                    <span className="font-medium">Medical History:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedPatient.medical_history.map((condition, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pill className="h-5 w-5" />
              Add Medicines
            </CardTitle>
            <CardDescription>Select medicines and quantities for the prescription</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Select Medicine</Label>
                <Popover open={openMedicineCombobox} onOpenChange={setOpenMedicineCombobox}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openMedicineCombobox}
                      className="w-full justify-between bg-transparent"
                    >
                      {selectedMedicineId
                        ? availableMedicines.find((medicine) => medicine.id.toString() === selectedMedicineId)?.name
                        : "Choose medicine"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command>
                      <CommandInput placeholder="Search medicines..." />
                      <CommandList>
                        <CommandEmpty>No medicine found.</CommandEmpty>
                        <CommandGroup>
                          {availableMedicines.map((medicine) => (
                            <CommandItem
                              key={medicine.id}
                              value={`${medicine.name} ${medicine.category}`}
                              onSelect={() => {
                                setSelectedMedicineId(medicine.id.toString())
                                setOpenMedicineCombobox(false)
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedMedicineId === medicine.id.toString() ? "opacity-100" : "opacity-0",
                                )}
                              />
                              {medicine.name} (Stock: {medicine.quantity})
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                />
              </div>
            </div>
            <Button onClick={addMedicine} className="w-full" disabled={!selectedMedicineId || !quantity}>
              <Plus className="h-4 w-4 mr-2" />
              Add Medicine
            </Button>
          </CardContent>
        </Card>
      </div>

      {prescriptionItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Prescription Items
            </CardTitle>
            <CardDescription>Review and modify the selected medicines</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Price per Unit</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prescriptionItems.map((item) => (
                    <TableRow key={item.medicineId}>
                      <TableCell className="font-medium">{item.medicineName}</TableCell>
                      <TableCell>${item.pricePerUnit.toFixed(2)}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.medicineId, Number.parseInt(e.target.value) || 1)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell className="font-medium">${item.total.toFixed(2)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMedicine(item.medicineId)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-between items-center mt-4 p-4 bg-muted rounded-lg">
              <span className="text-lg font-semibold">Total Amount:</span>
              <span className="text-2xl font-bold text-primary">${totalAmount.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Doctor Notes</CardTitle>
          <CardDescription>Add any additional instructions or notes for the patient</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={doctorNotes}
            onChange={(e) => setDoctorNotes(e.target.value)}
            placeholder="Enter dosage instructions, precautions, or other notes..."
            rows={4}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={savePrescription}
          size="lg"
          disabled={!selectedPatientId || prescriptionItems.length === 0}
          className="flex items-center gap-2"
        >
          <Save className="h-5 w-5" />
          Save Prescription
        </Button>
      </div>

      <AddPatientModal
        open={showAddPatientModal}
        onOpenChange={setShowAddPatientModal}
        onPatientAdded={handlePatientAdded}
      />
    </div>
  )
}
