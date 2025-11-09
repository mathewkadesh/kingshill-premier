import { Order } from './types'

export interface SMSNotification {
  id: string
  orderId: string
  orderNumber: string
  phoneNumber: string
  message: string
  status: 'pending' | 'sent' | 'failed'
  sentAt?: string
  createdAt: string
  eventType: 'order_placed' | 'order_ready' | 'collection_reminder' | 'order_collected' | 'order_cancelled'
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\s/g, '').replace(/[^0-9+]/g, '')
  
  if (cleaned.startsWith('07')) {
    return `+44${cleaned.substring(1)}`
  }
  
  if (cleaned.startsWith('447')) {
    return `+${cleaned}`
  }
  
  if (cleaned.startsWith('+44')) {
    return cleaned
  }
  
  return cleaned
}

export function generateSMSMessage(eventType: SMSNotification['eventType'], order: Order): string {
  const baseMessage = `Kingshill Mart - Order #${order.orderNumber}`
  
  switch (eventType) {
    case 'order_placed':
      return `${baseMessage}\n\nThank you for your order! Your items will be ready for collection on ${new Date(order.collectionDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} at ${order.collectionTime}.\n\nTotal: £${order.total.toFixed(2)}${order.requiresIdCheck ? '\n\n⚠️ ID Required: Please bring valid photo ID for age-restricted items.' : ''}\n\nKingshill Mart\n123 Kingshill Avenue`
    
    case 'order_ready':
      return `${baseMessage}\n\nYour order is ready for collection! Please collect between ${order.collectionTime} today.\n\n${order.requiresIdCheck ? '⚠️ Remember to bring your photo ID.\n\n' : ''}Kingshill Mart\n123 Kingshill Avenue`
    
    case 'collection_reminder':
      return `${baseMessage}\n\n⏰ Reminder: Your collection time was ${order.collectionTime}. We're holding your order but please collect soon to avoid storage fees.\n\nCall us if you need to arrange a new time.\n\nKingshill Mart\n123 Kingshill Avenue`
    
    case 'order_collected':
      return `${baseMessage}\n\nThank you for collecting your order! We hope to see you again soon.\n\n⭐ Rate your experience: [link]\n\nKingshill Mart`
    
    case 'order_cancelled':
      return `${baseMessage}\n\nYour order has been cancelled. If you didn't request this, please contact us immediately.\n\nAny charges will be refunded within 3-5 business days.\n\nKingshill Mart\n123 Kingshill Avenue`
    
    default:
      return `${baseMessage}\n\nOrder status update. For details, please check your order history or contact us.\n\nKingshill Mart`
  }
}

export async function sendSMSNotification(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber)
    
    console.log('📱 SMS Notification')
    console.log('To:', formattedPhone)
    console.log('Message:', message)
    console.log('---')
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    return { success: true }
  } catch (error) {
    console.error('Failed to send SMS:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

export function createSMSNotification(
  order: Order,
  eventType: SMSNotification['eventType']
): SMSNotification | null {
  const phoneNumber = order.customerPhone
  
  if (!phoneNumber) {
    console.warn(`Cannot send SMS for order ${order.orderNumber}: No phone number`)
    return null
  }
  
  const message = generateSMSMessage(eventType, order)
  
  return {
    id: `sms-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    phoneNumber: formatPhoneNumber(phoneNumber),
    message,
    status: 'pending',
    createdAt: new Date().toISOString(),
    eventType
  }
}

export async function processSMSNotification(
  notification: SMSNotification
): Promise<SMSNotification> {
  const result = await sendSMSNotification(notification.phoneNumber, notification.message)
  
  return {
    ...notification,
    status: result.success ? 'sent' : 'failed',
    sentAt: result.success ? new Date().toISOString() : undefined
  }
}
