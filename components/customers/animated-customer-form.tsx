"use client";

import React, { useState } from "react";
import { AnimatedInput } from "@/components/ui/animated-input";
import AnimatedButton from "@/components/ui/animated-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Label } from "@/components/ui/label";

interface CustomerFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  insuranceProvider: string;
}

interface AnimatedCustomerFormProps {
  onSubmit: (data: CustomerFormData) => void;
  initialData?: Partial<CustomerFormData>;
  className?: string;
}

export function AnimatedCustomerForm({ onSubmit, initialData = {}, className }: AnimatedCustomerFormProps) {
  const [formData, setFormData] = useState<CustomerFormData>({
    firstName: initialData.firstName || "",
    lastName: initialData.lastName || "",
    email: initialData.email || "",
    phone: initialData.phone || "",
    address: initialData.address || "",
    insuranceProvider: initialData.insuranceProvider || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name as keyof CustomerFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (value: string) => {
    console.log('Insurance provider selected:', value);
    setFormData((prev) => {
      const updated = { ...prev, insuranceProvider: value };
      console.log('Updated form data:', updated);
      return updated;
    });
    
    // Clear error when field is edited
    if (errors.insuranceProvider) {
      setErrors((prev) => ({ ...prev, insuranceProvider: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CustomerFormData, string>> = {};
    
    if (!formData.firstName) {
      newErrors.firstName = "First name is required";
    }
    
    if (!formData.lastName) {
      newErrors.lastName = "Last name is required";
    }
    
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    
    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      console.log('Form data being submitted:', formData);
      console.log('Insurance provider value:', formData.insuranceProvider);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      onSubmit(formData);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Customer Information</CardTitle>
        <CardDescription>Enter the customer's details below</CardDescription>
      </CardHeader>
      <CardContent>
        <motion.form
          onSubmit={handleSubmit}
          variants={formVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                animationVariant="float"
                error={errors.firstName}
                autoComplete="given-name"
              />
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                animationVariant="float"
                error={errors.lastName}
                autoComplete="family-name"
              />
            </motion.div>
          </div>

          <motion.div variants={itemVariants}>
            <AnimatedInput
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              animationVariant="highlight"
              error={errors.email}
              autoComplete="email"
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <AnimatedInput
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              animationVariant="float"
              error={errors.phone}
              autoComplete="tel"
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <AnimatedInput
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              animationVariant="expand"
              autoComplete="street-address"
            />
          </motion.div>

          <motion.div variants={itemVariants} className="space-y-1">
            <Label htmlFor="insurance-provider">Insurance Provider</Label>
            <Select
              value={formData.insuranceProvider}
              onValueChange={handleSelectChange}
            >
              <SelectTrigger id="insurance-provider" className="w-full">
                <SelectValue placeholder="Select insurance provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aetna">Aetna</SelectItem>
                <SelectItem value="bluecross">Blue Cross Blue Shield</SelectItem>
                <SelectItem value="cigna">Cigna</SelectItem>
                <SelectItem value="humana">Humana</SelectItem>
                <SelectItem value="medicare">Medicare</SelectItem>
                <SelectItem value="medicaid">Medicaid</SelectItem>
                <SelectItem value="unitedhealth">UnitedHealthcare</SelectItem>
                <SelectItem value="none">None / Self-Pay</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>
        </motion.form>
      </CardContent>
      <CardFooter>
        <AnimatedButton 
          type="submit"
          onClick={handleSubmit}
          disabled={isSubmitting}
          animationVariant="pulse"
          className="w-full"
        >
          {isSubmitting ? "Saving..." : "Save Customer"}
        </AnimatedButton>
      </CardFooter>
    </Card>
  );
}
