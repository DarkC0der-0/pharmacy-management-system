"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

interface ErrorStateProps {
  title?: string
  description?: string
  error?: Error | string
  retry?: () => void
}

export function ErrorState({
  title = "Something went wrong",
  description = "There was an error loading this content. Please try again.",
  error,
  retry,
}: ErrorStateProps) {
  return (
    <Card className="mx-auto max-w-md border-destructive/50">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          <AlertCircle className="h-10 w-10 text-destructive" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {error && (
        <CardContent>
          <div className="bg-muted p-3 rounded-md overflow-auto max-h-[200px] text-sm">
            <code className="text-destructive">
              {typeof error === "string" ? error : error.message || "Unknown error"}
            </code>
          </div>
        </CardContent>
      )}
      {retry && (
        <CardFooter className="flex justify-center">
          <Button onClick={retry} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
