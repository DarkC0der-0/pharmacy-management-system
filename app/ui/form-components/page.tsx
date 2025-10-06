"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedInput } from "@/components/ui/animated-input";
import { AnimatedSelect } from "@/components/ui/animated-select";
import { AnimatedTextarea } from "@/components/ui/animated-textarea";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import AnimatedButton from "@/components/ui/animated-button";

export default function FormComponentsPage() {
  return (
    <div className="container mx-auto py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">Animated Form Components</h1>
        <p className="text-muted-foreground">
          Documentation and examples for using the animated form components
        </p>
      </motion.div>
      
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-5 mb-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="input">AnimatedInput</TabsTrigger>
          <TabsTrigger value="select">AnimatedSelect</TabsTrigger>
          <TabsTrigger value="textarea">AnimatedTextarea</TabsTrigger>
          <TabsTrigger value="switch">AnimatedSwitch</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Animated Form Components</CardTitle>
              <CardDescription>
                A collection of reusable form components with built-in animations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                These components are built using Framer Motion and provide smooth, 
                consistent animations for form elements. Each component supports 
                different animation variants that can be customized.
              </p>
              
              <h3 className="text-lg font-medium mt-4">Features</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Consistent animation patterns across all form elements</li>
                <li>Multiple animation variants to choose from</li>
                <li>Built-in error handling with animated error messages</li>
                <li>Focus and hover states with animations</li>
                <li>Fully accessible and keyboard navigable</li>
                <li>TypeScript support with proper typing</li>
              </ul>
              
              <h3 className="text-lg font-medium mt-4">Available Components</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>AnimatedInput</strong> - Text input with animated label</li>
                <li><strong>AnimatedSelect</strong> - Dropdown select with animated label</li>
                <li><strong>AnimatedTextarea</strong> - Multi-line text input with animated label</li>
                <li><strong>AnimatedSwitch</strong> - Toggle switch with animated feedback</li>
                <li><strong>AnimatedButton</strong> - Button with hover and click animations</li>
              </ul>
              
              <h3 className="text-lg font-medium mt-4">Common Animation Variants</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>highlight</strong> - Subtle highlight effect on focus</li>
                <li><strong>float</strong> - Label floats up when focused</li>
                <li><strong>expand</strong> - Element expands slightly when focused</li>
                <li><strong>bounce</strong> - Playful bounce effect on interaction</li>
                <li><strong>pulse</strong> - Pulsing effect for emphasis</li>
              </ul>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>
                How to use the animated form components in your project
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                All components follow a similar pattern for implementation. Import the component
                and provide the necessary props including the animation variant.
              </p>
              
              <pre className="bg-muted p-4 rounded-md overflow-x-auto">
                {`import { AnimatedInput } from "@/components/ui/animated-input";

// In your component
<AnimatedInput
  label="Username"
  name="username"
  value={formState.username}
  onChange={handleChange}
  animationVariant="float"
  error={errors.username}
/>`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="input" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>AnimatedInput</CardTitle>
              <CardDescription>
                Text input component with animated label and error handling
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-medium mb-4">Float Animation</h3>
                  <AnimatedInput
                    label="Username"
                    name="username"
                    placeholder="Enter your username"
                    animationVariant="float"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Highlight Animation</h3>
                  <AnimatedInput
                    label="Email"
                    name="email"
                    placeholder="Enter your email"
                    animationVariant="highlight"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Expand Animation</h3>
                  <AnimatedInput
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    animationVariant="expand"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">With Error</h3>
                  <AnimatedInput
                    label="Phone"
                    name="phone"
                    placeholder="Enter your phone"
                    animationVariant="float"
                    error="Please enter a valid phone number"
                  />
                </div>
              </div>
              
              <h3 className="text-lg font-medium mt-6">Props</h3>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto">
                {`interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  animationVariant?: "float" | "highlight" | "expand" | "none";
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
}`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="select" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>AnimatedSelect</CardTitle>
              <CardDescription>
                Dropdown select component with animated label and options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-medium mb-4">Float Animation</h3>
                  <AnimatedSelect
                    label="Country"
                    name="country"
                    animationVariant="float"
                    options={[
                      { value: "us", label: "United States" },
                      { value: "ca", label: "Canada" },
                      { value: "uk", label: "United Kingdom" },
                    ]}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Highlight Animation</h3>
                  <AnimatedSelect
                    label="Category"
                    name="category"
                    animationVariant="highlight"
                    options={[
                      { value: "tech", label: "Technology" },
                      { value: "health", label: "Health" },
                      { value: "finance", label: "Finance" },
                    ]}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">With Error</h3>
                  <AnimatedSelect
                    label="Priority"
                    name="priority"
                    animationVariant="float"
                    error="Please select a priority"
                    options={[
                      { value: "low", label: "Low" },
                      { value: "medium", label: "Medium" },
                      { value: "high", label: "High" },
                    ]}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">With Groups</h3>
                  <AnimatedSelect
                    label="Product Type"
                    name="productType"
                    animationVariant="highlight"
                    options={[
                      { 
                        label: "Medications",
                        options: [
                          { value: "otc", label: "Over-the-counter" },
                          { value: "prescription", label: "Prescription" },
                        ]
                      },
                      {
                        label: "Supplies",
                        options: [
                          { value: "equipment", label: "Medical Equipment" },
                          { value: "supplements", label: "Supplements" },
                        ]
                      }
                    ]}
                  />
                </div>
              </div>
              
              <h3 className="text-lg font-medium mt-6">Props</h3>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto">
                {`interface AnimatedSelectProps {
  label: string;
  name: string;
  value?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[] | SelectOptionGroup[];
  error?: string;
  animationVariant?: "float" | "highlight" | "expand" | "none";
  required?: boolean;
  placeholder?: string;
  className?: string;
  labelClassName?: string;
  disabled?: boolean;
}`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="textarea" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>AnimatedTextarea</CardTitle>
              <CardDescription>
                Multi-line text input with animated label and focus states
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-medium mb-4">Float Animation</h3>
                  <AnimatedTextarea
                    label="Bio"
                    name="bio"
                    placeholder="Tell us about yourself"
                    animationVariant="float"
                    rows={3}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Highlight Animation</h3>
                  <AnimatedTextarea
                    label="Message"
                    name="message"
                    placeholder="Enter your message"
                    animationVariant="highlight"
                    rows={3}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">With Error</h3>
                  <AnimatedTextarea
                    label="Comments"
                    name="comments"
                    placeholder="Enter your comments"
                    animationVariant="float"
                    error="Comments must be at least 10 characters"
                    rows={3}
                  />
                </div>
              </div>
              
              <h3 className="text-lg font-medium mt-6">Props</h3>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto">
                {`interface AnimatedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  animationVariant?: "float" | "highlight" | "expand" | "none";
  className?: string;
  labelClassName?: string;
  textareaClassName?: string;
}`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="switch" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>AnimatedSwitch</CardTitle>
              <CardDescription>
                Toggle switch component with animated feedback
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-medium mb-4">Bounce Animation</h3>
                  <AnimatedSwitch
                    id="notifications"
                    label="Enable Notifications"
                    description="Receive updates about your account"
                    checked={true}
                    onCheckedChange={() => {}}
                    animationVariant="bounce"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Pulse Animation</h3>
                  <AnimatedSwitch
                    id="marketing"
                    label="Marketing Emails"
                    description="Receive marketing emails and offers"
                    checked={false}
                    onCheckedChange={() => {}}
                    animationVariant="pulse"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Without Description</h3>
                  <AnimatedSwitch
                    id="darkMode"
                    label="Dark Mode"
                    checked={true}
                    onCheckedChange={() => {}}
                    animationVariant="bounce"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Disabled State</h3>
                  <AnimatedSwitch
                    id="premium"
                    label="Premium Features"
                    description="Available with premium subscription"
                    checked={false}
                    onCheckedChange={() => {}}
                    disabled={true}
                    animationVariant="bounce"
                  />
                </div>
              </div>
              
              <h3 className="text-lg font-medium mt-6">Props</h3>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto">
                {`interface AnimatedSwitchProps extends Omit<ComponentPropsWithoutRef<typeof Switch>, "ref"> {
  label: string;
  description?: string;
  animationVariant?: "bounce" | "pulse" | "slide" | "none";
  className?: string;
  labelClassName?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
