import { Cart, CartItem, Coupon, SalesCampaign, DiscountApplication } from './types'

export function calculateCartTotals(items: CartItem[], appliedCoupon?: Coupon | null, activeCampaigns?: SalesCampaign[]): Cart & { discounts?: DiscountApplication[] } {
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity)
  }, 0)
  
  const discounts: DiscountApplication[] = []
  let totalDiscount = 0

  if (activeCampaigns && activeCampaigns.length > 0) {
    const sortedCampaigns = [...activeCampaigns].sort((a, b) => b.priority - a.priority)
    
    for (const campaign of sortedCampaigns) {
      const campaignDiscount = applyCampaignDiscount(items, campaign, subtotal)
      if (campaignDiscount.discountAmount > 0) {
        discounts.push(campaignDiscount)
        totalDiscount += campaignDiscount.discountAmount
      }
    }
  }

  if (appliedCoupon) {
    const couponDiscount = applyCouponDiscount(items, appliedCoupon, subtotal)
    if (couponDiscount.discountAmount > 0) {
      discounts.push(couponDiscount)
      totalDiscount += couponDiscount.discountAmount
    }
  }

  const finalTotal = Math.max(0, subtotal - totalDiscount)
  
  return {
    items,
    subtotal: roundTo2Decimals(subtotal),
    vat: 0,
    total: roundTo2Decimals(finalTotal),
    discounts: discounts.length > 0 ? discounts : undefined
  }
}

export function applyCouponDiscount(items: CartItem[], coupon: Coupon, subtotal: number): DiscountApplication {
  let discountAmount = 0
  const applicableItems: string[] = []

  const eligibleItems = items.filter(item => {
    const categoryMatch = !coupon.applicableCategories || coupon.applicableCategories.length === 0 || 
                         coupon.applicableCategories.includes(item.product.category)
    const productMatch = !coupon.applicableProducts || coupon.applicableProducts.length === 0 || 
                        coupon.applicableProducts.includes(item.product.id)
    return categoryMatch && productMatch
  })

  if (eligibleItems.length === 0) {
    return {
      type: 'coupon',
      id: coupon.id,
      name: coupon.code,
      discountAmount: 0,
      appliedTo: []
    }
  }

  const eligibleSubtotal = eligibleItems.reduce((sum, item) => 
    sum + (item.product.price * item.quantity), 0
  )

  if (coupon.minPurchaseAmount && subtotal < coupon.minPurchaseAmount) {
    return {
      type: 'coupon',
      id: coupon.id,
      name: coupon.code,
      discountAmount: 0,
      appliedTo: []
    }
  }

  if (coupon.discountType === 'percentage') {
    discountAmount = (eligibleSubtotal * coupon.discountValue) / 100
    if (coupon.maxDiscountAmount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount)
    }
  } else if (coupon.discountType === 'fixed_amount') {
    discountAmount = Math.min(coupon.discountValue, eligibleSubtotal)
  }

  eligibleItems.forEach(item => applicableItems.push(item.product.id))

  return {
    type: 'coupon',
    id: coupon.id,
    name: coupon.code,
    discountAmount: roundTo2Decimals(discountAmount),
    appliedTo: applicableItems
  }
}

export function applyCampaignDiscount(items: CartItem[], campaign: SalesCampaign, subtotal: number): DiscountApplication {
  let discountAmount = 0
  const applicableItems: string[] = []

  const eligibleItems = items.filter(item => {
    const categoryMatch = !campaign.applicableCategories || campaign.applicableCategories.length === 0 || 
                         campaign.applicableCategories.includes(item.product.category)
    const productMatch = !campaign.applicableProducts || campaign.applicableProducts.length === 0 || 
                        campaign.applicableProducts.includes(item.product.id)
    return categoryMatch && productMatch
  })

  if (eligibleItems.length === 0) {
    return {
      type: 'campaign',
      id: campaign.id,
      name: campaign.name,
      discountAmount: 0,
      appliedTo: []
    }
  }

  const eligibleSubtotal = eligibleItems.reduce((sum, item) => 
    sum + (item.product.price * item.quantity), 0
  )

  if (campaign.discountType === 'percentage') {
    discountAmount = (eligibleSubtotal * campaign.discountValue) / 100
  } else if (campaign.discountType === 'fixed_amount') {
    discountAmount = Math.min(campaign.discountValue, eligibleSubtotal)
  } else if (campaign.discountType === 'buy_x_get_y' && campaign.buyQuantity && campaign.getQuantity) {
    eligibleItems.forEach(item => {
      const sets = Math.floor(item.quantity / (campaign.buyQuantity! + campaign.getQuantity!))
      const freeItems = sets * campaign.getQuantity!
      const itemDiscount = freeItems * item.product.price
      discountAmount += itemDiscount
      if (itemDiscount > 0) applicableItems.push(item.product.id)
    })
  }

  if (campaign.discountType !== 'buy_x_get_y') {
    eligibleItems.forEach(item => applicableItems.push(item.product.id))
  }

  return {
    type: 'campaign',
    id: campaign.id,
    name: campaign.name,
    discountAmount: roundTo2Decimals(discountAmount),
    appliedTo: applicableItems
  }
}

export function validateCoupon(coupon: Coupon, items: CartItem[], subtotal: number): { valid: boolean; message?: string } {
  const now = new Date()
  const startDate = new Date(coupon.startDate)
  const endDate = new Date(coupon.endDate)

  if (!coupon.isActive) {
    return { valid: false, message: 'This coupon is not active' }
  }

  if (now < startDate) {
    return { valid: false, message: 'This coupon is not yet valid' }
  }

  if (now > endDate) {
    return { valid: false, message: 'This coupon has expired' }
  }

  if (coupon.usageLimit === 'total_limit' && coupon.totalUsageLimit && coupon.timesUsed >= coupon.totalUsageLimit) {
    return { valid: false, message: 'This coupon has reached its usage limit' }
  }

  if (coupon.minPurchaseAmount && subtotal < coupon.minPurchaseAmount) {
    return { valid: false, message: `Minimum purchase of £${coupon.minPurchaseAmount.toFixed(2)} required` }
  }

  const eligibleItems = items.filter(item => {
    const categoryMatch = !coupon.applicableCategories || coupon.applicableCategories.length === 0 || 
                         coupon.applicableCategories.includes(item.product.category)
    const productMatch = !coupon.applicableProducts || coupon.applicableProducts.length === 0 || 
                        coupon.applicableProducts.includes(item.product.id)
    return categoryMatch && productMatch
  })

  if (eligibleItems.length === 0) {
    return { valid: false, message: 'No eligible items in your cart for this coupon' }
  }

  return { valid: true }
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
  return ['alcohol', 'tobacco', 'beer', 'disposable_electric'].includes(category)
}

export function hasAgeRestrictedItems(items: CartItem[]): boolean {
  return items.some(item => item.product.isAgeRestricted)
}
