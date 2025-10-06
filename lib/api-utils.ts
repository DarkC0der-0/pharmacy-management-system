import { NextResponse } from "next/server"

/**
 * Standard API error response structure
 */
export interface ApiError {
  message: string
  code?: string
  details?: Record<string, any>
}

/**
 * Standard API success response structure
 */
export interface ApiSuccess<T> {
  data: T
  message?: string
}

/**
 * Creates a standardized error response for API routes
 * @param message Error message
 * @param status HTTP status code
 * @param code Error code for client identification
 * @param details Additional error details
 * @returns NextResponse with error details
 */
export function errorResponse(
  message: string,
  status: number = 400,
  code?: string,
  details?: Record<string, any>
): NextResponse {
  return NextResponse.json(
    { error: { message, code, details } },
    { status }
  )
}

/**
 * Creates a standardized success response for API routes
 * @param data Response data
 * @param message Optional success message
 * @param status HTTP status code
 * @returns NextResponse with data
 */
export function successResponse<T>(
  data: T,
  message?: string,
  status: number = 200
): NextResponse {
  return NextResponse.json(
    { data, message },
    { status }
  )
}

/**
 * Wraps an API handler with error handling
 * @param handler API route handler function
 * @returns Wrapped handler with error handling
 */
export function withErrorHandling(
  handler: (req: Request, params?: any) => Promise<NextResponse>
) {
  return async (req: Request, params?: any): Promise<NextResponse> => {
    try {
      return await handler(req, params)
    } catch (error: any) {
      console.error("API Error:", error)
      
      // Handle Prisma errors
      if (error.code && error.code.startsWith("P")) {
        return errorResponse(
          "Database error occurred",
          500,
          error.code,
          { details: error.message }
        )
      }
      
      // Handle validation errors
      if (error.name === "ZodError") {
        return errorResponse(
          "Validation error",
          400,
          "VALIDATION_ERROR",
          { details: error.errors }
        )
      }
      
      // Generic error handling
      return errorResponse(
        error.message || "An unexpected error occurred",
        error.status || 500
      )
    }
  }
}
