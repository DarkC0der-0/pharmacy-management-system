"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight,
  LineChart,
  Calendar,
  CreditCard,
  Receipt
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatCurrency, formatNumber, formatPercent, formatDate } from "@/lib/formatters"
import { useRouter } from "next/navigation"

// Import chart library
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts"

interface FinancialSummaryProps {
  settings: {
    showChart: boolean
    showTransactions: boolean
    period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  }
}

interface FinancialStats {
  revenue: number
  expenses: number
  profit: number
  profitMargin: number
  revenueChange: number
  expensesChange: number
  profitChange: number
  targetCompletion: number
  historicalData: {
    date: string
    revenue: number
    expenses: number
    profit: number
  }[]
  recentTransactions: {
    id: string
    date: string
    description: string
    amount: number
    type: 'income' | 'expense'
    category: string
  }[]
  topExpenseCategories: {
    name: string
    amount: number
    percent: number
  }[]
}

export default function FinancialSummary({ settings }: FinancialSummaryProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState<FinancialStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [periodLabel, setPeriodLabel] = useState('')
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // Set period label based on settings
        switch (settings.period) {
          case 'daily':
            setPeriodLabel(t("finance.today"))
            break
          case 'weekly':
            setPeriodLabel(t("finance.this_week"))
            break
          case 'monthly':
            setPeriodLabel(t("finance.this_month"))
            break
          case 'quarterly':
            setPeriodLabel(t("finance.this_quarter"))
            break
          case 'yearly':
            setPeriodLabel(t("finance.this_year"))
            break
          default:
            setPeriodLabel(t("finance.this_month"))
        }
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const revenue = Math.floor(Math.random() * 50000) + 20000
        const expenses = Math.floor(revenue * (Math.random() * 0.4 + 0.4)) // 40-80% of revenue
        const profit = revenue - expenses
        const profitMargin = (profit / revenue) * 100
        
        const revenueChange = Math.floor(Math.random() * 40) - 10 // -10% to +30%
        const expensesChange = Math.floor(Math.random() * 30) - 15 // -15% to +15%
        const profitChange = Math.floor(Math.random() * 50) - 15 // -15% to +35%
        
        const targetCompletion = Math.floor(Math.random() * 40) + 60 // 60-100%
        
        // Generate historical data for the past 30 days
        const historicalData = Array.from({ length: 30 }, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - (29 - i))
          
          // Create some realistic fluctuations
          const dayRevenue = revenue * (0.8 + Math.random() * 0.4) / 30 // Daily revenue with fluctuation
          const dayExpenses = dayRevenue * (0.4 + Math.random() * 0.4) // Daily expenses with fluctuation
          const dayProfit = dayRevenue - dayExpenses
          
          return {
            date: date.toISOString().split('T')[0],
            revenue: Math.floor(dayRevenue),
            expenses: Math.floor(dayExpenses),
            profit: Math.floor(dayProfit)
          }
        })
        
        // Generate recent transactions
        const transactionDescriptions = {
          income: [
            'Prescription sales',
            'OTC medication sales',
            'Health products sales',
            'Insurance reimbursement',
            'Consultation fees',
            'Vaccination services',
            'Rental income',
            'Interest income'
          ],
          expense: [
            'Inventory purchase',
            'Staff salaries',
            'Rent payment',
            'Utilities',
            'Insurance premium',
            'Equipment maintenance',
            'Marketing expenses',
            'Software subscription'
          ]
        }
        
        const expenseCategories = [
          'inventory',
          'salaries',
          'rent',
          'utilities',
          'insurance',
          'maintenance',
          'marketing',
          'software',
          'taxes',
          'miscellaneous'
        ]
        
        const recentTransactions = Array.from({ length: 10 }, (_, i) => {
          const type = Math.random() > 0.6 ? 'income' : 'expense'
          const descriptions = transactionDescriptions[type]
          const description = descriptions[Math.floor(Math.random() * descriptions.length)]
          
          const date = new Date()
          date.setDate(date.getDate() - Math.floor(Math.random() * 10))
          
          const amount = type === 'income'
            ? Math.floor(Math.random() * 2000) + 100
            : Math.floor(Math.random() * 1500) + 50
          
          const category = type === 'income' 
            ? 'sales' 
            : expenseCategories[Math.floor(Math.random() * expenseCategories.length)]
          
          return {
            id: `transaction-${i + 1}`,
            date: date.toISOString(),
            description,
            amount,
            type,
            category
          }
        })
        
        // Sort transactions by date (most recent first)
        recentTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        
        // Calculate top expense categories
        const expenseTotals: Record<string, number> = {}
        
        recentTransactions
          .filter(t => t.type === 'expense')
          .forEach(transaction => {
            if (!expenseTotals[transaction.category]) {
              expenseTotals[transaction.category] = 0
            }
            expenseTotals[transaction.category] += transaction.amount
          })
        
        const totalExpenses = Object.values(expenseTotals).reduce((sum, amount) => sum + amount, 0)
        
        const topExpenseCategories = Object.entries(expenseTotals)
          .map(([name, amount]) => ({
            name,
            amount,
            percent: (amount / totalExpenses) * 100
          }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5)
        
        const mockData: FinancialStats = {
          revenue,
          expenses,
          profit,
          profitMargin,
          revenueChange,
          expensesChange,
          profitChange,
          targetCompletion,
          historicalData,
          recentTransactions,
          topExpenseCategories
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch financial stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [settings.period, t])
  
  const navigateToFinance = () => {
    router.push('/finance')
  }
  
  const navigateToTransactions = () => {
    router.push('/finance/transactions')
  }
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{formatDate(label)}</p>
          <p className="text-sm flex items-center">
            <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
            {t("finance.revenue")}: {formatCurrency(payload[0].value)}
          </p>
          <p className="text-sm flex items-center">
            <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
            {t("finance.expenses")}: {formatCurrency(payload[1].value)}
          </p>
          <p className="text-sm flex items-center">
            <DollarSign className="h-3 w-3 mr-1 text-blue-500" />
            {t("finance.profit")}: {formatCurrency(payload[2].value)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <DollarSign className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("finance.summary")}
          </h3>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          onClick={navigateToFinance}
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          {t("finance.view_all")}
        </Button>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-green-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("finance.revenue")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatCurrency(stats.revenue)}
            </div>
            <div className="flex items-center text-xs mt-1">
              {stats.revenueChange >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
              )}
              <span className={stats.revenueChange >= 0 ? 'text-green-500' : 'text-red-500'}>
                {stats.revenueChange >= 0 ? '+' : ''}{stats.revenueChange}%
              </span>
              <span className="text-muted-foreground ml-1">
                {periodLabel}
              </span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <TrendingDown className="h-4 w-4 text-red-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("finance.expenses")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatCurrency(stats.expenses)}
            </div>
            <div className="flex items-center text-xs mt-1">
              {stats.expensesChange <= 0 ? (
                <TrendingDown className="h-3 w-3 text-green-500 mr-1" />
              ) : (
                <TrendingUp className="h-3 w-3 text-red-500 mr-1" />
              )}
              <span className={stats.expensesChange <= 0 ? 'text-green-500' : 'text-red-500'}>
                {stats.expensesChange >= 0 ? '+' : ''}{stats.expensesChange}%
              </span>
              <span className="text-muted-foreground ml-1">
                {periodLabel}
              </span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <DollarSign className="h-4 w-4 text-blue-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("finance.profit")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatCurrency(stats.profit)}
            </div>
            <div className="flex items-center text-xs mt-1">
              {stats.profitChange >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
              )}
              <span className={stats.profitChange >= 0 ? 'text-green-500' : 'text-red-500'}>
                {stats.profitChange >= 0 ? '+' : ''}{stats.profitChange}%
              </span>
              <span className="text-muted-foreground ml-1">
                {formatPercent(stats.profitMargin / 100)} {t("finance.margin")}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <LineChart className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("finance.target_completion")}
            </h4>
          </div>
          <span className="text-sm font-medium">
            {stats.targetCompletion}%
          </span>
        </div>
        
        <Progress 
          value={stats.targetCompletion} 
          className="h-2"
          indicatorClassName={
            stats.targetCompletion >= 90 
              ? 'bg-green-500' 
              : stats.targetCompletion >= 70 
                ? 'bg-blue-500' 
                : stats.targetCompletion >= 50 
                  ? 'bg-amber-500' 
                  : 'bg-red-500'
          }
        />
      </div>
      
      {settings.showChart && stats.historicalData.length > 0 && (
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={stats.historicalData}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.getDate().toString()
                }}
              />
              <YAxis 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value, { compact: true })}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                name={t("finance.revenue")}
                stroke="var(--green-500)" 
                fill="var(--green-100)"
                strokeWidth={2}
                activeDot={{ r: 5 }}
              />
              <Area 
                type="monotone" 
                dataKey="expenses" 
                name={t("finance.expenses")}
                stroke="var(--red-500)" 
                fill="var(--red-100)"
                strokeWidth={2}
                activeDot={{ r: 5 }}
              />
              <Area 
                type="monotone" 
                dataKey="profit" 
                name={t("finance.profit")}
                stroke="var(--blue-500)" 
                fill="var(--blue-100)"
                strokeWidth={2}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      
      {stats.topExpenseCategories.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <CreditCard className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("finance.top_expenses")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.topExpenseCategories.map((category) => (
              <div key={category.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>{t(`finance.categories.${category.name}`)}</span>
                  <div className="flex items-center">
                    <span className="font-medium mr-1">
                      {formatCurrency(category.amount)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatPercent(category.percent / 100)}
                    </span>
                  </div>
                </div>
                <Progress value={category.percent} className="h-1.5" />
              </div>
            ))}
          </div>
        </div>
      )}
      
      {settings.showTransactions && stats.recentTransactions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <Receipt className="h-4 w-4 mr-1 text-primary" />
              <h4 className="text-sm font-medium">
                {t("finance.recent_transactions")}
              </h4>
            </div>
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 px-2 text-xs"
              onClick={navigateToTransactions}
            >
              {t("finance.view_all")}
            </Button>
          </div>
          
          <div className="space-y-2">
            {stats.recentTransactions.slice(0, 5).map((transaction) => (
              <div 
                key={transaction.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={navigateToTransactions}
              >
                <div className="flex items-center min-w-0">
                  {transaction.type === 'income' ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-2" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-2" />
                  )}
                  
                  <div className="truncate">
                    <div className="text-sm font-medium truncate">
                      {transaction.description}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(transaction.date, { dateStyle: 'medium' })}
                    </div>
                  </div>
                </div>
                
                <div className={`text-sm font-medium ${transaction.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
