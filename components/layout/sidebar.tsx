"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FileText,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Pill,
  Truck,
  Brain,
  Shield,
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Inventory",
    icon: Package,
    children: [
      { name: "Products", href: "/inventory/products" },
      { name: "Batches", href: "/inventory/batches" },
      { name: "Stock Alerts", href: "/inventory/alerts" },
      { name: "Adjustments", href: "/inventory/adjustments" },
    ],
  },
  {
    name: "Sales & POS",
    href: "/pos",
    icon: ShoppingCart,
  },
  {
    name: "Purchases",
    icon: Truck,
    children: [
      { name: "Purchase Orders", href: "/purchases/orders" },
      { name: "Suppliers", href: "/purchases/suppliers" },
      { name: "Receiving", href: "/purchases/receiving" },
    ],
  },
  {
    name: "Customers",
    href: "/customers",
    icon: Users,
  },
  {
    name: "Prescriptions",
    href: "/prescriptions",
    icon: FileText,
  },
  {
    name: "Advanced Features",
    icon: Brain,
    children: [
      { name: "Drug Interactions", href: "/advanced/drug-interactions" },
      { name: "AI Forecasting", href: "/advanced/forecasting" },
      { name: "Adherence Tracking", href: "/advanced/adherence" },
    ],
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
  {
    name: "Compliance",
    href: "/compliance",
    icon: Shield,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const pathname = usePathname()

  const toggleExpanded = (name: string) => {
    setExpandedItems((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]))
  }

  return (
    <motion.div
      className={cn("flex flex-col h-full bg-card border-r border-border", collapsed ? "w-16" : "w-64", className)}
      animate={{ width: collapsed ? 64 : 256 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <div className="flex items-center justify-between p-4">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <Pill className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">PharmaSys</span>
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={() => setCollapsed(!collapsed)} className="h-8 w-8 p-0">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-2">
        <nav className="space-y-1 py-2">
          {navigation.map((item) => {
            const isExpanded = expandedItems.includes(item.name)
            const hasChildren = item.children && item.children.length > 0

            if (hasChildren) {
              return (
                <div key={item.name}>
                  <Button
                    variant="ghost"
                    className={cn("w-full justify-start", collapsed && "justify-center px-2")}
                    onClick={() => !collapsed && toggleExpanded(item.name)}
                  >
                    <item.icon className="h-4 w-4" />
                    {!collapsed && (
                      <>
                        <span className="ml-2">{item.name}</span>
                        <ChevronRight
                          className={cn("ml-auto h-4 w-4 transition-transform", isExpanded && "rotate-90")}
                        />
                      </>
                    )}
                  </Button>
                  {!collapsed && isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="ml-6 space-y-1"
                    >
                      {item.children.map((child) => (
                        <Button
                          key={child.href}
                          variant="ghost"
                          size="sm"
                          asChild
                          className={cn("w-full justify-start", pathname === child.href && "bg-accent")}
                        >
                          <Link href={child.href}>{child.name}</Link>
                        </Button>
                      ))}
                    </motion.div>
                  )}
                </div>
              )
            }

            return (
              <Button
                key={item.name}
                variant="ghost"
                asChild
                className={cn(
                  "w-full justify-start",
                  collapsed && "justify-center px-2",
                  pathname === item.href && "bg-accent",
                )}
              >
                <Link href={item.href!}>
                  <item.icon className="h-4 w-4" />
                  {!collapsed && <span className="ml-2">{item.name}</span>}
                </Link>
              </Button>
            )
          })}
        </nav>
      </ScrollArea>
    </motion.div>
  )
}
