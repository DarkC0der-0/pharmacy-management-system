"use client"

import { useState, useEffect } from "react"

/**
 * Custom hook to check if a media query matches
 * @param query Media query string (e.g., "(min-width: 768px)")
 * @returns Boolean indicating if the media query matches
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)
  
  useEffect(() => {
    // Check for SSR
    if (typeof window === "undefined") return
    
    const media = window.matchMedia(query)
    
    // Set initial value
    setMatches(media.matches)
    
    // Define listener
    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches)
    }
    
    // Add listener
    media.addEventListener("change", listener)
    
    // Clean up
    return () => {
      media.removeEventListener("change", listener)
    }
  }, [query])
  
  return matches
}

/**
 * Predefined breakpoints for common screen sizes
 */
export const breakpoints = {
  sm: "(min-width: 640px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 1024px)",
  xl: "(min-width: 1280px)",
  "2xl": "(min-width: 1536px)",
  mobile: "(max-width: 639px)",
  tablet: "(min-width: 640px) and (max-width: 1023px)",
  desktop: "(min-width: 1024px)",
  portrait: "(orientation: portrait)",
  landscape: "(orientation: landscape)",
  dark: "(prefers-color-scheme: dark)",
  light: "(prefers-color-scheme: light)",
  motion: "(prefers-reduced-motion: no-preference)",
  noMotion: "(prefers-reduced-motion: reduce)",
}

/**
 * Custom hook to check if the screen is mobile size
 * @returns Boolean indicating if the screen is mobile size
 */
export function useMobileScreen(): boolean {
  return useMediaQuery(breakpoints.mobile)
}

/**
 * Custom hook to check if the screen is tablet size
 * @returns Boolean indicating if the screen is tablet size
 */
export function useTabletScreen(): boolean {
  return useMediaQuery(breakpoints.tablet)
}

/**
 * Custom hook to check if the screen is desktop size
 * @returns Boolean indicating if the screen is desktop size
 */
export function useDesktopScreen(): boolean {
  return useMediaQuery(breakpoints.desktop)
}
