"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  Truck, 
  PackageCheck, 
  PackageX, 
  Clock,
  ArrowUpRight,
  Building2,
  Phone
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatNumber, formatCurrency, formatDate, formatPercent } from "@/lib/formatters"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface SupplierManagementProps {
  settings: {
    showPerformance: boolean
    showContacts: boolean
    showOrders: boolean
  }
}

interface Supplier {
  id: string
  name: string
  contactName: string
  contactPhone: string
  contactEmail: string
  performance: {
    onTimeDelivery: number
    qualityScore: number
    responseTime: number
  }
  status: 'active' | 'inactive' | 'pending'
  lastOrderDate?: string
}

interface Order {
  id: string
  supplierId: string
  supplierName: string
  orderDate: string
  deliveryDate?: string
  status: 'pending' | 'shipped' | 'delivered' | 'delayed' | 'cancelled'
  amount: number
  items: number
}

interface SupplierStats {
  total: number
  active: number
  inactive: number
  avgOnTimeDelivery: number
  avgQualityScore: number
  suppliers: Supplier[]
  recentOrders: Order[]
  pendingOrders: number
  delayedOrders: number
}

export default function SupplierManagement({ settings }: SupplierManagementProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState<SupplierStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const supplierNames = [
          'MediPharm Supplies',
          'Global Pharma Solutions',
          'Healthcare Distributors Inc.',
          'PharmaTech Industries',
          'Medical Supply Co.',
          'Wellness Pharmaceuticals',
          'Premier Medical Products',
          'Allied Health Suppliers',
          'Integrated Pharma Solutions',
          'National Pharmacy Suppliers'
        ]
        
        const contactFirstNames = ['John', 'Sarah', 'Michael', 'Emily', 'David', 'Lisa', 'Robert', 'Jennifer', 'William', 'Jessica']
        const contactLastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez']
        
        // Generate suppliers
        const suppliers: Supplier[] = supplierNames.map((name, index) => {
          const contactName = `${contactFirstNames[index % contactFirstNames.length]} ${contactLastNames[index % contactLastNames.length]}`
          const contactEmail = `${contactName.toLowerCase().replace(' ', '.')}@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`
          const contactPhone = `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`
          
          const onTimeDelivery = Math.floor(Math.random() * 30) + 70 // 70-100%
          const qualityScore = Math.floor(Math.random() * 30) + 70 // 70-100%
          const responseTime = Math.floor(Math.random() * 48) + 1 // 1-48 hours
          
          const status = Math.random() > 0.8 
            ? 'inactive' 
            : Math.random() > 0.9 
              ? 'pending' 
              : 'active'
          
          const lastOrderDate = Math.random() > 0.2 
            ? new Date(Date.now() - Math.floor(Math.random() * 30 * 86400000)).toISOString()
            : undefined
          
          return {
            id: `supplier-${index + 1}`,
            name,
            contactName,
            contactPhone,
            contactEmail,
            performance: {
              onTimeDelivery,
              qualityScore,
              responseTime
            },
            status,
            lastOrderDate
          }
        })
        
        // Generate orders
        const orders: Order[] = []
        
        for (let i = 0; i < 20; i++) {
          const supplier = suppliers[Math.floor(Math.random() * suppliers.length)]
          
          const orderDate = new Date(Date.now() - Math.floor(Math.random() * 30 * 86400000))
          
          let deliveryDate: Date | undefined
          let status: 'pending' | 'shipped' | 'delivered' | 'delayed' | 'cancelled'
          
          const statusRand = Math.random()
          
          if (statusRand < 0.3) {
            status = 'pending'
            deliveryDate = undefined
          } else if (statusRand < 0.6) {
            status = 'shipped'
            deliveryDate = new Date(orderDate.getTime() + Math.floor(Math.random() * 7 * 86400000))
          } else if (statusRand < 0.8) {
            status = 'delivered'
            deliveryDate = new Date(orderDate.getTime() + Math.floor(Math.random() * 5 * 86400000))
          } else if (statusRand < 0.9) {
            status = 'delayed'
            deliveryDate = new Date(orderDate.getTime() + Math.floor(Math.random() * 14 * 86400000))
          } else {
            status = 'cancelled'
            deliveryDate = undefined
          }
          
          orders.push({
            id: `order-${i + 1}`,
            supplierId: supplier.id,
            supplierName: supplier.name,
            orderDate: orderDate.toISOString(),
            deliveryDate: deliveryDate?.toISOString(),
            status,
            amount: Math.floor(Math.random() * 10000) + 500,
            items: Math.floor(Math.random() * 50) + 1
          })
        }
        
        // Sort orders by date (most recent first)
        orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
        
        // Calculate stats
        const total = suppliers.length
        const active = suppliers.filter(s => s.status === 'active').length
        const inactive = suppliers.filter(s => s.status === 'inactive').length
        
        const onTimeDeliveries = suppliers.map(s => s.performance.onTimeDelivery)
        const avgOnTimeDelivery = onTimeDeliveries.reduce((sum, val) => sum + val, 0) / onTimeDeliveries.length
        
        const qualityScores = suppliers.map(s => s.performance.qualityScore)
        const avgQualityScore = qualityScores.reduce((sum, val) => sum + val, 0) / qualityScores.length
        
        const pendingOrders = orders.filter(o => o.status === 'pending').length
        const delayedOrders = orders.filter(o => o.status === 'delayed').length
        
        // Sort suppliers by performance (best first)
        suppliers.sort((a, b) => {
          const aScore = a.performance.onTimeDelivery + a.performance.qualityScore
          const bScore = b.performance.onTimeDelivery + b.performance.qualityScore
          return bScore - aScore
        })
        
        const mockData: SupplierStats = {
          total,
          active,
          inactive,
          avgOnTimeDelivery,
          avgQualityScore,
          suppliers,
          recentOrders: orders.slice(0, 5),
          pendingOrders,
          delayedOrders
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch supplier stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const navigateToSuppliers = () => {
    router.push('/suppliers')
  }
  
  const navigateToSupplier = (id: string) => {
    router.push(`/suppliers/${id}`)
  }
  
  const navigateToOrder = (id: string) => {
    router.push(`/purchases/orders/${id}`)
  }
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-500 border-green-200 bg-green-50'
      case 'inactive': return 'text-red-500 border-red-200 bg-red-50'
      case 'pending': return 'text-amber-500 border-amber-200 bg-amber-50'
      default: return ''
    }
  }
  
  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-500 border-green-200 bg-green-50'
      case 'shipped': return 'text-blue-500 border-blue-200 bg-blue-50'
      case 'pending': return 'text-amber-500 border-amber-200 bg-amber-50'
      case 'delayed': return 'text-red-500 border-red-200 bg-red-50'
      case 'cancelled': return 'text-gray-500 border-gray-200 bg-gray-50'
      default: return ''
    }
  }
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <Truck className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Truck className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("suppliers.management")}
          </h3>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          onClick={navigateToSuppliers}
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          {t("suppliers.view_all")}
        </Button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Building2 className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("suppliers.total")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.total}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {stats.active} {t("suppliers.active")}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <PackageCheck className="h-4 w-4 text-green-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("suppliers.on_time_delivery")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatPercent(stats.avgOnTimeDelivery / 100)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatPercent(stats.avgQualityScore / 100)} {t("suppliers.quality_score")}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-amber-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("suppliers.pending_orders")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.pendingOrders}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <PackageX className="h-4 w-4 text-red-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("suppliers.delayed_orders")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.delayedOrders}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {settings.showPerformance && stats.suppliers.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <PackageCheck className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("suppliers.top_performers")}
            </h4>
          </div>
          
          <div className="space-y-3">
            {stats.suppliers.slice(0, 3).map((supplier) => (
              <div 
                key={supplier.id}
                className="p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => navigateToSupplier(supplier.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarFallback className="text-xs">
                        {getInitials(supplier.name)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <div className="flex items-center">
                        <span className="font-medium text-sm">
                          {supplier.name}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={`ml-2 text-[10px] h-4 ${getStatusColor(supplier.status)}`}
                        >
                          {t(`suppliers.statuses.${supplier.status}`)}
                        </Badge>
                      </div>
                      {supplier.lastOrderDate && (
                        <div className="text-xs text-muted-foreground">
                          {t("suppliers.last_order")}: {formatDate(supplier.lastOrderDate, { dateStyle: 'medium' })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {t("suppliers.on_time")}
                      </span>
                      <span className="font-medium">
                        {formatPercent(supplier.performance.onTimeDelivery / 100)}
                      </span>
                    </div>
                    <Progress 
                      value={supplier.performance.onTimeDelivery} 
                      className="h-1"
                      indicatorClassName={
                        supplier.performance.onTimeDelivery >= 90 
                          ? 'bg-green-500' 
                          : supplier.performance.onTimeDelivery >= 70 
                            ? 'bg-amber-500' 
                            : 'bg-red-500'
                      }
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {t("suppliers.quality")}
                      </span>
                      <span className="font-medium">
                        {formatPercent(supplier.performance.qualityScore / 100)}
                      </span>
                    </div>
                    <Progress 
                      value={supplier.performance.qualityScore} 
                      className="h-1"
                      indicatorClassName={
                        supplier.performance.qualityScore >= 90 
                          ? 'bg-green-500' 
                          : supplier.performance.qualityScore >= 70 
                            ? 'bg-amber-500' 
                            : 'bg-red-500'
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {settings.showContacts && stats.suppliers.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <Phone className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("suppliers.key_contacts")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.suppliers.slice(0, 4).map((supplier) => (
              <div 
                key={supplier.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => navigateToSupplier(supplier.id)}
              >
                <div className="flex items-center min-w-0">
                  <Avatar className="h-7 w-7 mr-2">
                    <AvatarFallback className="text-xs">
                      {getInitials(supplier.contactName)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="truncate">
                    <div className="text-sm font-medium">
                      {supplier.contactName}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {supplier.name}
                    </div>
                  </div>
                </div>
                
                <div className="text-xs text-muted-foreground">
                  {supplier.contactPhone}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {settings.showOrders && stats.recentOrders.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <Truck className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("suppliers.recent_orders")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.recentOrders.map((order) => (
              <div 
                key={order.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => navigateToOrder(order.id)}
              >
                <div className="flex items-center min-w-0">
                  <div className="truncate">
                    <div className="text-sm font-medium truncate">
                      {order.supplierName}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span className="truncate">
                        {formatDate(order.orderDate, { dateStyle: 'medium' })}
                      </span>
                      <span className="mx-1">•</span>
                      <span className="font-medium">
                        {formatCurrency(order.amount)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <Badge 
                  variant="outline" 
                  className={`text-[10px] h-4 ${getOrderStatusColor(order.status)}`}
                >
                  {t(`suppliers.order_statuses.${order.status}`)}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
