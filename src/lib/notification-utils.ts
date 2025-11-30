import { CustomerNotificationPreferences, NotificationEventType, Order } from './types'

export function shouldSendNotification(
  preferences: CustomerNotificationPreferences | undefined,
  eventType: NotificationEventType,
  channel: 'sms' | 'email'
): boolean {
  if (!preferences) {
    return true
  }

  const eventKey = getEventKey(eventType)
  if (!eventKey) return true

  if (channel === 'sms') {
    return preferences.smsNotifications[eventKey]
  } else {
    return preferences.emailNotifications[eventKey]
  }
}

function getEventKey(eventType: NotificationEventType): keyof CustomerNotificationPreferences['smsNotifications'] | null {
  switch (eventType) {
    case 'order_placed':
      return 'orderPlaced'
    case 'order_preparing':
      return 'orderPreparing'
    case 'order_ready':
      return 'orderReady'
    case 'order_collected':
      return 'orderCollected'
    case 'order_cancelled':
      return 'orderCancelled'
    default:
      return null
  }
}

export function isInQuietHours(preferences: CustomerNotificationPreferences | undefined): boolean {
  if (!preferences || !preferences.preferences.quietHoursEnabled) {
    return false
  }

  const now = new Date()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  const start = preferences.preferences.quietHoursStart || '22:00'
  const end = preferences.preferences.quietHoursEnd || '08:00'

  if (start < end) {
    return currentTime >= start && currentTime < end
  } else {
    return currentTime >= start || currentTime < end
  }
}

export function shouldDelayNotification(
  preferences: CustomerNotificationPreferences | undefined,
  eventType: NotificationEventType
): boolean {
  const urgentEvents: NotificationEventType[] = ['order_cancelled', 'order_ready']
  
  if (urgentEvents.includes(eventType)) {
    return false
  }

  return isInQuietHours(preferences)
}

export function getPreferredChannel(
  preferences: CustomerNotificationPreferences | undefined
): 'sms' | 'email' | 'both' {
  if (!preferences) {
    return 'both'
  }
  
  return preferences.preferences.preferredContactMethod
}

export function canSendMarketingNotification(
  preferences: CustomerNotificationPreferences | undefined,
  marketingType: keyof CustomerNotificationPreferences['marketing'],
  channel: 'sms' | 'email'
): boolean {
  if (!preferences) {
    return false
  }

  if (isInQuietHours(preferences)) {
    return false
  }

  const marketingPreference = preferences.marketing[marketingType]
  
  if (channel === 'sms') {
    return marketingPreference && preferences.marketing.smsPromotions
  } else {
    return marketingPreference && preferences.marketing.emailPromotions
  }
}

export async function getUserNotificationPreferences(
  userId: string
): Promise<CustomerNotificationPreferences | undefined> {
  try {
    const allPreferences = await window.spark.kv.get<Record<string, CustomerNotificationPreferences>>('customer-notification-preferences')
    return allPreferences?.[userId]
  } catch (error) {
    console.error('Error fetching notification preferences:', error)
    return undefined
  }
}

export function filterNotificationChannels(
  preferences: CustomerNotificationPreferences | undefined,
  eventType: NotificationEventType,
  availableChannels: ('sms' | 'email')[]
): ('sms' | 'email')[] {
  const channels: ('sms' | 'email')[] = []
  
  for (const channel of availableChannels) {
    if (shouldSendNotification(preferences, eventType, channel)) {
      if (!shouldDelayNotification(preferences, eventType) || channel === 'email') {
        channels.push(channel)
      }
    }
  }

  return channels
}
