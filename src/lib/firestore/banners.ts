import { PromotionalBanner } from '@/lib/types'

export const bannersService = {
  async getAll(): Promise<PromotionalBanner[]> {
    return []
  },

  async getActive(): Promise<PromotionalBanner[]> {
    return []
  },

  async getById(id: string): Promise<PromotionalBanner | null> {
    return null
  },

  async create(banner: Omit<PromotionalBanner, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    return ''
  },

  async update(id: string, updates: Partial<PromotionalBanner>): Promise<void> {
    return
  },

  async delete(id: string): Promise<void> {
    return
  },

  async reorder(bannerId: string, newOrder: number): Promise<void> {
    return
  }
}
