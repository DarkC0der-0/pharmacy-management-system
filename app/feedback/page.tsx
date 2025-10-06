import React from "react"
import { FeedbackForm } from "@/components/feedback/feedback-form"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Feedback | Pharmacy Management System",
  description: "Share your thoughts and suggestions to help us improve the Pharmacy Management System",
}

export default function FeedbackPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Feedback</h1>
        <p className="text-muted-foreground mt-2">
          Share your thoughts and suggestions to help us improve the system
        </p>
      </div>
      
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <FeedbackForm />
        </div>
        
        <div className="space-y-6">
          <div className="border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-2">Why Your Feedback Matters</h3>
            <p className="text-sm text-muted-foreground">
              Your feedback helps us identify issues, improve features, and make the Pharmacy Management System better for everyone. We review all submissions and prioritize changes based on user needs.
            </p>
          </div>
          
          <div className="border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-2">What Happens Next</h3>
            <p className="text-sm text-muted-foreground mb-4">
              After submitting your feedback:
            </p>
            <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
              <li>Our team reviews your submission</li>
              <li>We categorize and prioritize the feedback</li>
              <li>If you provided an email, we may contact you for more details</li>
              <li>Improvements are implemented in future updates</li>
            </ol>
          </div>
          
          <div className="border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-2">Other Ways to Reach Us</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Prefer to contact us directly? You can:
            </p>
            <ul className="text-sm space-y-2">
              <li>
                <a href="mailto:support@pharmacysystem.com" className="text-primary hover:underline">
                  Email Support
                </a>
              </li>
              <li>
                <a href="#" className="text-primary hover:underline">
                  Live Chat (Business Hours)
                </a>
              </li>
              <li>
                <a href="#" className="text-primary hover:underline">
                  Knowledge Base
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
