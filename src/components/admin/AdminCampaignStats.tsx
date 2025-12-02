import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  ChartBar,
  CheckCircle,
  XCircle,
  PaperPlaneTilt,
  TrendUp,
  Users,
  ChatCircleDots,
  EnvelopeSimple,
  CalendarBlank
} from '@phosphor-icons/react'
import { MarketingCampaign, CampaignDeliveryLog } from '@/lib/types'
import { getCampaignStatusColor, getCampaignTypeLabel } from '@/lib/marketing-campaigns'

export function AdminCampaignStats() {
  const [campaigns] = useKV<MarketingCampaign[]>('marketing-campaigns', [])
  const [deliveryLogs] = useKV<CampaignDeliveryLog[]>('campaign-delivery-logs', [])
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'month' | 'week'>('all')

  const filteredData = useMemo(() => {
    const now = new Date()
    let startDate: Date | null = null

    if (selectedPeriod === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    } else if (selectedPeriod === 'month') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    const filteredCampaigns = startDate
      ? (campaigns || []).filter(c => new Date(c.createdAt) >= startDate!)
      : (campaigns || [])

    const campaignIds = new Set(filteredCampaigns.map(c => c.id))
    const filteredLogs = startDate
      ? (deliveryLogs || []).filter(l => 
          campaignIds.has(l.campaignId) && new Date(l.createdAt) >= startDate!
        )
      : (deliveryLogs || []).filter(l => campaignIds.has(l.campaignId))

    return { campaigns: filteredCampaigns, logs: filteredLogs }
  }, [campaigns, deliveryLogs, selectedPeriod])

  const overallStats = useMemo(() => {
    const completedCampaigns = filteredData.campaigns.filter(c => c.status === 'completed')
    const totalRecipients = completedCampaigns.reduce((sum, c) => sum + (c.actualRecipients || 0), 0)
    
    const sentLogs = filteredData.logs.filter(l => l.status === 'sent' || l.status === 'delivered')
    const failedLogs = filteredData.logs.filter(l => l.status === 'failed')
    const totalDeliveries = sentLogs.length + failedLogs.length
    
    const successRate = totalDeliveries > 0 ? (sentLogs.length / totalDeliveries) * 100 : 0
    const failureRate = totalDeliveries > 0 ? (failedLogs.length / totalDeliveries) * 100 : 0

    const smsLogs = filteredData.logs.filter(l => l.channel === 'sms')
    const emailLogs = filteredData.logs.filter(l => l.channel === 'email')
    
    const smsSent = smsLogs.filter(l => l.status === 'sent' || l.status === 'delivered').length
    const smsTotal = smsLogs.length
    const smsSuccessRate = smsTotal > 0 ? (smsSent / smsTotal) * 100 : 0

    const emailSent = emailLogs.filter(l => l.status === 'sent' || l.status === 'delivered').length
    const emailTotal = emailLogs.length
    const emailSuccessRate = emailTotal > 0 ? (emailSent / emailTotal) * 100 : 0

    return {
      totalCampaigns: filteredData.campaigns.length,
      completedCampaigns: completedCampaigns.length,
      scheduledCampaigns: filteredData.campaigns.filter(c => c.status === 'scheduled').length,
      activeCampaigns: filteredData.campaigns.filter(c => c.status === 'active').length,
      cancelledCampaigns: filteredData.campaigns.filter(c => c.status === 'cancelled').length,
      totalRecipients,
      totalDeliveries,
      successfulDeliveries: sentLogs.length,
      failedDeliveries: failedLogs.length,
      successRate,
      failureRate,
      smsDeliveries: smsTotal,
      emailDeliveries: emailTotal,
      smsSuccessRate,
      emailSuccessRate
    }
  }, [filteredData])

  const campaignPerformance = useMemo(() => {
    return filteredData.campaigns
      .filter(c => c.status === 'completed' || c.status === 'active')
      .map(campaign => {
        const campaignLogs = filteredData.logs.filter(l => l.campaignId === campaign.id)
        const sentLogs = campaignLogs.filter(l => l.status === 'sent' || l.status === 'delivered')
        const failedLogs = campaignLogs.filter(l => l.status === 'failed')
        const total = campaignLogs.length
        const successRate = total > 0 ? (sentLogs.length / total) * 100 : 0

        return {
          campaign,
          totalSent: campaignLogs.length,
          successful: sentLogs.length,
          failed: failedLogs.length,
          successRate,
          deliveredAt: campaign.deliveredAt
        }
      })
      .sort((a, b) => {
        if (!a.deliveredAt) return 1
        if (!b.deliveredAt) return -1
        return new Date(b.deliveredAt).getTime() - new Date(a.deliveredAt).getTime()
      })
  }, [filteredData])

  const typeBreakdown = useMemo(() => {
    const breakdown = new Map<string, { count: number; recipients: number }>()
    
    filteredData.campaigns.forEach(campaign => {
      const current = breakdown.get(campaign.type) || { count: 0, recipients: 0 }
      breakdown.set(campaign.type, {
        count: current.count + 1,
        recipients: current.recipients + (campaign.actualRecipients || 0)
      })
    })

    return Array.from(breakdown.entries()).map(([type, data]) => ({
      type,
      count: data.count,
      recipients: data.recipients
    }))
  }, [filteredData.campaigns])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Campaign Analytics</h2>
          <p className="text-muted-foreground mt-2">
            View delivery statistics and success rates for marketing campaigns
          </p>
        </div>
        <Tabs value={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as any)}>
          <TabsList>
            <TabsTrigger value="week">Last 7 Days</TabsTrigger>
            <TabsTrigger value="month">Last 30 Days</TabsTrigger>
            <TabsTrigger value="all">All Time</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <ChartBar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.totalCampaigns}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {overallStats.completedCampaigns} completed, {overallStats.scheduledCampaigns} scheduled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recipients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.totalRecipients.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all completed campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{overallStats.successRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {overallStats.successfulDeliveries} of {overallStats.totalDeliveries} delivered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failure Rate</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overallStats.failureRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {overallStats.failedDeliveries} failed deliveries
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Delivery Channel Performance</CardTitle>
            <CardDescription>Success rates by channel type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <ChatCircleDots size={18} className="text-primary" />
                  <span className="font-medium">SMS Messages</span>
                </div>
                <span className="text-muted-foreground">
                  {overallStats.smsSuccessRate.toFixed(1)}%
                </span>
              </div>
              <Progress value={overallStats.smsSuccessRate} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {overallStats.smsDeliveries} total SMS deliveries
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <EnvelopeSimple size={18} className="text-primary" />
                  <span className="font-medium">Email Messages</span>
                </div>
                <span className="text-muted-foreground">
                  {overallStats.emailSuccessRate.toFixed(1)}%
                </span>
              </div>
              <Progress value={overallStats.emailSuccessRate} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {overallStats.emailDeliveries} total email deliveries
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Campaign Types</CardTitle>
            <CardDescription>Distribution by campaign type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {typeBreakdown.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No campaigns created yet
                </div>
              ) : (
                typeBreakdown.map(({ type, count, recipients }) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{getCampaignTypeLabel(type as any)}</Badge>
                      <span className="text-sm text-muted-foreground">{count} campaigns</span>
                    </div>
                    <div className="text-sm font-medium">
                      {recipients.toLocaleString()} recipients
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Campaign Performance</CardTitle>
          <CardDescription>Individual campaign delivery statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaignPerformance.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No completed or active campaigns to display
              </div>
            ) : (
              campaignPerformance.map(({ campaign, totalSent, successful, failed, successRate, deliveredAt }) => (
                <Card key={campaign.id} className="border-l-4" style={{
                  borderLeftColor: successRate >= 90 ? 'hsl(var(--success))' : 
                                   successRate >= 70 ? 'hsl(var(--warning))' : 
                                   'hsl(var(--destructive))'
                }}>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{campaign.name}</h4>
                            <Badge variant="outline" className={getCampaignStatusColor(campaign.status)}>
                              {campaign.status}
                            </Badge>
                            <Badge variant="outline">
                              {getCampaignTypeLabel(campaign.type)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{campaign.description}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{successRate.toFixed(1)}%</div>
                          <p className="text-xs text-muted-foreground">Success Rate</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-2">
                          <PaperPlaneTilt size={16} className="text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {totalSent} sent
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle size={16} className="text-success" />
                          <span className="text-success">
                            {successful} delivered
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <XCircle size={16} className="text-destructive" />
                          <span className="text-destructive">
                            {failed} failed
                          </span>
                        </div>
                        {deliveredAt && (
                          <div className="flex items-center gap-2 ml-auto">
                            <CalendarBlank size={16} className="text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {new Date(deliveredAt).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Progress value={successRate} className="h-2" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{successful} successful</span>
                          <span>{totalSent} total</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1">
                          {campaign.deliveryChannel === 'sms' && (
                            <ChatCircleDots size={14} className="text-primary" />
                          )}
                          {campaign.deliveryChannel === 'email' && (
                            <EnvelopeSimple size={14} className="text-primary" />
                          )}
                          {campaign.deliveryChannel === 'both' && (
                            <>
                              <ChatCircleDots size={14} className="text-primary" />
                              <EnvelopeSimple size={14} className="text-primary" />
                            </>
                          )}
                          <span className="text-muted-foreground capitalize">
                            {campaign.deliveryChannel}
                          </span>
                        </div>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">
                          {campaign.actualRecipients || campaign.estimatedAudience} recipients
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
