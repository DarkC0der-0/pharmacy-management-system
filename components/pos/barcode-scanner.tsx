"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import { Scan, X, Camera, CameraOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface BarcodeScannerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBarcodeDetected: (barcode: string) => void
}

export function BarcodeScanner({ open, onOpenChange, onBarcodeDetected }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hasCamera, setHasCamera] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Check if camera is available
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      navigator.mediaDevices?.enumerateDevices()
        .then(devices => {
          const videoDevices = devices.filter(device => device.kind === 'videoinput')
          setHasCamera(videoDevices.length > 0)
        })
        .catch(err => {
          console.error("Error checking camera availability:", err)
          setHasCamera(false)
        })
    }
  }, [])
  
  // Start camera when dialog opens
  useEffect(() => {
    if (open && hasCamera) {
      startCamera()
    } else {
      stopCamera()
    }
    
    return () => {
      stopCamera()
    }
  }, [open, hasCamera])
  
  const startCamera = async () => {
    try {
      setError(null)
      const constraints = {
        video: { 
          facingMode: 'environment', // Prefer back camera
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
        setScanning(true)
        startScanning()
      }
    } catch (err) {
      console.error("Error starting camera:", err)
      setError("Could not access camera. Please check permissions.")
      setCameraActive(false)
    }
  }
  
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    setCameraActive(false)
    setScanning(false)
  }
  
  const startScanning = () => {
    // In a real implementation, this would use a barcode scanning library
    // like QuaggaJS, ZXing, or a commercial SDK
    
    // For demo purposes, we'll simulate finding a barcode after a delay
    setTimeout(() => {
      if (scanning) {
        // Generate a random barcode for demonstration
        const mockBarcodes = [
          "5901234123457", // EAN-13 format
          "0123456789012", // UPC-A format
          "9781234567897", // ISBN format
          "0012345678905", // Common pharmaceutical barcode
          "5000168124792"  // Another common product barcode
        ]
        
        const randomBarcode = mockBarcodes[Math.floor(Math.random() * mockBarcodes.length)]
        
        // Simulate scanning the barcode from the video feed
        if (canvasRef.current && videoRef.current) {
          const canvas = canvasRef.current
          const context = canvas.getContext('2d')
          
          if (context) {
            // Draw the current video frame to the canvas
            context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
            
            // Draw a "detection" rectangle
            context.strokeStyle = '#00FF00'
            context.lineWidth = 3
            
            const centerX = canvas.width / 2
            const centerY = canvas.height / 2
            const rectWidth = 200
            const rectHeight = 100
            
            context.strokeRect(
              centerX - rectWidth / 2,
              centerY - rectHeight / 2,
              rectWidth,
              rectHeight
            )
            
            // Simulate successful scan
            onBarcodeDetected(randomBarcode)
            setScanning(false)
            onOpenChange(false)
          }
        }
      }
    }, 2000) // Simulate 2 second scan time
  }
  
  const toggleCamera = () => {
    if (cameraActive) {
      stopCamera()
    } else {
      startCamera()
    }
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Barcode Scanner
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {!hasCamera ? (
            <div className="p-8 text-center">
              <CameraOff className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No camera detected on your device.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Please try using a device with a camera or enter the barcode manually.
              </p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <CameraOff className="h-12 w-12 mx-auto text-destructive mb-4" />
              <p className="text-destructive">{error}</p>
              <Button onClick={startCamera} className="mt-4">
                Try Again
              </Button>
            </div>
          ) : (
            <div className="relative">
              <div className="aspect-video bg-black rounded-md overflow-hidden relative">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                
                {scanning && (
                  <motion.div 
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.div 
                      className="w-64 h-1 bg-primary rounded-full"
                      animate={{ 
                        y: [-50, 50, -50],
                        opacity: [0.8, 1, 0.8]
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  </motion.div>
                )}
                
                <canvas 
                  ref={canvasRef} 
                  width={1280} 
                  height={720} 
                  className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
                />
              </div>
              
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="rounded-full h-10 w-10 p-0"
                  onClick={toggleCamera}
                >
                  {cameraActive ? <CameraOff className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          )}
          
          <div className="text-center text-sm text-muted-foreground">
            {scanning ? (
              <p>Position the barcode within the scanner area</p>
            ) : (
              <p>Tap the camera button to start scanning</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
