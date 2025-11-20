export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: ProductCategory
  imageUrl?: string
  stock: number
  isAgeRestricted: boolean
  isActive: boolean
  tags?: string[]
  section?: ProductSectionType[]
  createdAt: string
  updatedAt: string
}

export type ProductCategory = 
  | 'news' 
  | 'tobacco' 
  | 'confectionery' 
  | 'crisps_snacks' 
  | 'soft_drinks' 
  | 'groceries' 
  | 'household_sundries' 
  | 'health_beauty' 
  | 'chilled_foods' 
  | 'frozen_foods' 
  | 'alcohol' 
  | 'stationary' 
  | 'greeting_cards' 
  | 'fruit_veg' 
  | 'food_to_go' 
  | 'seasonal' 
  | 'cakes' 
  | 'stamps' 
  | 'disposable_electric'
  | 'beer'

export interface CartItem {
  product: Product
  quantity: number
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  vat: number
  total: number
}

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: 'customer' | 'admin'
  savedPaymentMethods: SavedPaymentMethod[]
  createdAt: string
}

export interface SavedPaymentMethod {
  id: string
  type: 'card' | 'wallet'
  last4?: string
  cardBrand?: string
  isDefault: boolean
}

export interface CollectionSlot {
  date: string
  time: string
  available: boolean
}

export interface Order {
  id: string
  orderNumber: string
  customerId?: string
  customerEmail: string
  customerName: string
  customerPhone?: string
  items: CartItem[]
  subtotal: number
  vat: number
  total: number
  status: OrderStatus
  collectionDate: string
  collectionTime: string
  paymentMethod: string
  hasAgeRestricted: boolean
  requiresIdCheck: boolean
  createdAt: string
  collectedAt?: string
  notes?: string
}

export type OrderStatus = 
  | 'pending_collection' 
  | 'collected' 
  | 'completed' 
  | 'cancelled'

export interface AuthCredentials {
  email: string
  password: string
}

export interface RegisterData extends AuthCredentials {
  name: string
  phone: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface OrderStats {
  totalOrders: number
  pendingOrders: number
  totalRevenue: number
  todayOrders: number
}

export interface ProductStats {
  topProducts: Array<{
    product: Product
    quantitySold: number
    revenue: number
  }>
  lowStockProducts: Product[]
}

export type SeasonalTheme = 
  | 'default' 
  | 'christmas' 
  | 'halloween' 
  | 'valentine' 
  | 'easter' 
  | 'summer'
  | 'spring'
  | 'blackfriday'

export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  background: string
  foreground: string
}

export interface ThemeVisuals {
  emoji: string
  backgroundEmojis: string[]
  backgroundPattern?: string
  imageUrl?: string
}

export interface ThemeCustomization {
  customColors?: Partial<ThemeColors>
}

export interface EnhancedTheme {
  name: string
  description: string
  colors: ThemeColors
  visuals: ThemeVisuals
}

export type DiscountType = 'percentage' | 'fixed_amount' | 'buy_x_get_y' | 'free_shipping'
export type PromotionStatus = 'active' | 'scheduled' | 'expired' | 'disabled'
export type CouponUsageLimit = 'unlimited' | 'once_per_customer' | 'total_limit'

export interface Coupon {
  id: string
  code: string
  description: string
  discountType: DiscountType
  discountValue: number
  minPurchaseAmount?: number
  maxDiscountAmount?: number
  applicableCategories?: ProductCategory[]
  applicableProducts?: string[]
  usageLimit: CouponUsageLimit
  totalUsageLimit?: number
  timesUsed: number
  startDate: string
  endDate: string
  status: PromotionStatus
  isActive: boolean
  images?: string[]
  createdAt: string
  updatedAt: string
}

export interface SalesCampaign {
  id: string
  name: string
  description: string
  discountType: DiscountType
  discountValue: number
  buyQuantity?: number
  getQuantity?: number
  applicableCategories?: ProductCategory[]
  applicableProducts?: string[]
  startDate: string
  endDate: string
  status: PromotionStatus
  isActive: boolean
  priority: number
  bannerText?: string
  bannerColor?: string
  images?: string[]
  createdAt: string
  updatedAt: string
}

export interface PromotionStats {
  totalCoupons: number
  activeCoupons: number
  totalCampaigns: number
  activeCampaigns: number
  totalDiscountGiven: number
  couponsUsedCount: number
}

export interface DiscountApplication {
  type: 'coupon' | 'campaign'
  id: string
  name: string
  discountAmount: number
  appliedTo: string[]
}

export interface PromotionalBanner {
  id: string
  title: string
  subtitle?: string
  ctaText?: string
  ctaLink?: string
  imageUrl: string
  backgroundColor?: string
  textColor?: string
  order: number
  isActive: boolean
  startDate?: string
  endDate?: string
  createdAt: string
  updatedAt: string
}

export interface ProductTag {
  id: string
  name: string
  color: string
  backgroundColor: string
  icon?: string
}

export type ProductSectionType = 
  | 'popular' 
  | 'best_sellers' 
  | 'daily_deals'
  | 'new_arrivals'
  | 'featured'

export interface SMSNotification {
  id: string
  orderId: string
  orderNumber: string
  phoneNumber: string
  message: string
  status: 'pending' | 'sent' | 'failed'
  sentAt?: string
  createdAt: string
  eventType: 'order_placed' | 'order_ready' | 'collection_reminder' | 'order_collected' | 'order_cancelled'
}
