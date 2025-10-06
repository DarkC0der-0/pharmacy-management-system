'use client'

import { useState } from 'react'
import { FileUploader } from './file-uploader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { FileText, Image as ImageIcon } from 'lucide-react'

interface PrescriptionUploaderProps {
  prescriptionId?: string
  patientId?: string
  onUploadComplete?: (files: any[]) => void
}

export function PrescriptionUploader({
  prescriptionId,
  patientId,
  onUploadComplete,
}: PrescriptionUploaderProps) {
  const { toast } = useToast()
  const [prescriptionNumber, setPrescriptionNumber] = useState('')
  const [doctorName, setDoctorName] = useState('')

  const handleUploadComplete = (results: any[]) => {
    // Link files to prescription
    const filesWithMetadata = results.map(file => ({
      ...file,
      prescription_id: prescriptionId,
      prescription_number: prescriptionNumber,
      patient_id: patientId,
      doctor_name: doctorName,
    }))

    toast({
      title: 'Prescription Uploaded',
      description: `${results.length} file(s) uploaded and linked to prescription`,
    })

    onUploadComplete?.(filesWithMetadata)
  }

  return (
    <div className="space-y-4">
      {/* Metadata Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Prescription Details
          </CardTitle>
          <CardDescription>
            Enter prescription information before uploading
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="prescriptionNumber">Prescription Number</Label>
              <Input
                id="prescriptionNumber"
                placeholder="RX-2024-001"
                value={prescriptionNumber}
                onChange={(e) => setPrescriptionNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctorName">Doctor Name</Label>
              <Input
                id="doctorName"
                placeholder="Dr. Smith"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* File Uploader */}
      <FileUploader
        maxSize={20 * 1024 * 1024} // 20MB for prescriptions
        maxFiles={5}
        allowedTypes={['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']}
        allowedExtensions={['jpg', 'jpeg', 'png', 'pdf']}
        onUploadComplete={handleUploadComplete}
        autoUpload={true}
      />

      {/* Instructions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <ImageIcon className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-1">Upload Guidelines:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Accepted formats: JPG, PNG, PDF</li>
                <li>Maximum file size: 20MB</li>
                <li>Ensure prescription is clearly visible</li>
                <li>Include doctor's signature and stamp</li>
                <li>Multiple pages can be uploaded separately</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
