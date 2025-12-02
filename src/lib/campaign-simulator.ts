import { MarketingCampaign, CampaignDeliveryLog, User, CustomerNotificationPreferences } from './types'
import { getTargetAudience, shouldSendToUser } from './marketing-campaigns'

export async function simulateCampaignDelivery(
  campaign: MarketingCampaign,
  users: User[],
  preferences: Record<string, CustomerNotificationPreferences>,
  onLogUpdate: (log: CampaignDeliveryLog) => void,
  onComplete: () => void
): Promise<void> {
  const targetUsers = getTargetAudience(campaign, users, preferences)
  const logs: CampaignDeliveryLog[] = []

  for (const user of targetUsers) {
    const userPrefs = preferences[user.id]

    if (campaign.deliveryChannel === 'sms' || campaign.deliveryChannel === 'both') {
      if (shouldSendToUser(campaign, user, userPrefs, 'sms') && campaign.content.smsMessage) {
        logs.push({
          id: `log_${campaign.id}_${user.id}_sms_${Date.now()}_${Math.random()}`,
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
          id: `log_${campaign.id}_${user.id}_email_${Date.now()}_${Math.random()}`,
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

  for (const log of logs) {
    onLogUpdate(log)
  }

  const delayBetweenMessages = Math.max(100, Math.min(2000, 10000 / logs.length))

  for (let i = 0; i < logs.length; i++) {
    await new Promise(resolve => setTimeout(resolve, delayBetweenMessages))

    const updatedLog = { ...logs[i] }
    const random = Math.random()
    
    if (random < 0.95) {
      updatedLog.status = 'sent'
      updatedLog.sentAt = new Date().toISOString()
      
      if (random < 0.9) {
        updatedLog.status = 'delivered'
        updatedLog.deliveredAt = new Date().toISOString()
      }
    } else {
      updatedLog.status = 'failed'
      updatedLog.error = random < 0.975 
        ? 'Invalid phone number' 
        : 'Service temporarily unavailable'
      updatedLog.sentAt = new Date().toISOString()
    }

    onLogUpdate(updatedLog)
  }

  onComplete()
}

export function getCampaignDeliverySpeed(totalRecipients: number): number {
  if (totalRecipients <= 10) return 1000
  if (totalRecipients <= 50) return 500
  if (totalRecipients <= 100) return 300
  if (totalRecipients <= 500) return 150
  return 100
}
