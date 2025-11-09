import {
  productsService,
  ordersService,
  usersService,
  couponsService,
  campaignsService,
  bannersService,
  tagsService
} from './firestore'
import { Product, Order, Coupon, SalesCampaign, PromotionalBanner, ProductTag } from './types'

export const firestoreSync = {
  async syncProductsToFirestore(products: Product[]): Promise<void> {
    console.log(`Syncing ${products.length} products to Firestore...`)
    
    for (const product of products) {
      try {
        const { id, createdAt, updatedAt, ...productData } = product
        
        if (id && id.length > 0) {
          await productsService.update(id, productData)
        } else {
          await productsService.create(productData)
        }
      } catch (error) {
        console.error(`Failed to sync product ${product.name}:`, error)
      }
    }
    
    console.log('✅ Products synced to Firestore')
  },

  async syncProductsFromFirestore(): Promise<Product[]> {
    console.log('Fetching products from Firestore...')
    const products = await productsService.getAll()
    console.log(`✅ Fetched ${products.length} products from Firestore`)
    return products
  },

  async syncOrdersToFirestore(orders: Order[]): Promise<void> {
    console.log(`Syncing ${orders.length} orders to Firestore...`)
    
    for (const order of orders) {
      try {
        const { id, createdAt, ...orderData } = order
        
        if (id && id.length > 0) {
          await ordersService.update(id, orderData)
        } else {
          await ordersService.create(orderData)
        }
      } catch (error) {
        console.error(`Failed to sync order ${order.orderNumber}:`, error)
      }
    }
    
    console.log('✅ Orders synced to Firestore')
  },

  async syncOrdersFromFirestore(): Promise<Order[]> {
    console.log('Fetching orders from Firestore...')
    const orders = await ordersService.getAll()
    console.log(`✅ Fetched ${orders.length} orders from Firestore`)
    return orders
  },

  async syncCouponsToFirestore(coupons: Coupon[]): Promise<void> {
    console.log(`Syncing ${coupons.length} coupons to Firestore...`)
    
    for (const coupon of coupons) {
      try {
        const { id, createdAt, updatedAt, ...couponData } = coupon
        
        if (id && id.length > 0) {
          await couponsService.update(id, couponData)
        } else {
          await couponsService.create(couponData)
        }
      } catch (error) {
        console.error(`Failed to sync coupon ${coupon.code}:`, error)
      }
    }
    
    console.log('✅ Coupons synced to Firestore')
  },

  async syncCouponsFromFirestore(): Promise<Coupon[]> {
    console.log('Fetching coupons from Firestore...')
    const coupons = await couponsService.getAll()
    console.log(`✅ Fetched ${coupons.length} coupons from Firestore`)
    return coupons
  },

  async syncCampaignsToFirestore(campaigns: SalesCampaign[]): Promise<void> {
    console.log(`Syncing ${campaigns.length} campaigns to Firestore...`)
    
    for (const campaign of campaigns) {
      try {
        const { id, createdAt, updatedAt, ...campaignData } = campaign
        
        if (id && id.length > 0) {
          await campaignsService.update(id, campaignData)
        } else {
          await campaignsService.create(campaignData)
        }
      } catch (error) {
        console.error(`Failed to sync campaign ${campaign.name}:`, error)
      }
    }
    
    console.log('✅ Campaigns synced to Firestore')
  },

  async syncCampaignsFromFirestore(): Promise<SalesCampaign[]> {
    console.log('Fetching campaigns from Firestore...')
    const campaigns = await campaignsService.getAll()
    console.log(`✅ Fetched ${campaigns.length} campaigns from Firestore`)
    return campaigns
  },

  async syncBannersToFirestore(banners: PromotionalBanner[]): Promise<void> {
    console.log(`Syncing ${banners.length} banners to Firestore...`)
    
    for (const banner of banners) {
      try {
        const { id, createdAt, updatedAt, ...bannerData } = banner
        
        if (id && id.length > 0) {
          await bannersService.update(id, bannerData)
        } else {
          await bannersService.create(bannerData)
        }
      } catch (error) {
        console.error(`Failed to sync banner ${banner.title}:`, error)
      }
    }
    
    console.log('✅ Banners synced to Firestore')
  },

  async syncBannersFromFirestore(): Promise<PromotionalBanner[]> {
    console.log('Fetching banners from Firestore...')
    const banners = await bannersService.getAll()
    console.log(`✅ Fetched ${banners.length} banners from Firestore`)
    return banners
  },

  async syncTagsToFirestore(tags: ProductTag[]): Promise<void> {
    console.log(`Syncing ${tags.length} tags to Firestore...`)
    
    for (const tag of tags) {
      try {
        const { id, ...tagData } = tag
        
        if (id && id.length > 0) {
          await tagsService.update(id, tagData)
        } else {
          await tagsService.create(tagData)
        }
      } catch (error) {
        console.error(`Failed to sync tag ${tag.name}:`, error)
      }
    }
    
    console.log('✅ Tags synced to Firestore')
  },

  async syncTagsFromFirestore(): Promise<ProductTag[]> {
    console.log('Fetching tags from Firestore...')
    const tags = await tagsService.getAll()
    console.log(`✅ Fetched ${tags.length} tags from Firestore`)
    return tags
  },

  async syncAllToFirestore(data: {
    products?: Product[]
    orders?: Order[]
    coupons?: Coupon[]
    campaigns?: SalesCampaign[]
    banners?: PromotionalBanner[]
    tags?: ProductTag[]
  }): Promise<void> {
    console.log('🔄 Starting full sync to Firestore...')
    
    if (data.products) await this.syncProductsToFirestore(data.products)
    if (data.orders) await this.syncOrdersToFirestore(data.orders)
    if (data.coupons) await this.syncCouponsToFirestore(data.coupons)
    if (data.campaigns) await this.syncCampaignsToFirestore(data.campaigns)
    if (data.banners) await this.syncBannersToFirestore(data.banners)
    if (data.tags) await this.syncTagsToFirestore(data.tags)
    
    console.log('✅ Full sync to Firestore completed')
  },

  async syncAllFromFirestore(): Promise<{
    products: Product[]
    orders: Order[]
    coupons: Coupon[]
    campaigns: SalesCampaign[]
    banners: PromotionalBanner[]
    tags: ProductTag[]
  }> {
    console.log('🔄 Starting full sync from Firestore...')
    
    const [products, orders, coupons, campaigns, banners, tags] = await Promise.all([
      this.syncProductsFromFirestore(),
      this.syncOrdersFromFirestore(),
      this.syncCouponsFromFirestore(),
      this.syncCampaignsFromFirestore(),
      this.syncBannersFromFirestore(),
      this.syncTagsFromFirestore()
    ])
    
    console.log('✅ Full sync from Firestore completed')
    
    return { products, orders, coupons, campaigns, banners, tags }
  }
}
