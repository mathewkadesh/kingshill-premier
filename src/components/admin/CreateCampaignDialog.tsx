import { useState, useEffect, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { useAuth } from '@/hooks/use-auth'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  MarketingCampaign, 
  User,
  CustomerNotificationPreferences,
  MarketingCampaignType,
  CampaignAudienceType,
  CampaignDeliveryChannel,
  Coupon,
  Product
} from '@/lib/types'
import { calculateAudienceSize } from '@/lib/marketing-campaigns'
import { toast } from 'sonner'
import { Users, Info } from '@phosphor-icons/react'

interface CreateCampaignDialogProps {
  open: boolean
  onClose: () => void
  campaign: MarketingCampaign | null
  users: User[]
  preferences: Record<string, CustomerNotificationPreferences>
}

export function CreateCampaignDialog({
  open,
  onClose,
  campaign,
  users,
  preferences
}: CreateCampaignDialogProps) {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useKV<MarketingCampaign[]>('marketing-campaigns', [])
  const [coupons] = useKV<Coupon[]>('coupons', [])
  const [products] = useKV<Product[]>('products', [])

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<MarketingCampaignType>('promotional')
  const [deliveryChannel, setDeliveryChannel] = useState<CampaignDeliveryChannel>('both')
  const [audienceType, setAudienceType] = useState<CampaignAudienceType>('marketing_opt_in')
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('09:00')
  const [sendImmediately, setSendImmediately] = useState(false)
  const [smsMessage, setSmsMessage] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [linkedPromotion, setLinkedPromotion] = useState('')
  
  const [audienceFilters, setAudienceFilters] = useState({
    smsPromotions: false,
    emailPromotions: false,
    newProducts: false,
    specialOffers: false,
    weeklyDeals: false
  })

  useEffect(() => {
    if (campaign) {
      setName(campaign.name)
      setDescription(campaign.description)
      setType(campaign.type)
      setDeliveryChannel(campaign.deliveryChannel)
      setAudienceType(campaign.audienceType)
      setScheduledDate(campaign.scheduledDate)
      setScheduledTime(campaign.scheduledTime)
      setSendImmediately(campaign.sendImmediately)
      setSmsMessage(campaign.content.smsMessage || '')
      setEmailSubject(campaign.content.emailSubject || '')
      setEmailBody(campaign.content.emailBody || '')
      setLinkedPromotion(campaign.linkedPromotion || '')
      setAudienceFilters({
        smsPromotions: campaign.audienceFilters?.smsPromotions || false,
        emailPromotions: campaign.audienceFilters?.emailPromotions || false,
        newProducts: campaign.audienceFilters?.newProducts || false,
        specialOffers: campaign.audienceFilters?.specialOffers || false,
        weeklyDeals: campaign.audienceFilters?.weeklyDeals || false
      })
    } else {
      resetForm()
    }
  }, [campaign, open])

  const resetForm = () => {
    setName('')
    setDescription('')
    setType('promotional')
    setDeliveryChannel('both')
    setAudienceType('marketing_opt_in')
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    setScheduledDate(tomorrow.toISOString().split('T')[0])
    setScheduledTime('09:00')
    setSendImmediately(false)
    setSmsMessage('')
    setEmailSubject('')
    setEmailBody('')
    setLinkedPromotion('')
    setAudienceFilters({
      smsPromotions: false,
      emailPromotions: false,
      newProducts: false,
      specialOffers: false,
      weeklyDeals: false
    })
  }

  const estimatedAudience = useMemo(() => {
    return calculateAudienceSize(
      {
        audienceType,
        deliveryChannel,
        audienceFilters
      },
      users,
      preferences
    )
  }, [audienceType, deliveryChannel, audienceFilters, users, preferences])

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Campaign name is required')
      return
    }

    if (!description.trim()) {
      toast.error('Campaign description is required')
      return
    }

    if (!sendImmediately && !scheduledDate) {
      toast.error('Scheduled date is required')
      return
    }

    if (deliveryChannel === 'sms' || deliveryChannel === 'both') {
      if (!smsMessage.trim()) {
        toast.error('SMS message is required')
        return
      }
    }

    if (deliveryChannel === 'email' || deliveryChannel === 'both') {
      if (!emailSubject.trim() || !emailBody.trim()) {
        toast.error('Email subject and body are required')
        return
      }
    }

    const now = new Date()
    const campaignData: MarketingCampaign = {
      id: campaign?.id || `campaign_${Date.now()}`,
      name,
      description,
      type,
      status: sendImmediately ? 'active' : 'scheduled',
      deliveryChannel,
      audienceType,
      audienceFilters,
      scheduledDate: sendImmediately ? now.toISOString().split('T')[0] : scheduledDate,
      scheduledTime: sendImmediately ? now.toTimeString().split(' ')[0].substring(0, 5) : scheduledTime,
      sendImmediately,
      content: {
        smsMessage: smsMessage.trim() || undefined,
        emailSubject: emailSubject.trim() || undefined,
        emailBody: emailBody.trim() || undefined
      },
      linkedPromotion: linkedPromotion || undefined,
      estimatedAudience,
      actualRecipients: sendImmediately ? estimatedAudience : undefined,
      deliveredAt: sendImmediately ? now.toISOString() : undefined,
      createdAt: campaign?.createdAt || now.toISOString(),
      updatedAt: now.toISOString(),
      createdBy: user?.id || 'admin'
    }

    if (campaign) {
      setCampaigns((current) =>
        (current || []).map(c => c.id === campaign.id ? campaignData : c)
      )
      toast.success('Campaign updated successfully')
    } else {
      setCampaigns((current) => [...(current || []), campaignData])
      toast.success(sendImmediately ? 'Campaign sent successfully' : 'Campaign scheduled successfully')
    }

    onClose()
    resetForm()
  }

  const activeCoupons = (coupons || []).filter(c => c.isActive)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{campaign ? 'Edit Campaign' : 'Create Marketing Campaign'}</DialogTitle>
          <DialogDescription>
            Schedule a targeted marketing campaign based on customer preferences
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="campaign-name">Campaign Name *</Label>
              <Input
                id="campaign-name"
                placeholder="e.g., Summer Sale Launch"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-description">Description *</Label>
              <Textarea
                id="campaign-description"
                placeholder="Brief description of this campaign"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-type">Campaign Type</Label>
                <Select value={type} onValueChange={(value: MarketingCampaignType) => setType(value)}>
                  <SelectTrigger id="campaign-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="promotional">Promotional</SelectItem>
                    <SelectItem value="new_product">New Product</SelectItem>
                    <SelectItem value="weekly_deals">Weekly Deals</SelectItem>
                    <SelectItem value="special_offer">Special Offer</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="delivery-channel">Delivery Channel</Label>
                <Select value={deliveryChannel} onValueChange={(value: CampaignDeliveryChannel) => setDeliveryChannel(value)}>
                  <SelectTrigger id="delivery-channel">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sms">SMS Only</SelectItem>
                    <SelectItem value="email">Email Only</SelectItem>
                    <SelectItem value="both">Both SMS & Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Target Audience</h3>
            
            <div className="space-y-2">
              <Label htmlFor="audience-type">Audience Type</Label>
              <Select value={audienceType} onValueChange={(value: CampaignAudienceType) => setAudienceType(value)}>
                <SelectTrigger id="audience-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  <SelectItem value="marketing_opt_in">Marketing Opt-in Only</SelectItem>
                  <SelectItem value="specific_preference">Specific Preferences</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {audienceType === 'specific_preference' && (
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground mb-4">
                      Select which customer preferences to target:
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="filter-sms-promotions">SMS Promotions</Label>
                      <Switch
                        id="filter-sms-promotions"
                        checked={audienceFilters.smsPromotions}
                        onCheckedChange={(checked) => 
                          setAudienceFilters(prev => ({ ...prev, smsPromotions: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="filter-email-promotions">Email Promotions</Label>
                      <Switch
                        id="filter-email-promotions"
                        checked={audienceFilters.emailPromotions}
                        onCheckedChange={(checked) => 
                          setAudienceFilters(prev => ({ ...prev, emailPromotions: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="filter-new-products">New Products</Label>
                      <Switch
                        id="filter-new-products"
                        checked={audienceFilters.newProducts}
                        onCheckedChange={(checked) => 
                          setAudienceFilters(prev => ({ ...prev, newProducts: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="filter-special-offers">Special Offers</Label>
                      <Switch
                        id="filter-special-offers"
                        checked={audienceFilters.specialOffers}
                        onCheckedChange={(checked) => 
                          setAudienceFilters(prev => ({ ...prev, specialOffers: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="filter-weekly-deals">Weekly Deals</Label>
                      <Switch
                        id="filter-weekly-deals"
                        checked={audienceFilters.weeklyDeals}
                        onCheckedChange={(checked) => 
                          setAudienceFilters(prev => ({ ...prev, weeklyDeals: checked }))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Users size={24} className="text-primary" />
                  <div>
                    <p className="font-semibold">Estimated Audience</p>
                    <p className="text-2xl font-bold text-primary">{estimatedAudience} customers</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Schedule</h3>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="send-immediately">Send Immediately</Label>
                <p className="text-sm text-muted-foreground">
                  Send this campaign right away instead of scheduling
                </p>
              </div>
              <Switch
                id="send-immediately"
                checked={sendImmediately}
                onCheckedChange={setSendImmediately}
              />
            </div>

            {!sendImmediately && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduled-date">Scheduled Date *</Label>
                  <Input
                    id="scheduled-date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scheduled-time">Scheduled Time *</Label>
                  <Input
                    id="scheduled-time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Message Content</h3>

            <Tabs defaultValue="sms">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="sms">SMS Message</TabsTrigger>
                <TabsTrigger value="email">Email Message</TabsTrigger>
              </TabsList>

              <TabsContent value="sms" className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sms-message">SMS Message {(deliveryChannel === 'sms' || deliveryChannel === 'both') && '*'}</Label>
                    <Badge variant="outline" className="text-xs">
                      {smsMessage.length}/160 chars
                    </Badge>
                  </div>
                  <Textarea
                    id="sms-message"
                    placeholder="Your promotional message here..."
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    rows={4}
                    maxLength={160}
                  />
                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Info size={16} className="mt-0.5" />
                    <span>Available placeholders: {`{{customerName}}, {{campaignName}}`}</span>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="email" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-subject">Email Subject {(deliveryChannel === 'email' || deliveryChannel === 'both') && '*'}</Label>
                  <Input
                    id="email-subject"
                    placeholder="Your email subject..."
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email-body">Email Body {(deliveryChannel === 'email' || deliveryChannel === 'both') && '*'}</Label>
                  <Textarea
                    id="email-body"
                    placeholder="Your email message here..."
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    rows={6}
                  />
                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Info size={16} className="mt-0.5" />
                    <span>Available placeholders: {`{{customerName}}, {{email}}, {{campaignName}}`}</span>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Link to Promotion (Optional)</h3>
            
            <div className="space-y-2">
              <Label htmlFor="linked-promotion">Select Promotion</Label>
              <Select value={linkedPromotion} onValueChange={setLinkedPromotion}>
                <SelectTrigger id="linked-promotion">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {activeCoupons.map(coupon => (
                    <SelectItem key={coupon.id} value={coupon.id}>
                      {coupon.code} - {coupon.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            {campaign ? 'Update Campaign' : sendImmediately ? 'Send Now' : 'Schedule Campaign'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
