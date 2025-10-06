import React from "react"
import { Metadata } from "next"
import { LanguageProvider } from "@/context/language-context"

export const metadata: Metadata = {
  title: "Test Dashboard | Pharmacy Management System",
  description: "Test dashboard for widget development and testing",
}

export default function TestDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <LanguageProvider>
      <div className="container mx-auto py-6">
        {children}
      </div>
    </LanguageProvider>
  )
}
