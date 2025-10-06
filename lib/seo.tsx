import React from "react"
import { Metadata } from "next"
import config from "./config"

/**
 * Interface for SEO metadata
 */
export interface SeoProps {
  title?: string
  description?: string
  keywords?: string[]
  ogImage?: string
  ogType?: "website" | "article" | "profile"
  canonical?: string
  noIndex?: boolean
}

/**
 * Default SEO values
 */
const defaultSeo: SeoProps = {
  title: "Pharmacy Management System",
  description: "Complete pharmacy management solution for inventory, prescriptions, and point of sale",
  keywords: [
    "pharmacy",
    "management",
    "inventory",
    "prescriptions",
    "point of sale",
    "healthcare",
    "medicine",
  ],
  ogImage: "/images/og-image.png",
  ogType: "website",
  noIndex: false,
}

/**
 * Generate metadata for Next.js pages
 * @param props SEO properties to override defaults
 * @returns Next.js Metadata object
 */
export function generateMetadata(props?: SeoProps): Metadata {
  const seo = { ...defaultSeo, ...props }
  const title = seo.title ? `${seo.title} | ${config.app.name}` : config.app.name
  
  return {
    title,
    description: seo.description,
    keywords: seo.keywords,
    openGraph: {
      title,
      description: seo.description,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
      type: seo.ogType,
      siteName: config.app.name,
    },
    robots: seo.noIndex ? "noindex, nofollow" : "index, follow",
    ...(seo.canonical && { alternates: { canonical: seo.canonical } }),
  }
}

/**
 * React component for additional SEO elements
 * @param props SEO properties
 * @returns React component with SEO elements
 */
export function SeoHead({ 
  title, 
  description, 
  keywords, 
  ogImage, 
  ogType = "website", 
  canonical, 
  noIndex 
}: SeoProps) {
  const fullTitle = title ? `${title} | ${config.app.name}` : config.app.name
  const keywordsString = keywords?.join(", ")
  
  return (
    <>
      {canonical && <link rel="canonical" href={canonical} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={config.app.name} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      {ogImage && <meta name="twitter:image" content={ogImage} />}
      
      {/* Additional */}
      {keywordsString && <meta name="keywords" content={keywordsString} />}
    </>
  )
}
