import { User, SavedPaymentMethod } from '@/lib/types'

export const usersService = {
  async getById(id: string): Promise<User | null> {
    return null
  },

  async create(id: string, user: Omit<User, 'id' | 'createdAt'>): Promise<void> {
    return
  },

  async update(id: string, updates: Partial<User>): Promise<void> {
    return
  },

  async addPaymentMethod(id: string, paymentMethod: SavedPaymentMethod): Promise<void> {
    return
  },

  async removePaymentMethod(id: string, paymentMethodId: string): Promise<void> {
    return
  },

  async setDefaultPaymentMethod(id: string, paymentMethodId: string): Promise<void> {
    return
  }
}
