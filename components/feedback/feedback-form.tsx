"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface FeedbackFormProps {
  className?: string
  onSubmit?: (data: FeedbackData) => Promise<void>
}

export interface FeedbackData {
  type: "bug" | "feature" | "improvement" | "general"
  title: string
  description: string
  email: string
  rating: number
  screenshot?: File | null
}

export function FeedbackForm({ className, onSubmit }: FeedbackFormProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [feedback, setFeedback] = useState<FeedbackData>({
    type: "general",
    title: "",
    description: "",
    email: "",
    rating: 3,
    screenshot: null,
  })
  
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFeedback(prev => ({
      ...prev,
      [name]: value,
    }))
  }
  
  const handleTypeChange = (value: string) => {
    setFeedback(prev => ({
      ...prev,
      type: value as FeedbackData["type"],
    }))
  }
  
  const handleRatingChange = (rating: number) => {
    setFeedback(prev => ({
      ...prev,
      rating,
    }))
  }
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFeedback(prev => ({
      ...prev,
      screenshot: file,
    }))
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!feedback.title.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a title for your feedback.",
        variant: "destructive",
      })
      return
    }
    
    if (!feedback.description.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a description for your feedback.",
        variant: "destructive",
      })
      return
    }
    
    try {
      setIsSubmitting(true)
      
      if (onSubmit) {
        await onSubmit(feedback)
      } else {
        // Default submission logic if no onSubmit prop is provided
        // In a real app, this would send the feedback to an API
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        toast({
          title: "Feedback submitted",
          description: "Thank you for your feedback! We'll review it shortly.",
        })
        
        // Reset form
        setFeedback({
          type: "general",
          title: "",
          description: "",
          email: "",
          rating: 3,
          screenshot: null,
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Send Feedback</CardTitle>
        <CardDescription>
          Help us improve the Pharmacy Management System by sharing your thoughts and suggestions
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Feedback Type</Label>
            <RadioGroup
              value={feedback.type}
              onValueChange={handleTypeChange}
              className="flex flex-col space-y-1"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="bug" id="bug" />
                <Label htmlFor="bug" className="cursor-pointer">Bug Report</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="feature" id="feature" />
                <Label htmlFor="feature" className="cursor-pointer">Feature Request</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="improvement" id="improvement" />
                <Label htmlFor="improvement" className="cursor-pointer">Improvement Suggestion</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="general" id="general" />
                <Label htmlFor="general" className="cursor-pointer">General Feedback</Label>
              </div>
            </RadioGroup>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Brief summary of your feedback"
              value={feedback.title}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Please provide details about your feedback"
              rows={5}
              value={feedback.description}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <Button
                  key={rating}
                  type="button"
                  variant={feedback.rating === rating ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleRatingChange(rating)}
                >
                  {rating}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email (optional)</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Your email for follow-up"
              value={feedback.email}
              onChange={handleChange}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="screenshot">Screenshot (optional)</Label>
            <Input
              id="screenshot"
              name="screenshot"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
            <p className="text-xs text-muted-foreground">
              Upload a screenshot to help us understand the issue better
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Feedback"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
