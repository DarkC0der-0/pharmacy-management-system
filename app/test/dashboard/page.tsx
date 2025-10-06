"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLanguage } from "@/context/language-context"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CustomizableDashboard } from "@/components/dashboard/customizable-dashboard"
import MedicationAdherence from "@/components/dashboard/widgets/medication-adherence"
import PendingPrescriptions from "@/components/dashboard/widgets/pending-prescriptions"
import ExpiringMedications from "@/components/dashboard/widgets/expiring-medications"
import RecentCustomers from "@/components/dashboard/widgets/recent-customers"
import DailySchedule from "@/components/dashboard/widgets/daily-schedule"
import PosShortcuts from "@/components/dashboard/widgets/pos-shortcuts"
import PrescriptionMetrics from "@/components/dashboard/widgets/prescription-metrics"
import RecentTransactions from "@/components/dashboard/widgets/recent-transactions"
import PopularProducts from "@/components/dashboard/widgets/popular-products"
import DailySales from "@/components/dashboard/widgets/daily-sales"
import CashierMetrics from "@/components/dashboard/widgets/cashier-metrics"
import SupplierManagement from "@/components/dashboard/widgets/supplier-management"
import ComplianceMonitoring from "@/components/dashboard/widgets/compliance-monitoring"

export default function TestDashboardPage() {
  const { t, language, setLanguage } = useLanguage()
  const [activeTab, setActiveTab] = useState("customizable")
  
  // Default layout for customizable dashboard
  const defaultLayout = [
    { i: "medication-adherence", x: 0, y: 0, w: 6, h: 4 },
    { i: "pending-prescriptions", x: 6, y: 0, w: 6, h: 4 },
    { i: "expiring-medications", x: 0, y: 4, w: 6, h: 4 },
    { i: "recent-customers", x: 6, y: 4, w: 6, h: 4 },
    { i: "daily-schedule", x: 0, y: 8, w: 6, h: 4 },
    { i: "prescription-metrics", x: 6, y: 8, w: 6, h: 4 },
  ]
  
  // Widget registry for customizable dashboard
  const widgetRegistry = {
    "medication-adherence": {
      component: MedicationAdherence,
      defaultSettings: {
        period: "weekly",
        showInterventions: true,
        showTrends: true
      }
    },
    "pending-prescriptions": {
      component: PendingPrescriptions,
      defaultSettings: {
        limit: 5,
        showDetails: true
      }
    },
    "expiring-medications": {
      component: ExpiringMedications,
      defaultSettings: {
        limit: 5,
        daysThreshold: 30
      }
    },
    "recent-customers": {
      component: RecentCustomers,
      defaultSettings: {
        limit: 5
      }
    },
    "daily-schedule": {
      component: DailySchedule,
      defaultSettings: {
        showCompleted: true
      }
    },
    "pos-shortcuts": {
      component: PosShortcuts,
      defaultSettings: {}
    },
    "prescription-metrics": {
      component: PrescriptionMetrics,
      defaultSettings: {
        period: "weekly"
      }
    },
    "recent-transactions": {
      component: RecentTransactions,
      defaultSettings: {
        limit: 5
      }
    },
    "popular-products": {
      component: PopularProducts,
      defaultSettings: {
        limit: 5
      }
    },
    "daily-sales": {
      component: DailySales,
      defaultSettings: {
        showChart: true
      }
    },
    "cashier-metrics": {
      component: CashierMetrics,
      defaultSettings: {
        showDetails: true
      }
    },
    "supplier-management": {
      component: SupplierManagement,
      defaultSettings: {
        showPerformance: true,
        showContacts: true,
        showOrders: true
      }
    },
    "compliance-monitoring": {
      component: ComplianceMonitoring,
      defaultSettings: {
        showDetails: true,
        showUpcoming: true,
        period: "monthly"
      }
    }
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{t("test.dashboard_title")}</h1>
        
        <div className="flex items-center gap-4">
          <Select
            value={language}
            onValueChange={(value) => setLanguage(value as any)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("common.select_language")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Español</SelectItem>
              <SelectItem value="fr">Français</SelectItem>
              <SelectItem value="de">Deutsch</SelectItem>
              <SelectItem value="ar">العربية</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>{t("test.widget_testing")}</CardTitle>
          <CardDescription>
            {t("test.widget_testing_description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="customizable">{t("test.customizable_dashboard")}</TabsTrigger>
              <TabsTrigger value="individual">{t("test.individual_widgets")}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="customizable" className="space-y-4">
              <div className="flex justify-end mb-2">
                <Button variant="outline" size="sm">
                  {t("dashboard.save_layout")}
                </Button>
              </div>
              
              <CustomizableDashboard
                layout={defaultLayout}
                widgetRegistry={widgetRegistry}
                isEditing={false}
                onLayoutChange={() => {}}
              />
            </TabsContent>
            
            <TabsContent value="individual" className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("dashboard.widgets.medicationAdherence")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MedicationAdherence 
                      widgetId="medication-adherence-test" 
                      settings={{
                        period: "weekly",
                        showInterventions: true,
                        showTrends: true
                      }}
                    />
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>{t("dashboard.widgets.pendingPrescriptions")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PendingPrescriptions 
                      widgetId="pending-prescriptions-test"
                      settings={{
                        limit: 5,
                        showDetails: true
                      }}
                    />
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>{t("dashboard.widgets.expiringMedications")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ExpiringMedications 
                      widgetId="expiring-medications-test"
                      settings={{
                        limit: 5,
                        daysThreshold: 30
                      }}
                    />
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>{t("dashboard.widgets.recentCustomers")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RecentCustomers 
                      widgetId="recent-customers-test"
                      settings={{
                        limit: 5
                      }}
                    />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
