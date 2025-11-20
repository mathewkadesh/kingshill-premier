import { useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Product, SalesCampaign, Coupon } from '@/lib/types'
import { ProductCard } from '@/components/ProductCard'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sparkle, Tag } from '@phosphor-icons/react'

interface PromotionsPageProps {
  onBackToShop?: () => void
}

export function PromotionsPage({ onBackToShop }: PromotionsPageProps) {
  const [products] = useKV<Product[]>('products', [])
  const [campaigns] = useKV<SalesCampaign[]>('sales-campaigns', [])
  const [coupons] = useKV<Coupon[]>('coupons', [])

  const activeCampaigns = useMemo(() => {
    const now = new Date()
    return (campaigns || []).filter(c => 
      c.isActive && 
      new Date(c.startDate) <= now && 
      new Date(c.endDate) >= now
    )
  }, [campaigns])

  const activeCoupons = useMemo(() => {
    const now = new Date()
    return (coupons || []).filter(c => 
      c.isActive && 
      new Date(c.startDate) <= now && 
      new Date(c.endDate) >= now
    )
  }, [coupons])

  const promotionalProducts = useMemo(() => {
    const activeProducts = (products || []).filter(p => p.isActive)
    const productMap = new Map<string, { product: Product; promotions: Array<{ type: 'campaign' | 'coupon', name: string, discountValue: number, discountType: string, images?: string[] }> }>()

    activeCampaigns.forEach(campaign => {
      if (campaign.applicableProducts && campaign.applicableProducts.length > 0) {
        campaign.applicableProducts.forEach(productId => {
          const product = activeProducts.find(p => p.id === productId)
          if (product) {
            if (!productMap.has(productId)) {
              productMap.set(productId, { product, promotions: [] })
            }
            productMap.get(productId)!.promotions.push({
              type: 'campaign',
              name: campaign.name,
              discountValue: campaign.discountValue,
              discountType: campaign.discountType,
              images: campaign.images
            })
          }
        })
      } else if (campaign.applicableCategories && campaign.applicableCategories.length > 0) {
        activeProducts
          .filter(p => campaign.applicableCategories!.includes(p.category))
          .forEach(product => {
            if (!productMap.has(product.id)) {
              productMap.set(product.id, { product, promotions: [] })
            }
            productMap.get(product.id)!.promotions.push({
              type: 'campaign',
              name: campaign.name,
              discountValue: campaign.discountValue,
              discountType: campaign.discountType,
              images: campaign.images
            })
          })
      }
    })

    activeCoupons.forEach(coupon => {
      if (coupon.applicableProducts && coupon.applicableProducts.length > 0) {
        coupon.applicableProducts.forEach(productId => {
          const product = activeProducts.find(p => p.id === productId)
          if (product) {
            if (!productMap.has(productId)) {
              productMap.set(productId, { product, promotions: [] })
            }
            productMap.get(productId)!.promotions.push({
              type: 'coupon',
              name: coupon.description,
              discountValue: coupon.discountValue,
              discountType: coupon.discountType,
              images: coupon.images
            })
          }
        })
      } else if (coupon.applicableCategories && coupon.applicableCategories.length > 0) {
        activeProducts
          .filter(p => coupon.applicableCategories!.includes(p.category))
          .forEach(product => {
            if (!productMap.has(product.id)) {
              productMap.set(product.id, { product, promotions: [] })
            }
            productMap.get(product.id)!.promotions.push({
              type: 'coupon',
              name: coupon.description,
              discountValue: coupon.discountValue,
              discountType: coupon.discountType,
              images: coupon.images
            })
          })
      }
    })

    return Array.from(productMap.values())
  }, [products, activeCampaigns, activeCoupons])

  return (
    <div className="min-h-screen bg-background">
      <section className="py-8 md:py-12 bg-gradient-to-br from-sale/10 via-background to-primary/5 border-b border-border">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-sale/10 text-sale px-4 py-2 rounded-full mb-4">
              <Sparkle weight="fill" size={20} />
              <span className="font-semibold text-sm">Active Promotions</span>
              <Sparkle weight="fill" size={20} />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Amazing Deals & Promotions
            </h1>
            
            <p className="text-lg text-muted-foreground mb-6">
              Discover exclusive discounts on your favorite products. Save big on quality items!
            </p>

            {(activeCampaigns.length > 0 || activeCoupons.length > 0) && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {activeCampaigns.length > 0 && (
                  <Badge className="bg-primary text-primary-foreground px-4 py-2 text-sm">
                    {activeCampaigns.length} Active Campaign{activeCampaigns.length !== 1 ? 's' : ''}
                  </Badge>
                )}
                {activeCoupons.length > 0 && (
                  <Badge className="bg-accent text-accent-foreground px-4 py-2 text-sm">
                    {activeCoupons.length} Active Coupon{activeCoupons.length !== 1 ? 's' : ''}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {activeCampaigns.length > 0 && (
        <section className="py-8 md:py-12 bg-card border-b border-border">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
              <Sparkle weight="fill" className="text-primary" />
              Active Campaigns
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {activeCampaigns.map((campaign) => (
                <Card 
                  key={campaign.id}
                  className="overflow-hidden border-2 hover:shadow-lg transition-shadow"
                  style={{ 
                    borderColor: campaign.bannerColor || undefined,
                  }}
                >
                  {campaign.images && campaign.images.length > 0 && (
                    <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 overflow-hidden">
                      <img 
                        src={campaign.images[0]} 
                        alt={campaign.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="font-bold text-xl mb-2">{campaign.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{campaign.description}</p>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Badge 
                        className="text-sm px-3 py-1"
                        style={{ 
                          backgroundColor: campaign.bannerColor || undefined,
                        }}
                      >
                        {campaign.discountType === 'percentage' && `${campaign.discountValue}% OFF`}
                        {campaign.discountType === 'fixed_amount' && `£${campaign.discountValue} OFF`}
                        {campaign.discountType === 'buy_x_get_y' && `Buy ${campaign.buyQuantity} Get ${campaign.getQuantity} FREE`}
                      </Badge>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      Valid until: {new Date(campaign.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeCoupons.length > 0 && (
        <section className="py-8 md:py-12 bg-background border-b border-border">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
              <Tag weight="fill" className="text-accent" />
              Available Coupons
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {activeCoupons.map((coupon) => (
                <Card 
                  key={coupon.id}
                  className="overflow-hidden border-2 border-dashed border-accent hover:shadow-lg transition-shadow"
                >
                  {coupon.images && coupon.images.length > 0 && (
                    <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 overflow-hidden">
                      <img 
                        src={coupon.images[0]} 
                        alt={coupon.description}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="outline" className="text-sm px-3 py-1 font-mono font-bold border-2">
                        {coupon.code}
                      </Badge>
                      <Badge className="bg-accent text-accent-foreground">
                        {coupon.discountType === 'percentage' && `${coupon.discountValue}% OFF`}
                        {coupon.discountType === 'fixed_amount' && `£${coupon.discountValue} OFF`}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3">{coupon.description}</p>
                    
                    {coupon.minPurchaseAmount && (
                      <p className="text-xs text-muted-foreground mb-2">
                        Min. purchase: £{coupon.minPurchaseAmount.toFixed(2)}
                      </p>
                    )}
                    
                    <div className="text-xs text-muted-foreground">
                      Valid until: {new Date(coupon.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-12 md:py-16 bg-card">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Products on Promotion
            </h2>
            <p className="text-muted-foreground">
              {promotionalProducts.length > 0 
                ? `${promotionalProducts.length} products with special offers`
                : 'No promotional products available at the moment'}
            </p>
          </div>

          {promotionalProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🎁</div>
              <p className="text-xl text-muted-foreground mb-2">No promotions available</p>
              <p className="text-sm text-muted-foreground">
                Check back soon for exciting deals and offers!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
              {promotionalProducts.map(({ product, promotions }) => (
                <div key={product.id} className="relative">
                  <ProductCard product={product} />
                  {promotions.length > 0 && (
                    <div className="absolute -top-2 -right-2 z-10">
                      <Badge className="bg-sale text-sale-foreground px-3 py-1.5 text-xs font-bold shadow-lg rounded-full animate-pulse">
                        <Sparkle weight="fill" size={12} className="mr-1" />
                        SALE
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
