"use client"

import React, { useRef, useEffect } from "react"
import { logger } from "./logger"

/**
 * Print options interface
 */
export interface PrintOptions {
  title?: string
  showDate?: boolean
  showPageNumbers?: boolean
  orientation?: "portrait" | "landscape"
  paperSize?: "a4" | "letter" | "legal"
  margins?: string
  header?: React.ReactNode
  footer?: React.ReactNode
  onBeforePrint?: () => void
  onAfterPrint?: () => void
}

/**
 * Default print options
 */
const defaultPrintOptions: PrintOptions = {
  title: "Print Document",
  showDate: true,
  showPageNumbers: true,
  orientation: "portrait",
  paperSize: "a4",
  margins: "1cm",
}

/**
 * Print a React component
 * @param content React component to print
 * @param options Print options
 */
export function printComponent(
  content: React.ReactNode,
  options: PrintOptions = {}
): void {
  if (typeof window === "undefined") {
    logger.error("Cannot print outside of browser context", { module: "print" })
    return
  }
  
  const mergedOptions = { ...defaultPrintOptions, ...options }
  
  try {
    // Create iframe for printing
    const iframe = document.createElement("iframe")
    iframe.style.position = "fixed"
    iframe.style.right = "0"
    iframe.style.bottom = "0"
    iframe.style.width = "0"
    iframe.style.height = "0"
    iframe.style.border = "0"
    
    document.body.appendChild(iframe)
    
    iframe.onload = () => {
      if (!iframe.contentWindow) {
        logger.error("Print iframe contentWindow is null", { module: "print" })
        return
      }
      
      const doc = iframe.contentWindow.document
      
      // Add print styles
      const style = doc.createElement("style")
      style.textContent = `
        @page {
          size: ${mergedOptions.paperSize} ${mergedOptions.orientation};
          margin: ${mergedOptions.margins};
        }
        body {
          font-family: Arial, sans-serif;
          padding: 0;
          margin: 0;
        }
        .print-header {
          text-align: center;
          padding-bottom: 10px;
          border-bottom: 1px solid #ccc;
          margin-bottom: 20px;
        }
        .print-footer {
          text-align: center;
          padding-top: 10px;
          border-top: 1px solid #ccc;
          margin-top: 20px;
          position: fixed;
          bottom: 0;
          width: 100%;
        }
        .print-date {
          text-align: right;
          font-size: 12px;
          color: #666;
        }
        .print-page-number {
          text-align: center;
          font-size: 12px;
          color: #666;
        }
        .print-page-number:before {
          content: "Page ";
        }
        .print-page-number:after {
          content: "";
        }
        @media print {
          .no-print {
            display: none !important;
          }
        }
      `
      
      // Set document title
      doc.title = mergedOptions.title || "Print Document"
      
      // Create document structure
      doc.body.innerHTML = `
        <div class="print-container">
          <div class="print-header" id="print-header"></div>
          <div class="print-content" id="print-content"></div>
          <div class="print-footer" id="print-footer"></div>
        </div>
      `
      
      // Render header
      const headerElement = doc.getElementById("print-header")
      if (headerElement) {
        if (mergedOptions.header) {
          // If custom header is provided
          const headerContainer = doc.createElement("div")
          iframe.contentWindow.ReactDOM.render(
            mergedOptions.header as React.ReactElement,
            headerContainer
          )
          headerElement.appendChild(headerContainer)
        } else {
          // Default header
          headerElement.innerHTML = `
            <h1>${mergedOptions.title}</h1>
            ${mergedOptions.showDate ? `<div class="print-date">${new Date().toLocaleDateString()}</div>` : ""}
          `
        }
      }
      
      // Render content
      const contentElement = doc.getElementById("print-content")
      if (contentElement) {
        const contentContainer = doc.createElement("div")
        iframe.contentWindow.ReactDOM.render(
          content as React.ReactElement,
          contentContainer
        )
        contentElement.appendChild(contentContainer)
      }
      
      // Render footer
      const footerElement = doc.getElementById("print-footer")
      if (footerElement) {
        if (mergedOptions.footer) {
          // If custom footer is provided
          const footerContainer = doc.createElement("div")
          iframe.contentWindow.ReactDOM.render(
            mergedOptions.footer as React.ReactElement,
            footerContainer
          )
          footerElement.appendChild(footerContainer)
        } else if (mergedOptions.showPageNumbers) {
          // Default footer with page numbers
          footerElement.innerHTML = `
            <div class="print-page-number"></div>
          `
        }
      }
      
      // Call before print callback
      if (mergedOptions.onBeforePrint) {
        mergedOptions.onBeforePrint()
      }
      
      // Print the document
      setTimeout(() => {
        iframe.contentWindow?.print()
        
        // Call after print callback
        if (mergedOptions.onAfterPrint) {
          mergedOptions.onAfterPrint()
        }
        
        // Clean up
        setTimeout(() => {
          document.body.removeChild(iframe)
        }, 100)
      }, 500)
    }
  } catch (error) {
    logger.error("Failed to print component", {
      module: "print",
      metadata: { error }
    })
    throw new Error("Failed to print component")
  }
}

/**
 * React hook for printing a component
 * @param options Print options
 * @returns Object with print function and ref to attach to the component
 */
export function usePrint<T extends HTMLElement>(
  options: PrintOptions = {}
): {
  printRef: React.RefObject<T>
  handlePrint: () => void
} {
  const printRef = useRef<T>(null)
  
  const handlePrint = () => {
    if (!printRef.current) {
      logger.warn("Print ref is null", { module: "print" })
      return
    }
    
    try {
      printComponent(printRef.current.cloneNode(true), options)
    } catch (error) {
      logger.error("Failed to print from ref", {
        module: "print",
        metadata: { error }
      })
    }
  }
  
  return { printRef, handlePrint }
}

/**
 * Print button component
 */
export function PrintButton({
  content,
  options = {},
  children,
  className,
  ...props
}: {
  content: React.ReactNode
  options?: PrintOptions
  children?: React.ReactNode
  className?: string
  [key: string]: any
}) {
  const handleClick = () => {
    printComponent(content, options)
  }
  
  return (
    <button
      onClick={handleClick}
      className={`print-button ${className || ""}`}
      {...props}
    >
      {children || "Print"}
    </button>
  )
}
