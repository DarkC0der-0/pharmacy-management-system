'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { Cloud, HardDrive, CheckCircle, Settings } from 'lucide-react'

interface StorageOption {
  id: string
  name: string
  description: string
  icon: string
  connected: boolean
  capacity: string
  used: string
}

const storageOptions: StorageOption[] = [
  {
    id: 's3',
    name: 'AWS S3',
    description: 'Amazon Simple Storage Service',
    icon: '☁️',
    connected: true,
    capacity: '1 TB',
    used: '12.4 GB'
  },
  {
    id: 'gcs',
    name: 'Google Cloud Storage',
    description: 'Google Cloud Platform storage',
    icon: '🔵',
    connected: false,
    capacity: 'N/A',
    used: 'N/A'
  },
  {
    id: 'azure',
    name: 'Azure Blob Storage',
    description: 'Microsoft Azure storage',
    icon: '🔷',
    connected: false,
    capacity: 'N/A',
    used: 'N/A'
  },
  {
    id: 'local',
    name: 'Local Storage',
    description: 'Server local disk storage',
    icon: '💾',
    connected: true,
    capacity: '500 GB',
    used: '45.2 GB'
  },
]

export function StorageSelector() {
  const { toast } = useToast()
  const [selected, setSelected] = useState('s3')

  const handleSelect = (id: string) => {
    setSelected(id)
    toast({
      title: 'Storage Selected',
      description: `Backups will be stored in ${storageOptions.find(s => s.id === id)?.name}`,
    })
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {storageOptions.map(storage => (
        <Card
          key={storage.id}
          className={`cursor-pointer transition-all ${
            selected === storage.id ? 'border-primary ring-2 ring-primary' : ''
          }`}
          onClick={() => handleSelect(storage.id)}
        >
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="text-3xl">{storage.icon}</div>
                <div>
                  <CardTitle className="text-lg">{storage.name}</CardTitle>
                  <CardDescription>{storage.description}</CardDescription>
                </div>
              </div>
              {storage.connected ? (
                <Badge className="bg-green-500">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline">Not Connected</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {storage.connected && (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Capacity</p>
                    <p className="font-semibold">{storage.capacity}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Used</p>
                    <p className="font-semibold">{storage.used}</p>
                  </div>
                </div>
              )}
              <Button
                variant={storage.connected ? 'outline' : 'default'}
                size="sm"
                className="w-full"
              >
                <Settings className="w-4 h-4 mr-2" />
                {storage.connected ? 'Configure' : 'Connect'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
