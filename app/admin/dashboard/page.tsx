"use client"

import { AdminDashboard } from "@/components/admin/admin-dashboard"

export default function AdminDashboardPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome to your pharmacy management dashboard</p>
      </div>
      <AdminDashboard />
    </div>
  )
}
