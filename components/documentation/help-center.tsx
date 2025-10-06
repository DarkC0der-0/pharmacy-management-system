"use client"

import React, { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

interface HelpTopic {
  id: string
  title: string
  content: React.ReactNode
  category: string
  tags: string[]
}

interface HelpCenterProps {
  className?: string
}

// Sample help topics - in a real app, these would come from a database or CMS
const helpTopics: HelpTopic[] = [
  {
    id: "login",
    title: "How to log in to the system",
    content: (
      <div>
        <p>To log in to the Pharmacy Management System:</p>
        <ol>
          <li>Navigate to the login page by clicking "Sign In" in the top right corner</li>
          <li>Enter your username and password</li>
          <li>Select your role (Admin, Pharmacist, or Cashier)</li>
          <li>Click the "Sign In" button</li>
        </ol>
        <p>If you forgot your password, contact your system administrator.</p>
      </div>
    ),
    category: "Getting Started",
    tags: ["login", "authentication", "credentials", "sign in"]
  },
  {
    id: "inventory",
    title: "Managing inventory",
    content: (
      <div>
        <p>The inventory management system allows you to:</p>
        <ul>
          <li>View current stock levels</li>
          <li>Add new products</li>
          <li>Update existing product information</li>
          <li>Set low stock alerts</li>
          <li>Track batch numbers and expiration dates</li>
        </ul>
        <p>To access inventory management, navigate to the Inventory section from the main dashboard.</p>
      </div>
    ),
    category: "Inventory",
    tags: ["inventory", "stock", "products", "medicines"]
  },
  {
    id: "prescriptions",
    title: "Processing prescriptions",
    content: (
      <div>
        <p>To process a new prescription:</p>
        <ol>
          <li>Navigate to the Prescriptions section</li>
          <li>Click "New Prescription"</li>
          <li>Enter patient information or search for an existing patient</li>
          <li>Enter prescription details including medication, dosage, and instructions</li>
          <li>Verify the prescription information</li>
          <li>Click "Save" to record the prescription</li>
          <li>Click "Fill" to prepare the medication</li>
        </ol>
      </div>
    ),
    category: "Prescriptions",
    tags: ["prescriptions", "medication", "patients", "dosage"]
  },
  {
    id: "pos",
    title: "Using the Point of Sale system",
    content: (
      <div>
        <p>The Point of Sale (POS) system allows you to:</p>
        <ul>
          <li>Process sales transactions</li>
          <li>Apply discounts</li>
          <li>Process different payment methods</li>
          <li>Print receipts</li>
          <li>Look up product information</li>
        </ul>
        <p>To access the POS system, navigate to the POS section from the main dashboard.</p>
      </div>
    ),
    category: "POS",
    tags: ["pos", "sales", "transactions", "payments", "receipts"]
  },
  {
    id: "reports",
    title: "Generating reports",
    content: (
      <div>
        <p>To generate reports:</p>
        <ol>
          <li>Navigate to the Reports section</li>
          <li>Select the type of report you want to generate</li>
          <li>Set the date range and any other filters</li>
          <li>Click "Generate Report"</li>
          <li>View the report on screen or export it to CSV, PDF, or Excel</li>
        </ol>
        <p>Common reports include sales summaries, inventory status, and prescription history.</p>
      </div>
    ),
    category: "Reports",
    tags: ["reports", "analytics", "data", "export"]
  },
]

export function HelpCenter({ className }: HelpCenterProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  
  // Filter topics based on search query and active tab
  const filteredTopics = helpTopics.filter(topic => {
    const matchesSearch = searchQuery === "" || 
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCategory = activeTab === "all" || topic.category.toLowerCase() === activeTab.toLowerCase()
    
    return matchesSearch && matchesCategory
  })
  
  // Get unique categories for tabs
  const categories = ["all", ...Array.from(new Set(helpTopics.map(topic => topic.category)))]
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Help Center</CardTitle>
        <CardDescription>
          Find answers to common questions and learn how to use the Pharmacy Management System
        </CardDescription>
        
        <div className="flex w-full max-w-sm items-center space-x-2 mt-4">
          <Input
            type="search"
            placeholder="Search for help..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="icon">
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            {categories.map(category => (
              <TabsTrigger key={category} value={category.toLowerCase()}>
                {category === "all" ? "All Topics" : category}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <TabsContent value={activeTab} className="mt-0">
            {filteredTopics.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {filteredTopics.map(topic => (
                  <AccordionItem key={topic.id} value={topic.id}>
                    <AccordionTrigger>{topic.title}</AccordionTrigger>
                    <AccordionContent>{topic.content}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No help topics found matching your search.</p>
                <Button variant="outline" onClick={() => setSearchQuery("")} className="mt-4">
                  Clear Search
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
        
        <div className="mt-8 border-t pt-4">
          <h3 className="font-medium mb-2">Can't find what you're looking for?</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Contact the system administrator or submit a support request.
          </p>
          <Button variant="outline">Contact Support</Button>
        </div>
      </CardContent>
    </Card>
  )
}
