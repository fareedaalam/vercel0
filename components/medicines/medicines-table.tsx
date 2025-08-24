"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Plus, Edit, AlertTriangle, Calendar } from "lucide-react"
import { medicines } from "@/data/medicines"
import { AddMedicineModal } from "./add-medicine-modal"
import { EditMedicineModal } from "./edit-medicine-modal"

export function MedicinesTable() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [selectedMedicine, setSelectedMedicine] = useState<(typeof medicines)[0] | null>(null)

  // Get unique categories
  const categories = Array.from(new Set(medicines.map((med) => med.category)))

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch =
      medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medicine.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medicine.supplier.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || medicine.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  const isLowStock = (medicine: (typeof medicines)[0]) => medicine.quantity <= medicine.reorder_level

  const isNearExpiry = (medicine: (typeof medicines)[0]) => {
    const expiryDate = new Date(medicine.expiry_date)
    const today = new Date()
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0 // Within 3 months
  }

  const isExpired = (medicine: (typeof medicines)[0]) => {
    const expiryDate = new Date(medicine.expiry_date)
    const today = new Date()
    return expiryDate < today
  }

  return (
    <div className="space-y-4">
      {/* Header and Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Medicine Inventory</h2>
          <p className="text-muted-foreground">Manage your medicine stock and inventory levels</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Medicine
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Management</CardTitle>
          <CardDescription>Search and filter medicines by category and stock status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-2 flex-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search medicines by name, category, or supplier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMedicines.map((medicine) => (
                  <TableRow key={medicine.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{medicine.name}</div>
                        <div className="text-sm text-muted-foreground">Batch: {medicine.batch_number}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{medicine.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{medicine.quantity} units</div>
                        <div className="text-sm text-muted-foreground">Reorder at: {medicine.reorder_level}</div>
                      </div>
                    </TableCell>
                    <TableCell>${medicine.price_per_unit.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {(isNearExpiry(medicine) || isExpired(medicine)) && (
                          <Calendar className="h-3 w-3 text-yellow-600" />
                        )}
                        {new Date(medicine.expiry_date).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {isExpired(medicine) && (
                          <Badge variant="destructive" className="text-xs">
                            Expired
                          </Badge>
                        )}
                        {!isExpired(medicine) && isNearExpiry(medicine) && (
                          <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">
                            Near Expiry
                          </Badge>
                        )}
                        {isLowStock(medicine) && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Low Stock
                          </Badge>
                        )}
                        {!isLowStock(medicine) && !isNearExpiry(medicine) && !isExpired(medicine) && (
                          <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                            In Stock
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedMedicine(medicine)}
                        className="flex items-center gap-1"
                      >
                        <Edit className="h-4 w-4" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredMedicines.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No medicines found matching your search criteria.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{medicines.length}</div>
            <p className="text-xs text-muted-foreground">Total Medicines</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{medicines.filter((med) => isLowStock(med)).length}</div>
            <p className="text-xs text-muted-foreground">Low Stock Items</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-yellow-600">
              {medicines.filter((med) => isNearExpiry(med)).length}
            </div>
            <p className="text-xs text-muted-foreground">Near Expiry</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{medicines.filter((med) => isExpired(med)).length}</div>
            <p className="text-xs text-muted-foreground">Expired Items</p>
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <AddMedicineModal open={isAddModalOpen} onOpenChange={setIsAddModalOpen} />
      <EditMedicineModal
        medicine={selectedMedicine}
        open={!!selectedMedicine}
        onOpenChange={(open) => !open && setSelectedMedicine(null)}
      />
    </div>
  )
}
