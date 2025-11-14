import { Product, ProductCategory } from '@/lib/types'

type Unsubscribe = () => void

export const productsService = {
  async getAll(): Promise<Product[]> {
    return []
  },

  async getById(id: string): Promise<Product | null> {
    return null
  },

  async getByCategory(category: ProductCategory): Promise<Product[]> {
    return []
  },

  async getActive(): Promise<Product[]> {
    return []
  },

  async getLowStock(threshold: number = 10): Promise<Product[]> {
    return []
  },

  async create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    return ''
  },

  async update(id: string, updates: Partial<Product>): Promise<void> {
    return
  },

  async delete(id: string): Promise<void> {
    return
  },

  async updateStock(id: string, quantity: number): Promise<void> {
    return
  },

  async bulkUpdateStock(updates: Array<{ id: string; quantity: number }>): Promise<void> {
    return
  },

  async search(searchTerm: string): Promise<Product[]> {
    return []
  },

  subscribeToAll(callback: (products: Product[]) => void): Unsubscribe {
    return () => {}
  },

  subscribeToActive(callback: (products: Product[]) => void): Unsubscribe {
    return () => {}
  },

  subscribeToLowStock(threshold: number, callback: (products: Product[]) => void): Unsubscribe {
    return () => {}
  },

  subscribeToProduct(id: string, callback: (product: Product | null) => void): Unsubscribe {
    return () => {}
  }
}
