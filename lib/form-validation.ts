import { z } from "zod"

/**
 * Validates form data against a Zod schema and returns validation errors
 * @param schema Zod schema to validate against
 * @param data Form data to validate
 * @returns Object containing validation result and formatted errors
 */
export function validateForm<T>(schema: z.ZodType<T>, data: unknown) {
  try {
    const validData = schema.parse(data)
    return { success: true, data: validData, errors: {} }
  } catch (error) {
    const zodError = error as z.ZodError
    const errors = zodError.errors.reduce(
      (acc, curr) => {
        const path = curr.path.join(".")
        if (!acc[path]) {
          acc[path] = curr.message
        }
        return acc
      },
      {} as Record<string, string>
    )
    
    return {
      success: false,
      errors,
    }
  }
}

/**
 * Common validation schemas for reuse across forms
 */
export const commonSchemas = {
  email: z.string().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, "Please enter a valid phone number"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  price: z.number().positive("Price must be a positive number"),
  quantity: z.number().int("Quantity must be a whole number").nonnegative("Quantity cannot be negative"),
  date: z.date(),
  description: z.string().max(500, "Description cannot exceed 500 characters"),
}

/**
 * Helper function to create a form schema with common fields
 * @param additionalFields Additional schema fields to add
 * @returns Combined schema
 */
export function createFormSchema<T extends z.ZodRawShape>(additionalFields: T) {
  return z.object(additionalFields)
}
