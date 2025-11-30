import { useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Order, SMSNotification } from '@/lib/types'
import { 
  createSMSNotification, 
  processSMSNotification 
} from '@/lib/sms-notifications'
import { toast } from 'sonner'

export function useSMSNotifications() {
  const [notifications, setNotifications] = useKV<SMSNotification[]>('sms-notifications', [])
  const [orders] = useKV<Order[]>('orders', [])

  const sendNotification = async (
    order: Order,
    eventType: SMSNotification['eventType']
  ): Promise<boolean> => {
    if (!order.customerPhone) {
      console.warn(`Cannot send SMS for order ${order.orderNumber}: No phone number`)
      return false
    }

    const notification = await createSMSNotification(order, eventType)
    
    if (!notification) {
      return false
    }

    setNotifications((current = []) => [...current, notification])

    const processed = await processSMSNotification(notification)
    
    setNotifications((current = []) =>
      current.map(n => n.id === processed.id ? processed : n)
    )

    if (processed.status === 'sent') {
      toast.success(`SMS sent to ${order.customerName}`, {
        description: `Notification for order #${order.orderNumber}`
      })
      return true
    } else {
      toast.error(`Failed to send SMS to ${order.customerName}`)
      return false
    }
  }

  const getOrderNotifications = (orderId: string): SMSNotification[] => {
    return (notifications || []).filter(n => n.orderId === orderId)
  }

  const getNotificationStats = () => {
    const all = notifications || []
    return {
      total: all.length,
      sent: all.filter(n => n.status === 'sent').length,
      failed: all.filter(n => n.status === 'failed').length,
      pending: all.filter(n => n.status === 'pending').length
    }
  }

  return {
    notifications: notifications || [],
    sendNotification,
    getOrderNotifications,
    getNotificationStats
  }
}

export function useAutoSMSNotifications() {
  const { sendNotification } = useSMSNotifications()
  const [orders] = useKV<Order[]>('orders', [])
  const [processedOrders, setProcessedOrders] = useKV<Set<string>>('sms-processed-orders', new Set())

  useEffect(() => {
    const checkAndSendNotifications = async () => {
      const currentProcessed = processedOrders || new Set()
      
      for (const order of orders || []) {
        const orderKey = `${order.id}-${order.status}`
        
        if (currentProcessed.has(orderKey)) {
          continue
        }

        let shouldSend = false
        let eventType: SMSNotification['eventType'] | null = null

        switch (order.status) {
          case 'pending':
            if (!currentProcessed.has(`${order.id}-order_placed`)) {
              shouldSend = true
              eventType = 'order_placed'
            }
            break
          
          case 'preparing':
            if (!currentProcessed.has(`${order.id}-preparing`)) {
              shouldSend = true
              eventType = 'order_preparing'
            }
            break
          
          case 'ready_to_collect':
            if (!currentProcessed.has(`${order.id}-ready`)) {
              shouldSend = true
              eventType = 'order_ready'
            }
            break
          
          case 'collected':
            if (!currentProcessed.has(`${order.id}-collected`)) {
              shouldSend = true
              eventType = 'order_collected'
            }
            break
          
          case 'cancelled':
            if (!currentProcessed.has(`${order.id}-cancelled`)) {
              shouldSend = true
              eventType = 'order_cancelled'
            }
            break
        }

        if (shouldSend && eventType) {
          const sent = await sendNotification(order, eventType)
          if (sent) {
            setProcessedOrders((current = new Set()) => {
              const newSet = new Set(current)
              newSet.add(`${order.id}-${eventType}`)
              return newSet
            })
          }
        }
      }
    }

    checkAndSendNotifications()
  }, [orders])

  return null
}
