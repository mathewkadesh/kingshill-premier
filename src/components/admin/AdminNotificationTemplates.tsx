import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { format } from 'date-fns'
import { 
  ChatCircleText, 
  EnvelopeSimple, 
  Eye, 
  DeviceMobile,
  PencilSimple,
  FloppyDisk,
  X
} from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { 
  NotificationTemplate, 
  NotificationEventType,
  DEFAULT_NOTIFICATION_TEMPLATES 
} from '@/lib/types'
import { toast } from 'sonner'

export function AdminNotificationTemplates() {
  const [templates, setTemplates] = useKV<Record<NotificationEventType, NotificationTemplate>>(
    'notification-templates',
    DEFAULT_NOTIFICATION_TEMPLATES
  )
  const [selectedEvent, setSelectedEvent] = useState<NotificationEventType | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [previewMode, setPreviewMode] = useState<'sms' | 'email'>('sms')
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null)

  const eventLabels: Record<NotificationEventType, { label: string; description: string; color: string }> = {
    order_placed: { 
      label: 'Order Placed', 
      description: 'Sent when customer places an order',
      color: 'bg-blue-500'
    },
    order_preparing: { 
      label: 'Order Preparing', 
      description: 'Sent when order preparation begins',
      color: 'bg-yellow-500'
    },
    order_ready: { 
      label: 'Ready to Collect', 
      description: 'Sent when order is ready for collection',
      color: 'bg-green-500'
    },
    order_collected: { 
      label: 'Order Collected', 
      description: 'Sent after customer collects order',
      color: 'bg-purple-500'
    },
    order_cancelled: { 
      label: 'Order Cancelled', 
      description: 'Sent when order is cancelled',
      color: 'bg-red-500'
    }
  }

  const sampleData = {
    customerName: 'John Smith',
    orderNumber: 'KH-2024-001',
    collectionDate: format(new Date(), 'd MMMM yyyy'),
    collectionTime: '2:00 PM - 3:00 PM',
    total: '45.50',
    cancellationReason: 'Some products are not available',
    unavailableProducts: 'Unavailable items: Coca Cola 2L (2), Fresh Milk (1). '
  }

  const replaceVariables = (template: string, data: typeof sampleData) => {
    return template
      .replace(/\{\{customerName\}\}/g, data.customerName)
      .replace(/\{\{orderNumber\}\}/g, data.orderNumber)
      .replace(/\{\{collectionDate\}\}/g, data.collectionDate)
      .replace(/\{\{collectionTime\}\}/g, data.collectionTime)
      .replace(/\{\{total\}\}/g, data.total)
      .replace(/\{\{cancellationReason\}\}/g, data.cancellationReason)
      .replace(/\{\{unavailableProducts\}\}/g, data.unavailableProducts)
  }

  const handleEdit = (eventType: NotificationEventType) => {
    const template = templates?.[eventType] || DEFAULT_NOTIFICATION_TEMPLATES[eventType]
    setEditingTemplate({ ...template })
    setSelectedEvent(eventType)
    setIsEditing(true)
  }

  const handleSave = () => {
    if (!editingTemplate || !selectedEvent) return

    setTemplates((current = DEFAULT_NOTIFICATION_TEMPLATES) => ({
      ...current,
      [selectedEvent]: {
        ...editingTemplate,
        updatedAt: new Date().toISOString()
      }
    }))

    toast.success('Template saved successfully')
    setIsEditing(false)
    setEditingTemplate(null)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditingTemplate(null)
  }

  const handlePreview = (eventType: NotificationEventType) => {
    setSelectedEvent(eventType)
    setIsEditing(false)
  }

  const handleResetToDefault = () => {
    if (!selectedEvent) return

    setTemplates((current = DEFAULT_NOTIFICATION_TEMPLATES) => ({
      ...current,
      [selectedEvent]: DEFAULT_NOTIFICATION_TEMPLATES[selectedEvent]
    }))

    toast.success('Template reset to default')
    setIsEditing(false)
    setEditingTemplate(null)
  }

  if (isEditing && editingTemplate && selectedEvent) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Edit Template</h2>
            <p className="text-muted-foreground">
              {eventLabels[selectedEvent].label} - {eventLabels[selectedEvent].description}
            </p>
          </div>
          <Button variant="outline" onClick={handleCancel}>
            <X size={20} className="mr-2" />
            Cancel
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available Variables</CardTitle>
            <CardDescription>
              Use these placeholders in your templates. They will be replaced with actual data when sent.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Badge variant="outline" className="justify-center py-2">
                {'{{customerName}}'}
              </Badge>
              <Badge variant="outline" className="justify-center py-2">
                {'{{orderNumber}}'}
              </Badge>
              <Badge variant="outline" className="justify-center py-2">
                {'{{collectionDate}}'}
              </Badge>
              <Badge variant="outline" className="justify-center py-2">
                {'{{collectionTime}}'}
              </Badge>
              <Badge variant="outline" className="justify-center py-2">
                {'{{total}}'}
              </Badge>
              {selectedEvent === 'order_cancelled' && (
                <>
                  <Badge variant="outline" className="justify-center py-2 bg-destructive/10">
                    {'{{cancellationReason}}'}
                  </Badge>
                  <Badge variant="outline" className="justify-center py-2 bg-destructive/10">
                    {'{{unavailableProducts}}'}
                  </Badge>
                </>
              )}
            </div>
            {selectedEvent === 'order_cancelled' && (
              <p className="text-xs text-muted-foreground mt-3">
                <strong>Note:</strong> The cancellation variables (highlighted) are only available for cancelled orders.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PencilSimple size={20} />
                Edit Templates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Email Subject</Label>
                <Input
                  id="subject"
                  value={editingTemplate.subject || ''}
                  onChange={(e) => setEditingTemplate({
                    ...editingTemplate,
                    subject: e.target.value
                  })}
                  placeholder="Enter email subject..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sms-template">SMS Template</Label>
                <Textarea
                  id="sms-template"
                  value={editingTemplate.smsTemplate}
                  onChange={(e) => setEditingTemplate({
                    ...editingTemplate,
                    smsTemplate: e.target.value
                  })}
                  rows={6}
                  placeholder="Enter SMS template..."
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Character count: {editingTemplate.smsTemplate.length} (SMS best under 160 characters)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-template">Email Template (HTML)</Label>
                <Textarea
                  id="email-template"
                  value={editingTemplate.emailTemplate || ''}
                  onChange={(e) => setEditingTemplate({
                    ...editingTemplate,
                    emailTemplate: e.target.value
                  })}
                  rows={10}
                  placeholder="Enter email HTML template..."
                  className="font-mono text-sm"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} className="flex-1">
                  <FloppyDisk size={20} className="mr-2" />
                  Save Template
                </Button>
                <Button variant="outline" onClick={handleResetToDefault}>
                  Reset to Default
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye size={20} />
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={previewMode} onValueChange={(v) => setPreviewMode(v as 'sms' | 'email')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="sms">
                      <DeviceMobile size={16} className="mr-2" />
                      SMS
                    </TabsTrigger>
                    <TabsTrigger value="email">
                      <EnvelopeSimple size={16} className="mr-2" />
                      Email
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="sms" className="mt-4">
                    <div className="bg-muted rounded-lg p-4">
                      <div className="bg-primary text-primary-foreground rounded-2xl rounded-bl-none p-4 max-w-[85%]">
                        <p className="text-sm whitespace-pre-wrap">
                          {replaceVariables(editingTemplate.smsTemplate, sampleData)}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Preview with sample data
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="email" className="mt-4">
                    <div className="border rounded-lg overflow-hidden">
                      <div className="bg-muted px-4 py-2 border-b">
                        <p className="text-sm font-medium">
                          Subject: {replaceVariables(editingTemplate.subject || '', sampleData)}
                        </p>
                      </div>
                      <div 
                        className="p-4 bg-card min-h-[200px]"
                        dangerouslySetInnerHTML={{ 
                          __html: replaceVariables(editingTemplate.emailTemplate || '<p>No email template defined</p>', sampleData) 
                        }}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-900">
                    <strong>Sample Data Used:</strong>
                  </p>
                  <ul className="text-xs text-blue-800 mt-2 space-y-1">
                    <li>Customer: {sampleData.customerName}</li>
                    <li>Order: {sampleData.orderNumber}</li>
                    <li>Collection: {sampleData.collectionDate} at {sampleData.collectionTime}</li>
                    <li>Total: £{sampleData.total}</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (selectedEvent && !isEditing) {
    const template = templates?.[selectedEvent] || DEFAULT_NOTIFICATION_TEMPLATES[selectedEvent]
    
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Template Preview</h2>
            <p className="text-muted-foreground">
              {eventLabels[selectedEvent].label} - {eventLabels[selectedEvent].description}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setSelectedEvent(null)}>
              <X size={20} className="mr-2" />
              Back
            </Button>
            <Button onClick={() => handleEdit(selectedEvent)}>
              <PencilSimple size={20} className="mr-2" />
              Edit Template
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DeviceMobile size={20} />
                SMS Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-lg p-4">
                <div className="bg-primary text-primary-foreground rounded-2xl rounded-bl-none p-4 max-w-[85%]">
                  <p className="text-sm whitespace-pre-wrap">
                    {replaceVariables(template.smsTemplate, sampleData)}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {template.smsTemplate.length} characters
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <EnvelopeSimple size={20} />
                Email Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted px-4 py-2 border-b">
                  <p className="text-sm font-medium">
                    Subject: {replaceVariables(template.subject || '', sampleData)}
                  </p>
                </div>
                <div 
                  className="p-4 bg-card min-h-[200px]"
                  dangerouslySetInnerHTML={{ 
                    __html: replaceVariables(template.emailTemplate || '<p>No email template defined</p>', sampleData) 
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Raw Templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>SMS Template</Label>
              <div className="bg-muted p-3 rounded-lg font-mono text-sm">
                {template.smsTemplate}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email Template</Label>
              <div className="bg-muted p-3 rounded-lg font-mono text-sm overflow-x-auto">
                {template.emailTemplate || 'Not defined'}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Notification Templates</h2>
        <p className="text-muted-foreground">
          Customize SMS and email templates sent to customers at different order stages
        </p>
      </div>

      <div className="grid gap-4">
        {(Object.keys(eventLabels) as NotificationEventType[]).map((eventType) => {
          const info = eventLabels[eventType]
          const template = templates?.[eventType] || DEFAULT_NOTIFICATION_TEMPLATES[eventType]
          
          return (
            <Card key={eventType} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`w-3 h-3 rounded-full ${info.color} mt-1.5`} />
                    <div>
                      <CardTitle>{info.label}</CardTitle>
                      <CardDescription className="mt-1">
                        {info.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={template.isActive ? 'default' : 'secondary'}>
                    {template.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  <ChatCircleText size={16} className="text-muted-foreground" />
                  <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
                    {template.smsTemplate.substring(0, 100)}...
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handlePreview(eventType)}
                  >
                    <Eye size={16} className="mr-2" />
                    Preview
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => handleEdit(eventType)}
                  >
                    <PencilSimple size={16} className="mr-2" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="bg-muted">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> Changes to templates will apply to all future notifications. 
            Existing notifications will not be affected.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
