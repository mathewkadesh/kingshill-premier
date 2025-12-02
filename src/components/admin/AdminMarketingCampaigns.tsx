import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { useAuth } from '@/hooks/use-auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  CalendarBlank,
  ChatCircleDots,
  EnvelopeSimple,
  Tag,
  CheckCircle,
  Clock,
  XCircle,
  PaperPlaneTilt,
  Pencil,
  Trash,
  Eye
} from '@phosphor-icons/react'
import { MarketingCampaign, CampaignDeliveryLog, CustomerNotificationPreferences, User as UserType, CampaignStats } from '@/lib/types'
import { getCampaignStatusColor, getCampaignTypeLabel } from '@/lib/marketing-campaigns'
import { simulateCampaignDelivery } from '@/lib/campaign-simulator'
import { CreateCampaignDialog } from './CreateCampaignDialog'
import { CampaignDetailsDialog } from './CampaignDetailsDialog'
import { DemoDataButton } from './DemoDataButton'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function AdminMarketingCampaigns() {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useKV<MarketingCampaign[]>('marketing-campaigns', [])
  const [deliveryLogs, setDeliveryLogs] = useKV<CampaignDeliveryLog[]>('campaign-delivery-logs', [])
  const [users] = useKV<UserType[]>('users', [])
  const [preferences] = useKV<Record<string, CustomerNotificationPreferences>>('customer-notification-preferences', {})
  
  const [searchQuery, setSearchQuery] = useState('')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<MarketingCampaign | null>(null)
  const [viewingCampaign, setViewingCampaign] = useState<MarketingCampaign | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [campaignToDelete, setCampaignToDelete] = useState<MarketingCampaign | null>(null)

  const stats = useMemo((): CampaignStats => {
    const scheduled = (campaigns || []).filter(c => c.status === 'scheduled').length
    const active = (campaigns || []).filter(c => c.status === 'active').length
    const completed = (campaigns || []).filter(c => c.status === 'completed').length
    
    const totalRecipients = (campaigns || []).reduce((sum, c) => sum + (c.actualRecipients || 0), 0)
    
    const completedLogs = (deliveryLogs || []).filter(l => l.status === 'delivered' || l.status === 'sent')
    const failedLogs = (deliveryLogs || []).filter(l => l.status === 'failed')
    const totalLogs = completedLogs.length + failedLogs.length
    const successRate = totalLogs > 0 ? (completedLogs.length / totalLogs) * 100 : 0

    return {
      totalCampaigns: (campaigns || []).length,
      scheduledCampaigns: scheduled,
      activeCampaigns: active,
      completedCampaigns: completed,
      totalRecipients,
      successRate
    }
  }, [campaigns, deliveryLogs])

  const filteredCampaigns = useMemo(() => {
    if (!searchQuery) return campaigns || []
    
    const query = searchQuery.toLowerCase()
    return (campaigns || []).filter(campaign => 
      campaign.name.toLowerCase().includes(query) ||
      campaign.description.toLowerCase().includes(query) ||
      campaign.type.toLowerCase().includes(query)
    )
  }, [campaigns, searchQuery])

  const handleCreateCampaign = () => {
    setEditingCampaign(null)
    setCreateDialogOpen(true)
  }

  const handleEditCampaign = (campaign: MarketingCampaign) => {
    setEditingCampaign(campaign)
    setCreateDialogOpen(true)
  }

  const handleViewCampaign = (campaign: MarketingCampaign) => {
    setViewingCampaign(campaign)
    setDetailsDialogOpen(true)
  }

  const handleDeleteClick = (campaign: MarketingCampaign) => {
    setCampaignToDelete(campaign)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!campaignToDelete) return

    setCampaigns((current) => 
      (current || []).filter(c => c.id !== campaignToDelete.id)
    )
    
    toast.success('Campaign deleted successfully')
    setDeleteDialogOpen(false)
    setCampaignToDelete(null)
  }

  const handleCancelCampaign = (campaign: MarketingCampaign) => {
    if (campaign.status === 'completed') {
      toast.error('Cannot cancel a completed campaign')
      return
    }

    setCampaigns((current) =>
      (current || []).map(c =>
        c.id === campaign.id
          ? { ...c, status: 'cancelled' as const, updatedAt: new Date().toISOString() }
          : c
      )
    )

    toast.success('Campaign cancelled')
  }

  const handleSendNow = async (campaign: MarketingCampaign) => {
    if (campaign.status === 'completed' || campaign.status === 'cancelled') {
      toast.error('Cannot send a completed or cancelled campaign')
      return
    }

    setCampaigns((current) =>
      (current || []).map(c =>
        c.id === campaign.id
          ? { 
              ...c, 
              status: 'active' as const,
              updatedAt: new Date().toISOString() 
            }
          : c
      )
    )

    toast.success(`Starting campaign delivery: "${campaign.name}"`)

    await simulateCampaignDelivery(
      campaign,
      users || [],
      preferences || {},
      (log) => {
        setDeliveryLogs((current) => {
          const existing = (current || []).find(l => l.id === log.id)
          if (existing) {
            return (current || []).map(l => l.id === log.id ? log : l)
          }
          return [...(current || []), log]
        })
      },
      () => {
        const completedLogs = (deliveryLogs || []).filter(l => l.campaignId === campaign.id)
        const actualRecipients = completedLogs.length
        const sentCount = completedLogs.filter(l => l.status === 'sent' || l.status === 'delivered').length
        const failedCount = completedLogs.filter(l => l.status === 'failed').length

        setCampaigns((current) =>
          (current || []).map(c =>
            c.id === campaign.id
              ? { 
                  ...c, 
                  status: 'completed' as const,
                  deliveredAt: new Date().toISOString(),
                  actualRecipients,
                  sentCount,
                  failedCount,
                  updatedAt: new Date().toISOString() 
                }
              : c
          )
        )

        toast.success(`Campaign completed! ${sentCount} delivered, ${failedCount} failed`)
      }
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Marketing Campaigns</h2>
          <p className="text-muted-foreground mt-2">
            Create and manage scheduled marketing campaigns based on customer preferences
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DemoDataButton />
          <Button onClick={handleCreateCampaign}>
            <Plus size={18} className="mr-2" />
            Create Campaign
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCampaigns}</div>
            <p className="text-xs text-muted-foreground">
              {stats.scheduledCampaigns} scheduled, {stats.activeCampaigns} active
            </p>
          </CardContent>
        </Card>

        <Card className={stats.activeCampaigns > 0 ? 'border-primary' : ''}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stats.activeCampaigns > 0 ? 'Sending Now' : 'Total Recipients'}
            </CardTitle>
            <PaperPlaneTilt className={`h-4 w-4 ${stats.activeCampaigns > 0 ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            {stats.activeCampaigns > 0 ? (
              <>
                <div className="text-2xl font-bold text-primary">{stats.activeCampaigns}</div>
                <p className="text-xs text-primary">
                  Campaign{stats.activeCampaigns > 1 ? 's' : ''} in progress
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalRecipients.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Across all campaigns
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.successRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Delivery success rate
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Campaigns</CardTitle>
          <CardDescription>
            Manage your scheduled and completed marketing campaigns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Input
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          <div className="space-y-3">
            {filteredCampaigns.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchQuery ? 'No campaigns found matching your search' : 'No campaigns created yet'}
              </div>
            ) : (
              filteredCampaigns.map(campaign => (
                <Card key={campaign.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-lg">{campaign.name}</h4>
                            <Badge variant="outline" className={getCampaignStatusColor(campaign.status)}>
                              {campaign.status}
                            </Badge>
                            <Badge variant="outline">
                              {getCampaignTypeLabel(campaign.type)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{campaign.description}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            {campaign.deliveryChannel === 'sms' && (
                              <ChatCircleDots size={16} className="text-primary" />
                            )}
                            {campaign.deliveryChannel === 'email' && (
                              <EnvelopeSimple size={16} className="text-primary" />
                            )}
                            {campaign.deliveryChannel === 'both' && (
                              <>
                                <ChatCircleDots size={16} className="text-primary" />
                                <EnvelopeSimple size={16} className="text-primary" />
                              </>
                            )}
                            <span className="text-muted-foreground capitalize">{campaign.deliveryChannel}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <CalendarBlank size={16} className="text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {new Date(campaign.scheduledDate).toLocaleDateString()} at {campaign.scheduledTime}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <Tag size={16} className="text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {campaign.estimatedAudience} recipients
                            </span>
                          </div>
                        </div>

                        {campaign.deliveredAt && (
                          <div className="text-xs text-muted-foreground">
                            Delivered: {new Date(campaign.deliveredAt).toLocaleString()}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewCampaign(campaign)}
                        >
                          <Eye size={16} className="mr-2" />
                          View
                        </Button>

                        {campaign.status !== 'completed' && campaign.status !== 'cancelled' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditCampaign(campaign)}
                            >
                              <Pencil size={16} className="mr-2" />
                              Edit
                            </Button>

                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleSendNow(campaign)}
                            >
                              <PaperPlaneTilt size={16} className="mr-2" />
                              Send Now
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelCampaign(campaign)}
                            >
                              <XCircle size={16} className="mr-2" />
                              Cancel
                            </Button>
                          </>
                        )}

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteClick(campaign)}
                        >
                          <Trash size={16} className="mr-2" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <CreateCampaignDialog
        open={createDialogOpen}
        onClose={() => {
          setCreateDialogOpen(false)
          setEditingCampaign(null)
        }}
        campaign={editingCampaign}
        users={users || []}
        preferences={preferences || {}}
      />

      <CampaignDetailsDialog
        open={detailsDialogOpen}
        onClose={() => {
          setDetailsDialogOpen(false)
          setViewingCampaign(null)
        }}
        campaign={viewingCampaign}
        deliveryLogs={(deliveryLogs || []).filter(l => l.campaignId === viewingCampaign?.id)}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{campaignToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
