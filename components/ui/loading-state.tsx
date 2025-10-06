"use client"

import { Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface LoadingStateProps {
  title?: string
  description?: string
  fullPage?: boolean
  size?: "sm" | "md" | "lg"
}

export function LoadingState({
  title = "Loading",
  description = "Please wait while we load your content...",
  fullPage = false,
  size = "md",
}: LoadingStateProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  }

  const spinner = (
    <div className="flex items-center justify-center">
      <Loader2 className={`animate-spin text-primary ${sizeClasses[size]}`} />
    </div>
  )

  if (fullPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
        {spinner}
        {title && <h3 className="mt-4 text-lg font-medium">{title}</h3>}
        {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      </div>
    )
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader className="text-center">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center py-6">
        {spinner}
      </CardContent>
    </Card>
  )
}
