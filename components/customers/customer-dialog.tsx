"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AnimatedCustomerForm } from "@/components/customers/animated-customer-form"

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  allergies: string[]
  loyaltyPoints: number
  totalPurchases: number
  lastVisit: string
  insuranceProvider?: string
}

interface CustomerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer: Customer | null
  onSave: () => void
}

export function CustomerDialog({ open, onOpenChange, customer, onSave }: CustomerDialogProps) {
  const [loading, setLoading] = useState(false)
  
  // Extract insurance provider from customer data if available
  const extractInsuranceProvider = () => {
    if (!customer || !customer.insuranceProvider) return '';
    return customer.insuranceProvider;
  }
  
  // Reset form when dialog opens/closes or customer changes
  useEffect(() => {
    console.log('Dialog opened with customer:', customer);
  }, [open, customer]);


  const handleSubmit = async (data: any) => {
    setLoading(true)
    console.log('Form data received:', data) // Log the form data

    try {
      const url = customer ? `/api/customers/${customer.id}` : "/api/customers"
      const method = customer ? "PUT" : "POST"

      // Format the data to match the API expectations
      const formattedData = {
        name: `${data.firstName} ${data.lastName}`,
        email: data.email,
        phone: data.phone,
        address: data.address,
        // Include insurance provider - ensure it's properly formatted as JSON string
        insuranceInfo: data.insuranceProvider ? JSON.stringify({ provider: data.insuranceProvider }) : undefined,
        // For new customers, set default values
        dateOfBirth: data.dateOfBirth || new Date().toISOString(),
        allergies: data.allergies || [],
        // Keep other fields if editing an existing customer
        ...(customer && {
          loyaltyPoints: customer.loyaltyPoints || 0,
          totalPurchases: customer.totalPurchases || 0,
          lastVisit: customer.lastVisit || new Date().toISOString()
        })
      }
      
      console.log('Formatted data to send:', formattedData) // Log the formatted data

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formattedData),
      })

      const responseData = await response.json();
      console.log('API response:', responseData);
      
      if (response.ok) {
        onSave()
        onOpenChange(false)
      } else {
        console.error('API error:', responseData);
        alert('Error saving customer: ' + (responseData.error || 'Unknown error'));
      }
    } catch (error) {
      console.error("Error saving customer:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{customer ? "Edit Customer" : "Add New Customer"}</DialogTitle>
        </DialogHeader>

        <AnimatedCustomerForm 
          onSubmit={handleSubmit}
          initialData={customer ? {
            firstName: customer.name.split(' ')[0] || '',
            lastName: customer.name.split(' ').slice(1).join(' ') || '',
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            insuranceProvider: customer.insuranceProvider || ''
          } : {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            address: '',
            insuranceProvider: ''
          }}
          className="pt-4"
        />
      </DialogContent>
    </Dialog>
  )
}
