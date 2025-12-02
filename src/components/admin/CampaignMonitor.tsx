import { useState, useEffect, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  PaperPlaneTilt,
  CheckCircle,
  XCircle,
  Clock,
  ChatCircleDots,
  EnvelopeSimple,
  User,
  ArrowsClockwise,
  Pause,
  Play
} from '@phosphor-icons/react'
import { MarketingCampaign, CampaignDeliveryLog } from '@/lib/types'
import { getCampaignTypeLabel } from '@/lib/marketing-campaigns'
import { motion, AnimatePresence } from 'framer-motion'

interface CampaignMonitorProps {
  campaignId?: string
  autoRefresh?: boolean
}

export function CampaignMonitor({ campaignId, autoRefresh = true }: CampaignMonitorProps) {
  const [campaigns] = useKV<MarketingCampaign[]>('marketing-campaigns', [])
  const [deliveryLogs] = useKV<CampaignDeliveryLog[]>('campaign-delivery-logs', [])
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(campaignId || null)
  const [isPaused, setIsPaused] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  useEffect(() => {
    if (!autoRefresh || isPaused) return

    const interval = setInterval(() => {
      setLastUpdate(new Date())
    }, 2000)

    return () => clearInterval(interval)
  }, [autoRefresh, isPaused])

  const activeCampaigns = useMemo(() => {
    return (campaigns || []).filter(c => c.status === 'active' || c.status === 'completed')
  }, [campaigns])

  const monitoredCampaign = useMemo(() => {
    if (!selectedCampaign) return activeCampaigns[0]
    return campaigns?.find(c => c.id === selectedCampaign)
  }, [selectedCampaign, campaigns, activeCampaigns])

  const campaignLogs = useMemo(() => {
    if (!monitoredCampaign) return []
    return (deliveryLogs || [])
      .filter(log => log.campaignId === monitoredCampaign.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [monitoredCampaign, deliveryLogs, lastUpdate])

  const stats = useMemo(() => {
    const total = campaignLogs.length
    const pending = campaignLogs.filter(l => l.status === 'pending').length
    const sent = campaignLogs.filter(l => l.status === 'sent' || l.status === 'delivered').length
    const failed = campaignLogs.filter(l => l.status === 'failed').length
    const progress = total > 0 ? ((sent + failed) / total) * 100 : 0
    const successRate = (sent + failed) > 0 ? (sent / (sent + failed)) * 100 : 0

    const smsLogs = campaignLogs.filter(l => l.channel === 'sms')
    const emailLogs = campaignLogs.filter(l => l.channel === 'email')
    const smsSent = smsLogs.filter(l => l.status === 'sent' || l.status === 'delivered').length
    const emailSent = emailLogs.filter(l => l.status === 'sent' || l.status === 'delivered').length

    const recentActivity = campaignLogs
      .filter(l => l.sentAt && new Date(l.sentAt).getTime() > Date.now() - 30000)
      .length

    return {
      total,
      pending,
      sent,
      failed,
      progress,
      successRate,
      smsTotal: smsLogs.length,
      smsSent,
      emailTotal: emailLogs.length,
      emailSent,
      recentActivity,
      isActive: pending > 0
    }
  }, [campaignLogs])

  const recentLogs = useMemo(() => {
    return campaignLogs.slice(0, 20)
  }, [campaignLogs])

  if (activeCampaigns.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <PaperPlaneTilt size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Active Campaigns</h3>
            <p className="text-sm text-muted-foreground">
              Create and send campaigns to see real-time delivery monitoring here
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!monitoredCampaign) return null

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold">Campaign Monitor</h2>
            {stats.isActive && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
                  <div className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                  Live
                </Badge>
              </motion.div>
            )}
          </div>
          <p className="text-muted-foreground">
            Real-time delivery tracking for marketing campaigns
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPaused(!isPaused)}
          >
            {isPaused ? (
              <>
                <Play size={16} className="mr-2" />
                Resume
              </>
            ) : (
              <>
                <Pause size={16} className="mr-2" />
                Pause
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLastUpdate(new Date())}
          >
            <ArrowsClockwise size={16} className="mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {activeCampaigns.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Campaign</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {activeCampaigns.map(campaign => (
                <Button
                  key={campaign.id}
                  variant={selectedCampaign === campaign.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCampaign(campaign.id)}
                >
                  {campaign.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">{monitoredCampaign.name}</CardTitle>
              <CardDescription>{monitoredCampaign.description}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {getCampaignTypeLabel(monitoredCampaign.type)}
              </Badge>
              <Badge 
                variant="outline" 
                className={monitoredCampaign.status === 'active' 
                  ? 'bg-primary/10 text-primary border-primary' 
                  : 'bg-success/10 text-success-foreground border-success'
                }
              >
                {monitoredCampaign.status}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Total Recipients</div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Delivered</div>
              <div className="text-2xl font-bold text-success">{stats.sent}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Pending</div>
              <div className="text-2xl font-bold text-warning">{stats.pending}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Failed</div>
              <div className="text-2xl font-bold text-destructive">{stats.failed}</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Delivery Progress</span>
              <span className="text-muted-foreground">{stats.progress.toFixed(1)}%</span>
            </div>
            <Progress value={stats.progress} className="h-3" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{stats.sent + stats.failed} of {stats.total} sent</span>
              <span>{stats.pending} remaining</span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <ChatCircleDots size={20} className="text-primary" />
                    <span className="font-medium">SMS Delivery</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {stats.smsSent} / {stats.smsTotal}
                  </span>
                </div>
                <Progress 
                  value={stats.smsTotal > 0 ? (stats.smsSent / stats.smsTotal) * 100 : 0} 
                  className="h-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <EnvelopeSimple size={20} className="text-primary" />
                    <span className="font-medium">Email Delivery</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {stats.emailSent} / {stats.emailTotal}
                  </span>
                </div>
                <Progress 
                  value={stats.emailTotal > 0 ? (stats.emailSent / stats.emailTotal) * 100 : 0} 
                  className="h-2"
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle size={20} className="text-success" />
              <span className="font-medium">Success Rate</span>
            </div>
            <span className="text-lg font-bold text-success">
              {stats.successRate.toFixed(1)}%
            </span>
          </div>

          {stats.recentActivity > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span>{stats.recentActivity} messages sent in the last 30 seconds</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live Delivery Feed</CardTitle>
          <CardDescription>
            Real-time updates as messages are being delivered
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-2">
              {recentLogs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No delivery logs yet
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {recentLogs.map((log, index) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2, delay: index * 0.02 }}
                    >
                      <Card className={
                        log.status === 'failed' 
                          ? 'border-l-4 border-l-destructive' 
                          : log.status === 'sent' || log.status === 'delivered'
                          ? 'border-l-4 border-l-success'
                          : 'border-l-4 border-l-warning'
                      }>
                        <CardContent className="py-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="mt-1">
                                {log.channel === 'sms' ? (
                                  <ChatCircleDots size={18} className="text-primary" />
                                ) : (
                                  <EnvelopeSimple size={18} className="text-primary" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium">{log.userName}</span>
                                  <Badge 
                                    variant="outline" 
                                    className={
                                      log.status === 'failed'
                                        ? 'bg-destructive/10 text-destructive border-destructive'
                                        : log.status === 'sent' || log.status === 'delivered'
                                        ? 'bg-success/10 text-success-foreground border-success'
                                        : 'bg-warning/10 text-warning-foreground border-warning'
                                    }
                                  >
                                    {log.status === 'pending' && <Clock size={12} className="mr-1" />}
                                    {(log.status === 'sent' || log.status === 'delivered') && (
                                      <CheckCircle size={12} className="mr-1" />
                                    )}
                                    {log.status === 'failed' && <XCircle size={12} className="mr-1" />}
                                    {log.status}
                                  </Badge>
                                </div>
                                <div className="text-sm text-muted-foreground mb-1">
                                  {log.userEmail}
                                  {log.userPhone && ` • ${log.userPhone}`}
                                </div>
                                {log.error && (
                                  <div className="text-xs text-destructive mt-1">
                                    Error: {log.error}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground whitespace-nowrap">
                              {log.sentAt ? (
                                <span>
                                  {new Date(log.sentAt).toLocaleTimeString()}
                                </span>
                              ) : (
                                <span>
                                  {new Date(log.createdAt).toLocaleTimeString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
