import { ProductTag } from '@/lib/types'

export const tagsService = {
  async getAll(): Promise<ProductTag[]> {
    return []
  },

  async getById(id: string): Promise<ProductTag | null> {
    return null
  },

  async create(tag: Omit<ProductTag, 'id'>): Promise<string> {
    return ''
  },

  async update(id: string, updates: Partial<ProductTag>): Promise<void> {
    return
  },

  async delete(id: string): Promise<void> {
    return
  }
}
