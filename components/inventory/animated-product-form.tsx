"use client";

import React, { useState } from "react";
import { AnimatedInput } from "@/components/ui/animated-input";
import AnimatedButton from "@/components/ui/animated-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedSelect } from "@/components/ui/animated-select";
import { motion, Variants } from "framer-motion";
import { Label } from "@/components/ui/label";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import { AnimatedTextarea } from "@/components/ui/animated-textarea";

export interface ProductFormData {
  name: string;
  sku: string;
  description: string;
  category: string;
  price: string;
  costPrice: string;
  quantity: string;
  expiryDate: string;
  requiresPrescription: boolean;
  manufacturer: string;
}

interface AnimatedProductFormProps {
  onSubmit: (data: ProductFormData) => void;
  initialData?: Partial<ProductFormData>;
  className?: string;
}

export function AnimatedProductForm({ onSubmit, initialData = {}, className }: AnimatedProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>({
    name: initialData.name || "",
    sku: initialData.sku || "",
    description: initialData.description || "",
    category: initialData.category || "",
    price: initialData.price || "",
    costPrice: initialData.costPrice || "",
    quantity: initialData.quantity || "",
    expiryDate: initialData.expiryDate || "",
    requiresPrescription: initialData.requiresPrescription || false,
    manufacturer: initialData.manufacturer || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name as keyof ProductFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (name: keyof ProductFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSwitchChange = (name: keyof ProductFormData, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};
    
    if (!formData.name) {
      newErrors.name = "Product name is required";
    }
    
    if (!formData.sku) {
      newErrors.sku = "SKU is required";
    }
    
    if (!formData.price) {
      newErrors.price = "Price is required";
    } else if (isNaN(parseFloat(formData.price))) {
      newErrors.price = "Price must be a number";
    }
    
    if (!formData.quantity) {
      newErrors.quantity = "Quantity is required";
    } else if (isNaN(parseInt(formData.quantity, 10))) {
      newErrors.quantity = "Quantity must be a number";
    }
    
    if (!formData.category) {
      newErrors.category = "Category is required";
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
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      onSubmit(formData);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants: Variants = {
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
        <CardTitle>Product Information</CardTitle>
        <CardDescription>Enter the product details below</CardDescription>
      </CardHeader>
      <CardContent>
        <motion.form
          onSubmit={handleSubmit}
          variants={formVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <motion.div variants={itemVariants}>
            <AnimatedInput
              label="Product Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              animationVariant="highlight"
              error={errors.name}
            />
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="SKU"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                animationVariant="float"
                error={errors.sku}
              />
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Manufacturer"
                name="manufacturer"
                value={formData.manufacturer}
                onChange={handleChange}
                animationVariant="float"
              />
            </motion.div>
          </div>

          <motion.div variants={itemVariants}>
            <AnimatedTextarea
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              animationVariant="highlight"
              rows={3}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <AnimatedSelect
              label="Category"
              name="category"
              value={formData.category}
              onValueChange={(value) => handleSelectChange("category", value)}
              animationVariant="highlight"
              error={errors.category}
              required
              options={[
                { value: "otc", label: "Over-the-counter" },
                { value: "prescription", label: "Prescription" },
                { value: "generic", label: "Generic" },
                { value: "branded", label: "Branded" },
                { value: "supplements", label: "Supplements" },
                { value: "equipment", label: "Medical Equipment" },
                { value: "skincare", label: "Skincare" }
              ]}
            />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Price ($)"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                animationVariant="expand"
                error={errors.price}
              />
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Cost Price ($)"
                name="costPrice"
                type="number"
                step="0.01"
                value={formData.costPrice}
                onChange={handleChange}
                animationVariant="expand"
              />
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Quantity in Stock"
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={handleChange}
                animationVariant="highlight"
                error={errors.quantity}
              />
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Expiry Date"
                name="expiryDate"
                type="date"
                value={formData.expiryDate}
                onChange={handleChange}
                animationVariant="float"
              />
            </motion.div>
          </div>
          
          <motion.div variants={itemVariants}>
            <AnimatedSwitch
              id="requiresPrescription"
              label="Requires Prescription"
              description="Toggle if this product requires a prescription"
              checked={formData.requiresPrescription}
              onCheckedChange={(checked) => handleSwitchChange("requiresPrescription", checked)}
              animationVariant="bounce"
            />
          </motion.div>
        </motion.form>
      </CardContent>
      <CardFooter>
        <AnimatedButton
          onClick={handleSubmit}
          disabled={isSubmitting}
          animationVariant="pulse"
          className="w-full"
        >
          {isSubmitting ? "Saving..." : "Save Product"}
        </AnimatedButton>
      </CardFooter>
    </Card>
  );
}
