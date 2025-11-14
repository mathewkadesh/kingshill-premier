import { Coupon, SalesCampaign } from '@/lib/types'

export const couponsService = {
  async getAll(): Promise<Coupon[]> {
    return []
  },

  async getById(id: string): Promise<Coupon | null> {
    return null
  },

  async getByCode(code: string): Promise<Coupon | null> {
    return null
  },

  async getActive(): Promise<Coupon[]> {
    return []
  },

  async create(coupon: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    return ''
  },

  async update(id: string, updates: Partial<Coupon>): Promise<void> {
    return
  },

  async delete(id: string): Promise<void> {
    return
  },

  async incrementUsage(id: string): Promise<void> {
    return
  }
}

export const campaignsService = {
  async getAll(): Promise<SalesCampaign[]> {
    return []
  },

  async getById(id: string): Promise<SalesCampaign | null> {
    return null
  },

  async getActive(): Promise<SalesCampaign[]> {
    return []
  },

  async create(campaign: Omit<SalesCampaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    return ''
  },

  async update(id: string, updates: Partial<SalesCampaign>): Promise<void> {
    return
  },

  async delete(id: string): Promise<void> {
    return
  }
}
