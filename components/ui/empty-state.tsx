"use client"

import { FolderOpen, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ReactNode
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  title = "No items found",
  description = "Get started by creating your first item.",
  icon = <FolderOpen className="h-10 w-10 text-muted-foreground" />,
  actionLabel = "Create New",
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="mx-auto max-w-md border-dashed border-muted">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {onAction && (
        <CardFooter className="flex justify-center">
          <Button onClick={onAction}>
            <Plus className="mr-2 h-4 w-4" />
            {actionLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
