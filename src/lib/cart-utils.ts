import { Cart, CartItem } from './types'

export const VAT_RATE = 0.2

export function calculateCartTotals(items: CartItem[]): Cart {
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity)
  }, 0)
  
  const vat = subtotal * VAT_RATE
  const total = subtotal + vat
  
  return {
    items,
    subtotal: roundTo2Decimals(subtotal),
    vat: roundTo2Decimals(vat),
    total: roundTo2Decimals(total)
  }
}

export function roundTo2Decimals(num: number): number {
  return Math.round(num * 100) / 100
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP'
  }).format(amount)
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function generateOrderNumber(): string {
  const timestamp = Date.now().toString().slice(-8)
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `KPS${timestamp}${random}`
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function isAgeRestrictedCategory(category: string): boolean {
  return ['alcohol', 'cigarettes', 'vapes'].includes(category)
}

export function hasAgeRestrictedItems(items: CartItem[]): boolean {
  return items.some(item => item.product.isAgeRestricted)
}
