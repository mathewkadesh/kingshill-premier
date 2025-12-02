import { 
  MarketingCampaign, 
  CampaignDeliveryLog, 
  CustomerNotificationPreferences,
  User
} from './types'

export function calculateAudienceSize(
  campaign: Partial<MarketingCampaign>,
  users: User[],
  preferences: Record<string, CustomerNotificationPreferences>
): number {
  if (!campaign.audienceType) return 0

  const customers = users.filter(u => u.role === 'customer')

  if (campaign.audienceType === 'all') {
    return customers.length
  }

  if (campaign.audienceType === 'custom' && campaign.audienceFilters?.customUserIds) {
    return campaign.audienceFilters.customUserIds.length
  }

  let filteredCustomers = customers

  if (campaign.audienceType === 'marketing_opt_in') {
    filteredCustomers = customers.filter(customer => {
      const prefs = preferences[customer.id]
      if (!prefs) return false

      if (campaign.deliveryChannel === 'sms') {
        return prefs.marketing.smsPromotions
      } else if (campaign.deliveryChannel === 'email') {
        return prefs.marketing.emailPromotions
      } else {
        return prefs.marketing.smsPromotions || prefs.marketing.emailPromotions
      }
    })
  }

  if (campaign.audienceType === 'specific_preference' && campaign.audienceFilters) {
    filteredCustomers = customers.filter(customer => {
      const prefs = preferences[customer.id]
      if (!prefs) return false

      const filters = campaign.audienceFilters!

      if (filters.smsPromotions !== undefined && prefs.marketing.smsPromotions !== filters.smsPromotions) {
        return false
      }
      if (filters.emailPromotions !== undefined && prefs.marketing.emailPromotions !== filters.emailPromotions) {
        return false
      }
      if (filters.newProducts !== undefined && prefs.marketing.newProducts !== filters.newProducts) {
        return false
      }
      if (filters.specialOffers !== undefined && prefs.marketing.specialOffers !== filters.specialOffers) {
        return false
      }
      if (filters.weeklyDeals !== undefined && prefs.marketing.weeklyDeals !== filters.weeklyDeals) {
        return false
      }

      return true
    })
  }

  return filteredCustomers.length
}

export function getTargetAudience(
  campaign: MarketingCampaign,
  users: User[],
  preferences: Record<string, CustomerNotificationPreferences>
): User[] {
  const customers = users.filter(u => u.role === 'customer')

  if (campaign.audienceType === 'all') {
    return customers
  }

  if (campaign.audienceType === 'custom' && campaign.audienceFilters?.customUserIds) {
    return customers.filter(c => campaign.audienceFilters!.customUserIds!.includes(c.id))
  }

  let filteredCustomers = customers

  if (campaign.audienceType === 'marketing_opt_in') {
    filteredCustomers = customers.filter(customer => {
      const prefs = preferences[customer.id]
      if (!prefs) return false

      if (campaign.deliveryChannel === 'sms') {
        return prefs.marketing.smsPromotions
      } else if (campaign.deliveryChannel === 'email') {
        return prefs.marketing.emailPromotions
      } else {
        return prefs.marketing.smsPromotions || prefs.marketing.emailPromotions
      }
    })
  }

  if (campaign.audienceType === 'specific_preference' && campaign.audienceFilters) {
    filteredCustomers = customers.filter(customer => {
      const prefs = preferences[customer.id]
      if (!prefs) return false

      const filters = campaign.audienceFilters

      if (filters.smsPromotions !== undefined && prefs.marketing.smsPromotions !== filters.smsPromotions) {
        return false
      }
      if (filters.emailPromotions !== undefined && prefs.marketing.emailPromotions !== filters.emailPromotions) {
        return false
      }
      if (filters.newProducts !== undefined && prefs.marketing.newProducts !== filters.newProducts) {
        return false
      }
      if (filters.specialOffers !== undefined && prefs.marketing.specialOffers !== filters.specialOffers) {
        return false
      }
      if (filters.weeklyDeals !== undefined && prefs.marketing.weeklyDeals !== filters.weeklyDeals) {
        return false
      }

      return true
    })
  }

  return filteredCustomers
}

export function isWithinQuietHours(
  userPreferences: CustomerNotificationPreferences | undefined
): boolean {
  if (!userPreferences?.preferences.quietHoursEnabled) {
    return false
  }

  const now = new Date()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  const start = userPreferences.preferences.quietHoursStart || '22:00'
  const end = userPreferences.preferences.quietHoursEnd || '08:00'

  if (start < end) {
    return currentTime >= start && currentTime < end
  } else {
    return currentTime >= start || currentTime < end
  }
}

export function shouldSendToUser(
  campaign: MarketingCampaign,
  user: User,
  userPreferences: CustomerNotificationPreferences | undefined,
  channel: 'sms' | 'email'
): boolean {
  if (!userPreferences) {
    return false
  }

  if (isWithinQuietHours(userPreferences)) {
    return false
  }

  if (channel === 'sms') {
    if (!user.phone) return false
    
    switch (campaign.type) {
      case 'promotional':
        return userPreferences.marketing.smsPromotions
      case 'new_product':
        return userPreferences.marketing.newProducts
      case 'weekly_deals':
        return userPreferences.marketing.weeklyDeals
      case 'special_offer':
        return userPreferences.marketing.specialOffers
      default:
        return userPreferences.marketing.smsPromotions
    }
  }

  if (channel === 'email') {
    switch (campaign.type) {
      case 'promotional':
        return userPreferences.marketing.emailPromotions
      case 'new_product':
        return userPreferences.marketing.newProducts
      case 'weekly_deals':
        return userPreferences.marketing.weeklyDeals
      case 'special_offer':
        return userPreferences.marketing.specialOffers
      default:
        return userPreferences.marketing.emailPromotions
    }
  }

  return false
}

export async function createDeliveryLogs(
  campaign: MarketingCampaign,
  targetUsers: User[],
  preferences: Record<string, CustomerNotificationPreferences>
): Promise<CampaignDeliveryLog[]> {
  const logs: CampaignDeliveryLog[] = []

  for (const user of targetUsers) {
    const userPrefs = preferences[user.id]

    if (campaign.deliveryChannel === 'sms' || campaign.deliveryChannel === 'both') {
      if (shouldSendToUser(campaign, user, userPrefs, 'sms') && campaign.content.smsMessage) {
        logs.push({
          id: `log_${campaign.id}_${user.id}_sms_${Date.now()}`,
          campaignId: campaign.id,
          userId: user.id,
          userEmail: user.email,
          userName: user.name,
          userPhone: user.phone,
          channel: 'sms',
          status: 'pending',
          message: campaign.content.smsMessage,
          createdAt: new Date().toISOString()
        })
      }
    }

    if (campaign.deliveryChannel === 'email' || campaign.deliveryChannel === 'both') {
      if (shouldSendToUser(campaign, user, userPrefs, 'email') && campaign.content.emailBody) {
        logs.push({
          id: `log_${campaign.id}_${user.id}_email_${Date.now()}`,
          campaignId: campaign.id,
          userId: user.id,
          userEmail: user.email,
          userName: user.name,
          userPhone: user.phone,
          channel: 'email',
          status: 'pending',
          message: campaign.content.emailBody,
          createdAt: new Date().toISOString()
        })
      }
    }
  }

  return logs
}

export function replacePlaceholders(
  template: string,
  user: User,
  campaign: MarketingCampaign
): string {
  return template
    .replace(/\{\{customerName\}\}/g, user.name)
    .replace(/\{\{email\}\}/g, user.email)
    .replace(/\{\{campaignName\}\}/g, campaign.name)
}

export function getCampaignTypeLabel(type: MarketingCampaign['type']): string {
  const labels: Record<MarketingCampaign['type'], string> = {
    promotional: 'Promotional',
    new_product: 'New Product',
    weekly_deals: 'Weekly Deals',
    special_offer: 'Special Offer',
    seasonal: 'Seasonal',
    custom: 'Custom'
  }
  return labels[type]
}

export function getCampaignStatusColor(status: MarketingCampaign['status']): string {
  const colors: Record<MarketingCampaign['status'], string> = {
    draft: 'bg-muted text-muted-foreground',
    scheduled: 'bg-warning/10 text-warning-foreground border-warning',
    active: 'bg-primary/10 text-primary border-primary',
    completed: 'bg-success/10 text-success-foreground border-success',
    cancelled: 'bg-destructive/10 text-destructive-foreground border-destructive'
  }
  return colors[status]
}
