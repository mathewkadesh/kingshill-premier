import { User, CustomerNotificationPreferences, DEFAULT_NOTIFICATION_PREFERENCES } from './types'

export function generateDemoUsers(count: number = 20): User[] {
  const names = [
    'James Wilson', 'Sarah Johnson', 'Michael Brown', 'Emma Davis', 'David Miller',
    'Olivia Taylor', 'William Anderson', 'Sophia Thomas', 'Robert Jackson', 'Isabella White',
    'John Harris', 'Mia Martin', 'Daniel Thompson', 'Charlotte Garcia', 'Matthew Martinez',
    'Amelia Robinson', 'Christopher Clark', 'Harper Rodriguez', 'Andrew Lewis', 'Evelyn Lee'
  ]
  
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com']
  
  return Array.from({ length: Math.min(count, names.length) }, (_, i) => {
    const name = names[i]
    const firstName = name.split(' ')[0].toLowerCase()
    const domain = domains[i % domains.length]
    
    return {
      id: `demo_user_${i + 1}`,
      email: `${firstName}${i + 1}@${domain}`,
      name,
      phone: `+44${7000000000 + i}`,
      role: 'customer' as const,
      savedPaymentMethods: [],
      createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
    }
  })
}

export function generateDemoPreferences(users: User[]): Record<string, CustomerNotificationPreferences> {
  const preferences: Record<string, CustomerNotificationPreferences> = {}
  
  users.forEach((user, index) => {
    const marketingOptIn = index % 3 !== 0
    const smsEnabled = index % 2 === 0
    const emailEnabled = index % 2 !== 0 || index % 5 === 0
    
    preferences[user.id] = {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      userId: user.id,
      marketing: {
        smsPromotions: marketingOptIn && smsEnabled,
        emailPromotions: marketingOptIn && emailEnabled,
        newProducts: marketingOptIn && (index % 4 === 0),
        specialOffers: marketingOptIn,
        weeklyDeals: marketingOptIn && (index % 3 === 0)
      },
      preferences: {
        quietHoursEnabled: index % 5 === 0,
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00',
        preferredContactMethod: smsEnabled && emailEnabled ? 'both' : smsEnabled ? 'sms' : 'email'
      },
      updatedAt: new Date().toISOString()
    }
  })
  
  return preferences
}
