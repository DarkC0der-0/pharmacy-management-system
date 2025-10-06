/**
 * Utility functions for security enhancements
 */

import { headers } from "next/headers"
import { NextRequest } from "next/server"

/**
 * Sanitizes user input to prevent XSS attacks
 * @param input User input string
 * @returns Sanitized string
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

/**
 * Validates and sanitizes an email address
 * @param email Email address to validate
 * @returns Sanitized email or null if invalid
 */
export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return null
  }
  return sanitizeInput(email.trim().toLowerCase())
}

/**
 * Adds security headers to a Next.js response
 * @param response Next.js response object
 * @returns Response with security headers
 */
export function addSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers)
  
  // Add security headers
  headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;")
  headers.set("X-Content-Type-Options", "nosniff")
  headers.set("X-Frame-Options", "DENY")
  headers.set("X-XSS-Protection", "1; mode=block")
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

/**
 * Checks for common security issues in a request
 * @param req Next.js request object
 * @returns Object with security check results
 */
export function checkRequestSecurity(req: NextRequest) {
  const headersList = headers()
  const userAgent = headersList.get("user-agent") || ""
  const referer = headersList.get("referer") || ""
  const origin = headersList.get("origin") || ""
  
  return {
    // Check for suspicious user agents
    suspiciousUserAgent: userAgent.includes("sqlmap") || 
                         userAgent.includes("nikto") || 
                         userAgent.includes("nmap"),
    
    // Check for CSRF protection
    validCsrf: headersList.has("x-csrf-token"),
    
    // Check for proper origin/referer
    validOrigin: origin === "" || origin.startsWith(process.env.NEXT_PUBLIC_APP_URL || ""),
    
    // Check for common attack patterns in URL
    suspiciousUrl: req.url.includes("../") || 
                  req.url.includes("..\\") || 
                  req.url.includes("<script>") ||
                  req.url.includes("UNION SELECT") ||
                  req.url.includes("eval("),
  }
}
