import { Order, OrderStatus } from '@/lib/types'

type Unsubscribe = () => void

export const ordersService = {
  async getAll(): Promise<Order[]> {
    return []
  },

  async getById(id: string): Promise<Order | null> {
    return null
  },

  async getByOrderNumber(orderNumber: string): Promise<Order | null> {
    return null
  },

  async getByCustomerId(customerId: string): Promise<Order[]> {
    return []
  },

  async getByStatus(status: OrderStatus): Promise<Order[]> {
    return []
  },

  async getByDateRange(startDate: Date, endDate: Date): Promise<Order[]> {
    return []
  },

  async getTodayOrders(): Promise<Order[]> {
    return []
  },

  async create(order: Omit<Order, 'id' | 'createdAt'>): Promise<string> {
    return ''
  },

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    return
  },

  async update(id: string, updates: Partial<Order>): Promise<void> {
    return
  },

  async getStats(): Promise<{
    totalOrders: number
    pendingOrders: number
    totalRevenue: number
    todayOrders: number
  }> {
    return {
      totalOrders: 0,
      pendingOrders: 0,
      totalRevenue: 0,
      todayOrders: 0
    }
  },

  subscribeToAll(callback: (orders: Order[]) => void): Unsubscribe {
    return () => {}
  },

  subscribeToOrder(id: string, callback: (order: Order | null) => void): Unsubscribe {
    return () => {}
  },

  subscribeToUserOrders(customerId: string, callback: (orders: Order[]) => void): Unsubscribe {
    return () => {}
  },

  subscribeToStatus(status: OrderStatus, callback: (orders: Order[]) => void): Unsubscribe {
    return () => {}
  },

  subscribeToToday(callback: (orders: Order[]) => void): Unsubscribe {
    return () => {}
  }
}
