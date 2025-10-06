import { NextResponse } from "next/server"
import { NextRequest } from "next/server"

// This function runs before the auth middleware
export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname
  
  // Public paths that don't require authentication
  const isPublicPath = path === "/auth/signin" || path === "/auth/signup" || path === "/auth/error"
  
  // Check if user is authenticated by looking for the session token
  const sessionCookie = req.cookies.get("next-auth.session-token") || req.cookies.get("__Secure-next-auth.session-token")
  const isAuthenticated = !!sessionCookie
  
  // Root path handling - always redirect to signin if not authenticated
  if (path === "/") {
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL("/auth/signin", req.url))
    }
    return NextResponse.next()
  }
  
  // Protected routes handling
  if (!isPublicPath && !isAuthenticated) {
    // If trying to access protected route without authentication
    return NextResponse.redirect(new URL("/auth/signin", req.url))
  }
  
  // Allow authenticated users to access protected routes
  // or unauthenticated users to access public routes
  return NextResponse.next()
}

// Configure which routes use this middleware
export const config = {
  matcher: [
    "/", 
    "/dashboard", 
    "/dashboard/:path*", 
    "/admin/:path*", 
    "/pharmacy/:path*", 
    "/pos/:path*", 
    "/profile/:path*", 
    "/test/:path*"
  ],
}
