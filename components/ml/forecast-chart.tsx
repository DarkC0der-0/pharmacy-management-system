'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, ComposedChart } from 'recharts'

interface ForecastData {
  date: string
  demand: number
  confidence_lower: number
  confidence_upper: number
}

interface ForecastChartProps {
  data: ForecastData[]
}

export function ForecastChart({ data }: ForecastChartProps) {
  // Transform data for chart
  const chartData = data.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    demand: Math.round(item.demand),
    lower: Math.round(item.confidence_lower),
    upper: Math.round(item.confidence_upper),
  }))

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ComposedChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          dataKey="date" 
          className="text-xs"
          tick={{ fill: 'hsl(var(--muted-foreground))' }}
        />
        <YAxis 
          className="text-xs"
          tick={{ fill: 'hsl(var(--muted-foreground))' }}
          label={{ value: 'Units', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--background))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
          labelStyle={{ color: 'hsl(var(--foreground))' }}
        />
        <Legend />
        
        {/* Confidence interval area */}
        <Area
          type="monotone"
          dataKey="upper"
          stroke="none"
          fill="hsl(var(--primary))"
          fillOpacity={0.1}
          name="Upper Bound"
        />
        <Area
          type="monotone"
          dataKey="lower"
          stroke="none"
          fill="hsl(var(--background))"
          fillOpacity={1}
          name="Lower Bound"
        />
        
        {/* Main prediction line */}
        <Line
          type="monotone"
          dataKey="demand"
          stroke="hsl(var(--primary))"
          strokeWidth={3}
          dot={{ fill: 'hsl(var(--primary))', r: 4 }}
          activeDot={{ r: 6 }}
          name="Predicted Demand"
        />
        
        {/* Confidence bounds */}
        <Line
          type="monotone"
          dataKey="upper"
          stroke="hsl(var(--primary))"
          strokeWidth={1}
          strokeDasharray="5 5"
          dot={false}
          name="Upper Confidence"
        />
        <Line
          type="monotone"
          dataKey="lower"
          stroke="hsl(var(--primary))"
          strokeWidth={1}
          strokeDasharray="5 5"
          dot={false}
          name="Lower Confidence"
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
