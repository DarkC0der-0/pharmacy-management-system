'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileText, Mail, MessageSquare, Plus, Edit, Trash2 } from 'lucide-react'

interface Template {
  id: string
  name: string
  type: 'email' | 'sms'
  subject?: string
  body: string
  variables: string[]
}

const INITIAL_TEMPLATES: Template[] = [
  {
    id: '1',
    name: 'Adherence Reminder',
    type: 'email',
    subject: 'Medication Reminder',
    body: 'Hi {patient_name}, this is a reminder to take your {medication}. You have missed {missed_doses} doses.',
    variables: ['patient_name', 'medication', 'missed_doses']
  },
  {
    id: '2',
    name: 'Prescription Ready',
    type: 'sms',
    body: 'Hi {name}, your prescription is ready for pickup at {pharmacy}.',
    variables: ['name', 'pharmacy']
  },
]

export default function NotificationTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    type: 'email' as 'email' | 'sms',
    subject: '',
    body: '',
  })

  const extractVariables = (text: string): string[] => {
    const matches = text.match(/\{([^}]+)\}/g)
    return matches ? matches.map(m => m.slice(1, -1)) : []
  }

  const handleSave = () => {
    const variables = extractVariables(formData.body)
    
    if (editingTemplate) {
      setTemplates(prev => prev.map(t => 
        t.id === editingTemplate.id 
          ? { ...editingTemplate, ...formData, variables }
          : t
      ))
      setEditingTemplate(null)
    } else {
      setTemplates(prev => [...prev, {
        id: Date.now().toString(),
        ...formData,
        variables,
      }])
      setIsCreating(false)
    }

    setFormData({ name: '', type: 'email', subject: '', body: '' })
  }

  const handleEdit = (template: Template) => {
    setEditingTemplate(template)
    setFormData({
      name: template.name,
      type: template.type,
      subject: template.subject || '',
      body: template.body,
    })
  }

  const handleDelete = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id))
  }

  const emailTemplates = templates.filter(t => t.type === 'email')
  const smsTemplates = templates.filter(t => t.type === 'sms')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileText className="w-8 h-8" />
            Notification Templates
          </h1>
          <p className="text-muted-foreground">Manage email and SMS templates</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Template
        </Button>
      </div>

      {/* Template Editor */}
      {(isCreating || editingTemplate) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingTemplate ? 'Edit Template' : 'Create Template'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Adherence Reminder"
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <select
                  className="w-full border rounded-md p-2"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'email' | 'sms' })}
                >
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
            </div>

            {formData.type === 'email' && (
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Email subject"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Message Body</Label>
              <Textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="Use {variable_name} for dynamic content"
                rows={6}
              />
              <p className="text-xs text-muted-foreground">
                Variables found: {extractVariables(formData.body).join(', ') || 'None'}
              </p>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave}>Save Template</Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreating(false)
                  setEditingTemplate(null)
                  setFormData({ name: '', type: 'email', subject: '', body: '' })
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Templates List */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({templates.length})</TabsTrigger>
          <TabsTrigger value="email">Email ({emailTemplates.length})</TabsTrigger>
          <TabsTrigger value="sms">SMS ({smsTemplates.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-4">
          {templates.map(template => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {template.type === 'email' ? <Mail className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription>{template.subject}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{template.type}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(template.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-2">{template.body}</p>
                <div className="flex gap-2 flex-wrap">
                  {template.variables.map(v => (
                    <Badge key={v} variant="outline" className="text-xs">
                      {'{' + v + '}'}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="email" className="space-y-4 mt-4">
          {emailTemplates.map(template => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <CardDescription>{template.subject}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(template.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{template.body}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="sms" className="space-y-4 mt-4">
          {smsTemplates.map(template => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(template.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{template.body}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
