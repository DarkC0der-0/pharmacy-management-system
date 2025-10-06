import QRCode from 'qrcode'
import JsBarcode from 'jsbarcode'
import { DOMImplementation, XMLSerializer } from 'xmldom'
import { logger } from './logger'

/**
 * Generate a QR code as a data URL
 * @param data Data to encode in the QR code
 * @param options QR code generation options
 * @returns Promise resolving to a data URL string
 */
export async function generateQRCode(
  data: string,
  options: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  } = {}
): Promise<string> {
  try {
    const qrOptions = {
      width: options.width || 200,
      margin: options.margin || 4,
      color: {
        dark: options.color?.dark || '#000000',
        light: options.color?.light || '#ffffff',
      },
      errorCorrectionLevel: options.errorCorrectionLevel || 'M',
    }

    const dataUrl = await QRCode.toDataURL(data, qrOptions)
    return dataUrl
  } catch (error) {
    logger.error('Failed to generate QR code', { module: 'barcode', metadata: { error, data } })
    throw new Error('Failed to generate QR code: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Generate a barcode as an SVG string
 * @param data Data to encode in the barcode
 * @param format Barcode format
 * @param options Barcode generation options
 * @returns SVG string
 */
export function generateBarcode(
  data: string,
  format: 'CODE128' | 'EAN13' | 'UPC' | 'EAN8' | 'CODE39' | 'ITF14' | 'MSI' | 'pharmacode' = 'CODE128',
  options: {
    width?: number;
    height?: number;
    displayValue?: boolean;
    fontSize?: number;
    margin?: number;
    background?: string;
    lineColor?: string;
  } = {}
): string {
  try {
    // Create a virtual DOM document to render the SVG
    const xmlSerializer = new XMLSerializer()
    const document = new DOMImplementation().createDocument('http://www.w3.org/1999/xhtml', 'html', null)
    const svgNode = document.createElementNS('http://www.w3.org/2000/svg', 'svg')

    // Apply JsBarcode to generate the barcode
    JsBarcode(svgNode, data, {
      format,
      width: options.width || 2,
      height: options.height || 100,
      displayValue: options.displayValue !== undefined ? options.displayValue : true,
      fontSize: options.fontSize || 20,
      margin: options.margin || 10,
      background: options.background || '#ffffff',
      lineColor: options.lineColor || '#000000',
    })

    // Convert the SVG node to a string
    const svgString = xmlSerializer.serializeToString(svgNode)
    return svgString
  } catch (error) {
    logger.error('Failed to generate barcode', { module: 'barcode', metadata: { error, data, format } })
    throw new Error('Failed to generate barcode: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Generate a product barcode based on SKU or product ID
 * @param product Product data
 * @returns SVG string
 */
export function generateProductBarcode(product: { id: string; sku?: string }): string {
  const barcodeData = product.sku || `PROD-${product.id}`
  return generateBarcode(barcodeData, 'CODE128', {
    displayValue: true,
    height: 80,
    margin: 5,
  })
}

/**
 * Generate a prescription QR code
 * @param prescription Prescription data
 * @returns Promise resolving to a data URL string
 */
export async function generatePrescriptionQRCode(prescription: {
  id: string;
  prescriptionNumber: string;
  patientId: string;
  doctorName: string;
  issueDate: Date;
}): Promise<string> {
  const qrData = JSON.stringify({
    id: prescription.id,
    number: prescription.prescriptionNumber,
    patient: prescription.patientId,
    doctor: prescription.doctorName,
    date: prescription.issueDate.toISOString(),
  })

  return generateQRCode(qrData, {
    width: 250,
    margin: 2,
    errorCorrectionLevel: 'H',
  })
}

/**
 * Generate a receipt QR code
 * @param receipt Receipt data
 * @returns Promise resolving to a data URL string
 */
export async function generateReceiptQRCode(receipt: {
  id: string;
  transactionId: string;
  total: number;
  date: Date;
  items: Array<{ id: string; quantity: number }>;
}): Promise<string> {
  const qrData = JSON.stringify({
    id: receipt.id,
    transaction: receipt.transactionId,
    total: receipt.total,
    date: receipt.date.toISOString(),
    itemCount: receipt.items.length,
  })

  return generateQRCode(qrData, {
    width: 200,
    margin: 2,
    errorCorrectionLevel: 'M',
  })
}

/**
 * Parse a barcode or QR code from an image
 * Note: This is a placeholder for server-side barcode scanning functionality
 * In a real implementation, this would use a library like zbar or similar
 * For client-side scanning, use the HTML5 Barcode Detection API or a library like quagga.js
 */
export function parseBarcode(imageData: string): Promise<string> {
  // This is a placeholder - in a real implementation, you would use a barcode scanning library
  return Promise.reject(
    'Server-side barcode scanning not implemented. Use client-side scanning with the Barcode Detection API or a library like quagga.js.'
  )
}
