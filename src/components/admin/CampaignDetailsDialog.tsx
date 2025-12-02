import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  MarketingCampaign,
  CampaignDeliveryLog
} from '@/lib/types'
import { getCampaignStatusColor, getCampaignTypeLabel } from '@/lib/marketing-campaigns'
import {
  CalendarBlank,
  ChatCircleDots,
  EnvelopeSimple,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  PaperPlaneTilt
} from '@phosphor-icons/react'

interface CampaignDetailsDialogProps {
  open: boolean
  onClose: () => void
  campaign: MarketingCampaign | null
  deliveryLogs: CampaignDeliveryLog[]
}

export function CampaignDetailsDialog({
  open,
  onClose,
  campaign,
  deliveryLogs
}: CampaignDetailsDialogProps) {
  if (!campaign) return null

  const smsLogs = deliveryLogs.filter(l => l.channel === 'sms')
  const emailLogs = deliveryLogs.filter(l => l.channel === 'email')
  const sentLogs = deliveryLogs.filter(l => l.status === 'sent' || l.status === 'delivered')
  const failedLogs = deliveryLogs.filter(l => l.status === 'failed')
  const successRate = deliveryLogs.length > 0 
    ? ((sentLogs.length / deliveryLogs.length) * 100).toFixed(1) 
    : '0'

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>{campaign.name}</DialogTitle>
            <Badge variant="outline" className={getCampaignStatusColor(campaign.status)}>
              {campaign.status}
            </Badge>
            <Badge variant="outline">
              {getCampaignTypeLabel(campaign.type)}
            </Badge>
          </div>
          <DialogDescription>
            {campaign.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recipients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{campaign.estimatedAudience}</div>
                <p className="text-xs text-muted-foreground">
                  Estimated audience
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sent</CardTitle>
                <PaperPlaneTilt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sentLogs.length}</div>
                <p className="text-xs text-muted-foreground">
                  Successfully delivered
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{successRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {failedLogs.length} failed
                </p>
              </CardContent>
            </Card>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Campaign Details</h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Delivery Channel</p>
                <div className="flex items-center gap-2 mt-1">
                  {campaign.deliveryChannel === 'sms' && (
                    <>
                      <ChatCircleDots size={16} className="text-primary" />
                      <span>SMS Only</span>
                    </>
                  )}
                  {campaign.deliveryChannel === 'email' && (
                    <>
                      <EnvelopeSimple size={16} className="text-primary" />
                      <span>Email Only</span>
                    </>
                  )}
                  {campaign.deliveryChannel === 'both' && (
                    <>
                      <ChatCircleDots size={16} className="text-primary" />
                      <EnvelopeSimple size={16} className="text-primary" />
                      <span>Both SMS & Email</span>
                    </>
                  )}
                </div>
              </div>

              <div>
                <p className="text-muted-foreground">Audience Type</p>
                <p className="mt-1 capitalize">{campaign.audienceType.replace('_', ' ')}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Scheduled Date & Time</p>
                <div className="flex items-center gap-1 mt-1">
                  <CalendarBlank size={16} />
                  <span>
                    {new Date(campaign.scheduledDate).toLocaleDateString()} at {campaign.scheduledTime}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-muted-foreground">Created</p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock size={16} />
                  <span>{new Date(campaign.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {campaign.deliveredAt && (
              <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                <div className="flex items-center gap-2 text-success-foreground">
                  <CheckCircle size={20} weight="fill" />
                  <div>
                    <p className="font-semibold">Campaign Delivered</p>
                    <p className="text-sm">{new Date(campaign.deliveredAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Message Content</h3>

            <Tabs defaultValue={campaign.content.smsMessage ? 'sms' : 'email'}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="sms" disabled={!campaign.content.smsMessage}>
                  SMS Message
                </TabsTrigger>
                <TabsTrigger value="email" disabled={!campaign.content.emailSubject}>
                  Email Message
                </TabsTrigger>
              </TabsList>

              {campaign.content.smsMessage && (
                <TabsContent value="sms">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">SMS Message</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="whitespace-pre-wrap">{campaign.content.smsMessage}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {campaign.content.smsMessage.length} characters
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {campaign.content.emailSubject && (
                <TabsContent value="email">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Email Subject</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-medium">{campaign.content.emailSubject}</p>
                    </CardContent>
                  </Card>

                  <Card className="mt-4">
                    <CardHeader>
                      <CardTitle className="text-sm">Email Body</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="whitespace-pre-wrap">{campaign.content.emailBody}</p>
                    </CardContent>
                  </Card>
                </TabsContent>
              )}
            </Tabs>
          </div>

          {deliveryLogs.length > 0 && (
            <>
              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Delivery Logs</h3>

                <Tabs defaultValue="all">
                  <TabsList>
                    <TabsTrigger value="all">
                      All ({deliveryLogs.length})
                    </TabsTrigger>
                    <TabsTrigger value="sms">
                      SMS ({smsLogs.length})
                    </TabsTrigger>
                    <TabsTrigger value="email">
                      Email ({emailLogs.length})
                    </TabsTrigger>
                    <TabsTrigger value="failed">
                      Failed ({failedLogs.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="all" className="space-y-2 max-h-[300px] overflow-y-auto">
                    {deliveryLogs.map(log => (
                      <DeliveryLogItem key={log.id} log={log} />
                    ))}
                  </TabsContent>

                  <TabsContent value="sms" className="space-y-2 max-h-[300px] overflow-y-auto">
                    {smsLogs.map(log => (
                      <DeliveryLogItem key={log.id} log={log} />
                    ))}
                  </TabsContent>

                  <TabsContent value="email" className="space-y-2 max-h-[300px] overflow-y-auto">
                    {emailLogs.map(log => (
                      <DeliveryLogItem key={log.id} log={log} />
                    ))}
                  </TabsContent>

                  <TabsContent value="failed" className="space-y-2 max-h-[300px] overflow-y-auto">
                    {failedLogs.map(log => (
                      <DeliveryLogItem key={log.id} log={log} />
                    ))}
                  </TabsContent>
                </Tabs>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DeliveryLogItem({ log }: { log: CampaignDeliveryLog }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className="font-medium">{log.userName}</p>
              <Badge variant="outline" className="capitalize">
                {log.channel}
              </Badge>
              {log.status === 'sent' || log.status === 'delivered' ? (
                <CheckCircle size={16} className="text-success" weight="fill" />
              ) : log.status === 'failed' ? (
                <XCircle size={16} className="text-destructive" weight="fill" />
              ) : (
                <Clock size={16} className="text-warning" />
              )}
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>{log.userEmail}</p>
              {log.userPhone && <p>{log.userPhone}</p>}
              {log.error && (
                <p className="text-destructive mt-2">Error: {log.error}</p>
              )}
              {log.sentAt && (
                <p className="text-xs mt-2">Sent: {new Date(log.sentAt).toLocaleString()}</p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
