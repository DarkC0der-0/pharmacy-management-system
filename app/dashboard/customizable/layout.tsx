import React from "react"
import { Metadata } from "next"
import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import DashboardLayout from "@/components/layouts/dashboard-layout"

export const metadata: Metadata = {
  title: "Customizable Dashboard | Pharmacy Management System",
  description: "Create and customize your own dashboard with widgets tailored to your needs",
}

export default async function CustomizableDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  
  // Redirect to login if not authenticated
  if (!session) {
    redirect("/auth/signin")
  }
  
  // Only admin and pharmacist can access customizable dashboard
  if (!session.user || typeof session.user !== 'object' || !('role' in session.user) || 
      !["admin", "pharmacist"].includes(session.user.role as string)) {
    redirect("/dashboard")
  }
  
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  )
}
