"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"

interface PopularProductsProps {
  widgetId: string
  settings: {
    limit?: number
    timeRange?: 'day' | 'week' | 'month'
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function PopularProducts({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: PopularProductsProps) {
  const { t } = useLanguage()
  const limit = settings?.limit || 5
  const timeRange = settings?.timeRange || 'week'
  
  // Mock data for popular products
  const popularProducts = [
    {
      id: "P001",
      name: "Amoxicillin 500mg",
      category: "Antibiotics",
      sales: 145,
      stock: 320,
      trend: "up",
    },
    {
      id: "P002",
      name: "Lisinopril 10mg",
      category: "Blood Pressure",
      sales: 132,
      stock: 250,
      trend: "up",
    },
    {
      id: "P003",
      name: "Metformin 850mg",
      category: "Diabetes",
      sales: 118,
      stock: 180,
      trend: "stable",
    },
    {
      id: "P004",
      name: "Atorvastatin 20mg",
      category: "Cholesterol",
      sales: 105,
      stock: 200,
      trend: "up",
    },
    {
      id: "P005",
      name: "Albuterol Inhaler",
      category: "Respiratory",
      sales: 98,
      stock: 75,
      trend: "down",
    },
    {
      id: "P006",
      name: "Omeprazole 20mg",
      category: "Gastrointestinal",
      sales: 87,
      stock: 150,
      trend: "stable",
    },
    {
      id: "P007",
      name: "Ibuprofen 400mg",
      category: "Pain Relief",
      sales: 76,
      stock: 400,
      trend: "up",
    },
  ]

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <span className="text-green-500">↑</span>
      case "down":
        return <span className="text-red-500">↓</span>
      default:
        return <span className="text-gray-500">→</span>
    }
  }

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.popularProducts")}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <div className="space-y-4">
          {popularProducts.slice(0, limit).map((product, index) => (
            <div key={product.id} className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center">
                <div className="mr-4 text-lg font-bold text-muted-foreground">#{index + 1}</div>
                <div>
                  <div className="font-medium">{product.name}</div>
                  <div className="text-sm text-muted-foreground">{product.category}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end">
                  <span className="font-medium mr-1">{product.sales}</span>
                  {getTrendIcon(product.trend)}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t("dashboard.widgets.inStock")}: {product.stock}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
