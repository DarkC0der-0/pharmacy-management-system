import React from "react"
import { HelpCenter } from "@/components/documentation/help-center"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Help & Documentation | Pharmacy Management System",
  description: "Find answers to common questions and learn how to use the Pharmacy Management System",
}

export default function HelpPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Help & Documentation</h1>
        <p className="text-muted-foreground mt-2">
          Find answers to common questions and learn how to use the system effectively
        </p>
      </div>
      
      <div className="grid gap-8">
        <HelpCenter />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-2">Video Tutorials</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Watch step-by-step video guides on how to use the system
            </p>
            <a href="#" className="text-primary hover:underline text-sm">
              View tutorials →
            </a>
          </div>
          
          <div className="border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-2">User Manual</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Download the comprehensive user manual in PDF format
            </p>
            <a href="#" className="text-primary hover:underline text-sm">
              Download manual →
            </a>
          </div>
          
          <div className="border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-2">Contact Support</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get in touch with our support team for personalized assistance
            </p>
            <a href="#" className="text-primary hover:underline text-sm">
              Contact support →
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
