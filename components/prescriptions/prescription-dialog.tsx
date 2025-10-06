"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, X, Loader2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface Medication {
  name: string
  dosage: string
  quantity: number
  instructions: string
}

interface Prescription {
  id: string
  prescriptionNumber: string
  customerName: string
  doctorName: string
  medications: Medication[]
  status: "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED"
  createdAt: string
  readyAt?: string
  dispensedAt?: string
  notes?: string
  insuranceProvider?: string
  insuranceNumber?: string
  priority?: "normal" | "urgent" | "stat"
}

interface PrescriptionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  prescription: Prescription | null
  onSave: () => void
}

// Define interfaces for dropdown data
interface Customer {
  id: string
  name: string
  email?: string
}

interface Doctor {
  id: string
  name: string
}

interface Product {
  id: string
  name: string
  dosageForm: string
  strength?: string
}

export function PrescriptionDialog({ open, onOpenChange, prescription, onSave }: PrescriptionDialogProps) {
  const [formData, setFormData] = useState({
    prescriptionNumber: "",
    customerId: "",
    customerName: "",
    doctorName: "",
    medications: [] as Medication[],
    status: "PENDING" as "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED",
    notes: "",
    priority: "normal" as "normal" | "urgent" | "stat",
  })
  
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // State for dropdown data
  const [customers, setCustomers] = useState<Customer[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loadingCustomers, setLoadingCustomers] = useState(false)
  const [loadingDoctors, setLoadingDoctors] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(false)

  // Fetch customers, doctors, and products when the dialog opens
  useEffect(() => {
    if (open) {
      fetchCustomers();
      fetchDoctors();
      fetchProducts();
    }
  }, [open]);

  // Initialize form data when prescription changes
  useEffect(() => {
    if (prescription) {
      setFormData({
        prescriptionNumber: prescription.prescriptionNumber,
        customerId: "", // This will be set when we match the customer name
        customerName: prescription.customerName,
        doctorName: prescription.doctorName,
        medications: prescription.medications,
        status: prescription.status,
        notes: prescription.notes || "",
        priority: prescription.priority || "normal",
      });
    } else {
      setFormData({
        prescriptionNumber: `RX${Date.now()}`,
        customerId: "",
        customerName: "",
        doctorName: "",
        medications: [{ name: "", dosage: "", quantity: 1, instructions: "" }],
        status: "PENDING",
        notes: "",
        priority: "normal",
      });
    }
  }, [prescription]);
  
  // Fetch customers from the API
  const fetchCustomers = async () => {
    try {
      setLoadingCustomers(true);
      const response = await fetch('/api/customers');
      if (response.ok) {
        const data = await response.json();
        setCustomers(data.map((customer: any) => ({
          id: customer.id,
          name: customer.name,
          email: customer.email
        })));
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast({
        title: "Error",
        description: "Failed to load customers. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingCustomers(false);
    }
  };

  // Fetch doctors from the API
  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const response = await fetch('/api/doctors');
      if (response.ok) {
        const data = await response.json();
        setDoctors(data);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast({
        title: "Error",
        description: "Failed to load doctors. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingDoctors(false);
    }
  };

  // Fetch products from the API
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const response = await fetch('/api/products?requiresPrescription=true');
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products.map((product: any) => ({
          id: product.id,
          name: product.name,
          dosageForm: product.dosageForm,
          strength: product.strength
        })));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Error",
        description: "Failed to load medications. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      // Find the selected customer's ID
      const selectedCustomer = customers.find(c => c.name === formData.customerName)
      
      // Prepare the data for submission
      const dataToSubmit = {
        ...formData,
        customerId: selectedCustomer?.id || "",
      }

      const url = prescription ? `/api/prescriptions/${prescription.id}` : "/api/prescriptions"
      const method = prescription ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSubmit),
      })

      if (response.ok) {
        toast({
          title: prescription ? "Prescription Updated" : "Prescription Created",
          description: `Prescription ${formData.prescriptionNumber} has been ${prescription ? "updated" : "created"} successfully.`,
        })
        onSave()
        onOpenChange(false)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to save prescription")
      }
    } catch (error) {
      console.error("Error saving prescription:", error)
      toast({
        title: "Error",
        description: `Failed to ${prescription ? "update" : "create"} prescription. ${error instanceof Error ? error.message : "Please try again."}`,
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  const addMedication = () => {
    setFormData((prev) => ({
      ...prev,
      medications: [...prev.medications, { name: "", dosage: "", quantity: 1, instructions: "" }],
    }))
  }

  const removeMedication = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index),
    }))
  }

  const updateMedication = (index: number, field: keyof Medication, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      medications: prev.medications.map((med, i) => (i === index ? { ...med, [field]: value } : med)),
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{prescription ? "Edit Prescription" : "New Prescription"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="prescriptionNumber">Prescription Number</Label>
              <Input
                id="prescriptionNumber"
                value={formData.prescriptionNumber}
                onChange={(e) => setFormData((prev) => ({ ...prev, prescriptionNumber: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="customerName">Customer</Label>
              <Select
                value={formData.customerName}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, customerName: value }))}
              >
                <SelectTrigger className="w-full">
                  {loadingCustomers ? (
                    <div className="flex items-center">
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      <span>Loading...</span>
                    </div>
                  ) : (
                    <SelectValue placeholder="Select customer" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.name}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="doctorName">Doctor</Label>
              <Select
                value={formData.doctorName}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, doctorName: value }))}
              >
                <SelectTrigger className="w-full">
                  {loadingDoctors ? (
                    <div className="flex items-center">
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      <span>Loading...</span>
                    </div>
                  ) : (
                    <SelectValue placeholder="Select doctor" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.name}>
                      {doctor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED") => 
                  setFormData((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="REVIEWED">Reviewed</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="FULFILLED">Fulfilled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: "normal" | "urgent" | "stat") => 
                  setFormData((prev) => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="stat">STAT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes or instructions"
              rows={2}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <Label>Medications</Label>
              <Button type="button" onClick={addMedication} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Medication
              </Button>
            </div>

            <div className="space-y-4">
              {formData.medications.map((medication, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Medication {index + 1}</h4>
                    {formData.medications.length > 1 && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeMedication(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Medication</Label>
                      <Select
                        value={medication.name}
                        onValueChange={(value) => updateMedication(index, "name", value)}
                      >
                        <SelectTrigger className="w-full">
                          {loadingProducts ? (
                            <div className="flex items-center">
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              <span>Loading...</span>
                            </div>
                          ) : (
                            <SelectValue placeholder="Select medication" />
                          )}
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.name}>
                              {product.name} {product.strength ? `(${product.strength})` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Dosage</Label>
                      <Input
                        value={medication.dosage}
                        onChange={(e) => updateMedication(index, "dosage", e.target.value)}
                        placeholder="e.g., 500mg"
                        required
                      />
                    </div>
                    <div>
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={medication.quantity}
                        onChange={(e) => updateMedication(index, "quantity", Number.parseInt(e.target.value))}
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Instructions</Label>
                    <Textarea
                      value={medication.instructions}
                      onChange={(e) => updateMedication(index, "instructions", e.target.value)}
                      placeholder="e.g., Take twice daily with food"
                      rows={2}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {prescription ? "Updating..." : "Creating..."}
                </>
              ) : (
                prescription ? "Update Prescription" : "Create Prescription"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
