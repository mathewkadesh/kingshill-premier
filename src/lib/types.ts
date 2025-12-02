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
  cancellationReason?: CancellationReason
  cancellationDetails?: string
  unavailableItems?: UnavailableItem[]
}

export type OrderStatus = 
  | 'pending' 
  | 'preparing' 
  | 'ready_to_collect' 
  | 'collected' 
  | 'completed' 
  | 'cancelled'

export type CancellationReason = 
  | 'customer_request'
  | 'products_unavailable'
  | 'payment_issue'
  | 'collection_time_unavailable'
  | 'duplicate_order'
  | 'other'

export interface UnavailableItem {
  productId: string
  productName: string
  quantity: number
  reason: string
}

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
  eventType: NotificationEventType
}

export type NotificationEventType = 'order_placed' | 'order_preparing' | 'order_ready' | 'order_collected' | 'order_cancelled'

export interface NotificationTemplate {
  id: string
  eventType: NotificationEventType
  subject?: string
  smsTemplate: string
  emailTemplate?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export const DEFAULT_NOTIFICATION_TEMPLATES: Record<NotificationEventType, NotificationTemplate> = {
  order_placed: {
    id: 'template_order_placed',
    eventType: 'order_placed',
    subject: 'Order Confirmation - Kingshill Mart',
    smsTemplate: 'Hi {{customerName}}, your order #{{orderNumber}} has been placed successfully! Collect on {{collectionDate}} at {{collectionTime}}. Total: £{{total}}. Thank you!',
    emailTemplate: '<p>Hi {{customerName}},</p><p>Your order #{{orderNumber}} has been confirmed!</p><p><strong>Collection Details:</strong><br>Date: {{collectionDate}}<br>Time: {{collectionTime}}</p><p><strong>Total:</strong> £{{total}}</p><p>Thank you for shopping with us!</p>',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  order_preparing: {
    id: 'template_order_preparing',
    eventType: 'order_preparing',
    subject: 'Your Order is Being Prepared - Kingshill Mart',
    smsTemplate: 'Hi {{customerName}}, great news! We\'re now preparing your order #{{orderNumber}}. It will be ready soon for collection on {{collectionDate}} at {{collectionTime}}.',
    emailTemplate: '<p>Hi {{customerName}},</p><p>Your order #{{orderNumber}} is now being prepared by our team!</p><p>We\'ll notify you as soon as it\'s ready for collection.</p><p><strong>Collection Details:</strong><br>Date: {{collectionDate}}<br>Time: {{collectionTime}}</p>',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  order_ready: {
    id: 'template_order_ready',
    eventType: 'order_ready',
    subject: 'Your Order is Ready to Collect - Kingshill Mart',
    smsTemplate: 'Hi {{customerName}}, your order #{{orderNumber}} is ready for collection! Please collect on {{collectionDate}} at {{collectionTime}}. See you soon!',
    emailTemplate: '<p>Hi {{customerName}},</p><p>Your order #{{orderNumber}} is ready to collect!</p><p><strong>Collection Details:</strong><br>Date: {{collectionDate}}<br>Time: {{collectionTime}}</p><p>Please bring this confirmation with you. If collecting age-restricted items, valid ID will be required.</p>',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  order_collected: {
    id: 'template_order_collected',
    eventType: 'order_collected',
    subject: 'Thank You for Your Order - Kingshill Mart',
    smsTemplate: 'Hi {{customerName}}, thank you for collecting order #{{orderNumber}}! We hope to see you again soon at Kingshill Mart.',
    emailTemplate: '<p>Hi {{customerName}},</p><p>Thank you for collecting your order #{{orderNumber}}!</p><p>We appreciate your business and hope you enjoy your items.</p><p>See you again soon!</p>',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  order_cancelled: {
    id: 'template_order_cancelled',
    eventType: 'order_cancelled',
    subject: 'Order Cancelled - Kingshill Mart',
    smsTemplate: 'Hi {{customerName}}, your order #{{orderNumber}} has been cancelled. {{cancellationReason}}{{unavailableProducts}} If you have any questions, please contact us. We apologize for any inconvenience.',
    emailTemplate: '<p>Hi {{customerName}},</p><p>Your order #{{orderNumber}} has been cancelled.</p><p><strong>Reason:</strong> {{cancellationReason}}</p>{{unavailableProducts}}<p>If you have any questions or concerns, please don\'t hesitate to contact us.</p><p>We apologize for any inconvenience.</p>',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}

export interface CustomerNotificationPreferences {
  userId: string
  smsNotifications: {
    orderPlaced: boolean
    orderPreparing: boolean
    orderReady: boolean
    orderCollected: boolean
    orderCancelled: boolean
  }
  emailNotifications: {
    orderPlaced: boolean
    orderPreparing: boolean
    orderReady: boolean
    orderCollected: boolean
    orderCancelled: boolean
  }
  marketing: {
    smsPromotions: boolean
    emailPromotions: boolean
    newProducts: boolean
    specialOffers: boolean
    weeklyDeals: boolean
  }
  preferences: {
    quietHoursEnabled: boolean
    quietHoursStart?: string
    quietHoursEnd?: string
    preferredContactMethod: 'sms' | 'email' | 'both'
  }
  updatedAt: string
}

export const DEFAULT_NOTIFICATION_PREFERENCES: Omit<CustomerNotificationPreferences, 'userId'> = {
  smsNotifications: {
    orderPlaced: true,
    orderPreparing: true,
    orderReady: true,
    orderCollected: true,
    orderCancelled: true
  },
  emailNotifications: {
    orderPlaced: true,
    orderPreparing: false,
    orderReady: true,
    orderCollected: false,
    orderCancelled: true
  },
  marketing: {
    smsPromotions: false,
    emailPromotions: true,
    newProducts: false,
    specialOffers: true,
    weeklyDeals: false
  },
  preferences: {
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
    preferredContactMethod: 'both'
  },
  updatedAt: new Date().toISOString()
}

export type MarketingCampaignType = 'promotional' | 'new_product' | 'weekly_deals' | 'special_offer' | 'seasonal' | 'custom'
export type CampaignStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled'
export type CampaignAudienceType = 'all' | 'marketing_opt_in' | 'specific_preference' | 'custom'
export type CampaignDeliveryChannel = 'sms' | 'email' | 'both'

export interface MarketingCampaign {
  id: string
  name: string
  description: string
  type: MarketingCampaignType
  status: CampaignStatus
  deliveryChannel: CampaignDeliveryChannel
  audienceType: CampaignAudienceType
  audienceFilters: {
    smsPromotions?: boolean
    emailPromotions?: boolean
    newProducts?: boolean
    specialOffers?: boolean
    weeklyDeals?: boolean
    customUserIds?: string[]
  }
  scheduledDate: string
  scheduledTime: string
  sendImmediately: boolean
  content: {
    smsMessage?: string
    emailSubject?: string
    emailBody?: string
  }
  linkedPromotion?: string
  linkedProducts?: string[]
  linkedCategories?: ProductCategory[]
  estimatedAudience: number
  actualRecipients?: number
  sentCount?: number
  failedCount?: number
  deliveredAt?: string
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface CampaignDeliveryLog {
  id: string
  campaignId: string
  userId: string
  userEmail: string
  userName: string
  userPhone?: string
  channel: 'sms' | 'email'
  status: 'pending' | 'sent' | 'delivered' | 'failed'
  message: string
  sentAt?: string
  deliveredAt?: string
  error?: string
  createdAt: string
}

export interface CampaignStats {
  totalCampaigns: number
  scheduledCampaigns: number
  activeCampaigns: number
  completedCampaigns: number
  totalRecipients: number
  successRate: number
}
