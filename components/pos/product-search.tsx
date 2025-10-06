"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Search, Scan } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "framer-motion"
import { BarcodeScanner } from "./barcode-scanner"

interface ProductSearchProps {
  onProductSelect: (product: any) => void
}

export function ProductSearch({ onProductSelect }: ProductSearchProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [isScannerOpen, setIsScannerOpen] = useState(false)

  const { data: products, isLoading } = useQuery({
    queryKey: ["product-search", searchTerm],
    queryFn: async () => {
      if (!searchTerm.trim()) return []
      const response = await fetch(`/api/products?search=${searchTerm}&limit=10`)
      if (!response.ok) throw new Error("Failed to search products")
      const data = await response.json()
      return data.products
    },
    enabled: searchTerm.length > 2,
  })

  useEffect(() => {
    setIsOpen(searchTerm.length > 2 && products?.length > 0)
  }, [searchTerm, products])

  const handleProductSelect = (product: any) => {
    onProductSelect(product)
    setSearchTerm("")
    setIsOpen(false)
  }

  const handleBarcodeScanner = () => {
    setIsScannerOpen(true)
  }
  
  const handleBarcodeDetected = (barcode: string) => {
    setSearchTerm(barcode)
    setIsScannerOpen(false)
  }

  return (
    <div className="relative">
      <div className="flex space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search products by name, brand, or scan barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 text-lg h-12"
            autoComplete="off"
          />
        </div>
        <Button variant="outline" size="lg" onClick={handleBarcodeScanner}>
          <Scan className="h-4 w-4" />
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 z-50 mt-1"
          >
            <Card className="shadow-lg border-2">
              <CardContent className="p-0">
                <div className="max-h-80 overflow-auto">
                  {isLoading ? (
                    <div className="p-4 text-center text-muted-foreground">Searching...</div>
                  ) : (
                    products?.map((product: any, index: number) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 hover:bg-accent cursor-pointer border-b border-border last:border-b-0"
                        onClick={() => handleProductSelect(product)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {product.brand} • {product.strength}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              Stock: {product.currentStock} units
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-lg">${product.sellingPrice.toFixed(2)}</div>
                            <div className="flex space-x-1 mt-1">
                              {product.requiresPrescription && (
                                <Badge variant="secondary" className="text-xs">
                                  Rx
                                </Badge>
                              )}
                              {product.isControlledDrug && (
                                <Badge variant="destructive" className="text-xs">
                                  Controlled
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Barcode Scanner */}
      <BarcodeScanner
        open={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onBarcodeDetected={handleBarcodeDetected}
      />
    </div>
  )
}
