import { Order } from './types'

export function getStatusDisplay(status: Order['status']): {
  label: string
  color: string
  description: string
} {
  switch (status) {
    case 'pending':
      return {
        label: 'Order Placed',
        color: 'bg-blue-500 text-white',
        description: 'Your order has been received and is being processed'
      }
    case 'preparing':
      return {
        label: 'Preparing Order',
        color: 'bg-yellow-500 text-white',
        description: 'We are currently preparing your order'
      }
    case 'ready_to_collect':
      return {
        label: 'Ready for Collection',
        color: 'bg-green-500 text-white',
        description: 'Your order is ready and waiting for you to collect'
      }
    case 'collected':
      return {
        label: 'Collected',
        color: 'bg-purple-500 text-white',
        description: 'Order has been picked up'
      }
    case 'completed':
      return {
        label: 'Completed',
        color: 'bg-success text-success-foreground',
        description: 'Order has been completed'
      }
    case 'cancelled':
      return {
        label: 'Cancelled',
        color: 'bg-destructive text-destructive-foreground',
        description: 'This order has been cancelled'
      }
  }
}

export function getOrderProgress(status: Order['status']): number {
  switch (status) {
    case 'pending':
      return 25
    case 'preparing':
      return 50
    case 'ready_to_collect':
      return 75
    case 'collected':
    case 'completed':
      return 100
    case 'cancelled':
      return 0
  }
}

export function isOrderActive(status: Order['status']): boolean {
  return status !== 'collected' && status !== 'completed' && status !== 'cancelled'
}
