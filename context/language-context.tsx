"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { logger } from "@/lib/logger"

export type Language = "en" | "es" | "fr" | "de" | "ar"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: Record<string, string>) => string
  isLoading: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")
  const [translations, setTranslations] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    // Load translations for the selected language
    const loadTranslations = async () => {
      try {
        setIsLoading(true)
        // In a real implementation, this would load from actual files
        // For now, we'll use a simple switch case for demo purposes
        let translationData: Record<string, string> = {}
        
        switch (language) {
          case "en":
            translationData = await import("@/locales/en").then(m => m.default)
            break
          case "es":
            translationData = await import("@/locales/es").then(m => m.default)
            break
          case "fr":
            translationData = await import("@/locales/fr").then(m => m.default)
            break
          case "de":
            translationData = await import("@/locales/de").then(m => m.default)
            break
          case "ar":
            translationData = await import("@/locales/ar").then(m => m.default)
            break
          default:
            translationData = await import("@/locales/en").then(m => m.default)
        }
        
        setTranslations(translationData)
      } catch (error) {
        logger.error("Failed to load translations", { 
          module: "language",
          metadata: { language, error }
        })
        // Fallback to empty translations
        setTranslations({})
      } finally {
        setIsLoading(false)
      }
    }
    
    loadTranslations()
    
    // Store language preference
    if (typeof window !== "undefined") {
      localStorage.setItem("preferred_language", language)
    }
  }, [language])
  
  // Initialize from localStorage if available
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLanguage = localStorage.getItem("preferred_language") as Language
      if (savedLanguage && ["en", "es", "fr", "de", "ar"].includes(savedLanguage)) {
        setLanguage(savedLanguage)
      }
    }
  }, [])
  
  const t = (key: string, params?: Record<string, string>): string => {
    let text = translations[key] || key
    
    // Replace parameters if provided
    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        text = text.replace(new RegExp(`{{${param}}}`, 'g'), value)
      })
    }
    
    return text
  }
  
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLoading }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
