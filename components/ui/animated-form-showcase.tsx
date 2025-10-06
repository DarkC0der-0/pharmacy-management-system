"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedInput } from "@/components/ui/animated-input";
import { AnimatedSelect } from "@/components/ui/animated-select";
import { AnimatedTextarea } from "@/components/ui/animated-textarea";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import AnimatedButton from "@/components/ui/animated-button";
import { useToast } from "@/hooks/use-toast";

export function AnimatedFormShowcase() {
  const { toast } = useToast();
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    category: "",
    subscribe: false,
    priority: "",
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormState((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormState((prev) => ({ ...prev, [name]: checked }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formState.name) {
      newErrors.name = "Name is required";
    }
    
    if (!formState.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formState.email)) {
      newErrors.email = "Email is invalid";
    }
    
    if (!formState.category) {
      newErrors.category = "Category is required";
    }
    
    if (!formState.message) {
      newErrors.message = "Message is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: "Success!",
        description: "Form submitted successfully",
      });
      
      // Reset form
      setFormState({
        name: "",
        email: "",
        phone: "",
        message: "",
        category: "",
        subscribe: false,
        priority: "",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit form",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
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
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Animated Form Components</CardTitle>
        <CardDescription>
          Showcase of all animated form components with different animation variants
        </CardDescription>
      </CardHeader>
      <CardContent>
        <motion.form
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <motion.div variants={itemVariants}>
            <AnimatedInput
              label="Name"
              name="name"
              value={formState.name}
              onChange={handleChange}
              animationVariant="highlight"
              error={errors.name}
              required
              placeholder="Enter your name"
            />
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Email"
                name="email"
                type="email"
                value={formState.email}
                onChange={handleChange}
                animationVariant="float"
                error={errors.email}
                required
                placeholder="your@email.com"
              />
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <AnimatedInput
                label="Phone"
                name="phone"
                type="tel"
                value={formState.phone}
                onChange={handleChange}
                animationVariant="expand"
                placeholder="(123) 456-7890"
              />
            </motion.div>
          </div>
          
          <motion.div variants={itemVariants}>
            <AnimatedSelect
              label="Category"
              name="category"
              value={formState.category}
              onValueChange={(value) => handleSelectChange("category", value)}
              animationVariant="highlight"
              error={errors.category}
              required
              options={[
                { value: "general", label: "General Inquiry" },
                { value: "support", label: "Technical Support" },
                { value: "billing", label: "Billing Question" },
                { value: "feedback", label: "Feedback" }
              ]}
            />
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <AnimatedTextarea
              label="Message"
              name="message"
              value={formState.message}
              onChange={handleChange}
              animationVariant="highlight"
              rows={4}
              error={errors.message}
              required
              placeholder="Enter your message here..."
            />
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <AnimatedSelect
              label="Priority"
              name="priority"
              value={formState.priority}
              onValueChange={(value) => handleSelectChange("priority", value)}
              animationVariant="float"
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" }
              ]}
              placeholder="Select priority (optional)"
            />
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <AnimatedSwitch
              id="subscribe"
              label="Subscribe to newsletter"
              description="Receive updates and promotional offers"
              checked={formState.subscribe}
              onCheckedChange={(checked) => handleSwitchChange("subscribe", checked)}
              animationVariant="bounce"
            />
          </motion.div>
        </motion.form>
      </CardContent>
      <CardFooter className="flex justify-end space-x-2">
        <AnimatedButton
          variant="outline"
          onClick={() => {
            setFormState({
              name: "",
              email: "",
              phone: "",
              message: "",
              category: "",
              subscribe: false,
              priority: "",
            });
            setErrors({});
          }}
          disabled={isSubmitting}
          animationVariant="scale"
        >
          Reset
        </AnimatedButton>
        <AnimatedButton
          onClick={handleSubmit}
          disabled={isSubmitting}
          animationVariant="pulse"
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </AnimatedButton>
      </CardFooter>
    </Card>
  );
}
