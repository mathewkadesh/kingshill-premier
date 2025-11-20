import { useState, useMemo, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Product, ProductCategory, SalesCampaign, PromotionalBanner } from '@/lib/types'
import { ProductCard } from '@/components/ProductCard'
import { ProductSection } from '@/components/ProductSection'
import { BannerCarousel } from '@/components/BannerCarousel'
import { Button } from '@/components/ui/button'
import { ArrowRight, ShoppingBag, Package, Sparkle } from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'

const CATEGORIES: { value: ProductCategory | 'all'; label: string; emoji: string }[] = [
  { value: 'all', label: 'All', emoji: '🛒' },
  { value: 'news', label: 'News', emoji: '📰' },
  { value: 'tobacco', label: 'Tobacco', emoji: '🚬' },
  { value: 'confectionery', label: 'Confectionery', emoji: '🍬' },
  { value: 'crisps_snacks', label: 'Crisps & Snacks', emoji: '🥨' },
  { value: 'soft_drinks', label: 'Soft Drinks', emoji: '🥤' },
  { value: 'groceries', label: 'Groceries', emoji: '🥫' },
  { value: 'household_sundries', label: 'Household', emoji: '🧹' },
  { value: 'health_beauty', label: 'Health & Beauty', emoji: '💄' },
  { value: 'chilled_foods', label: 'Chilled Foods', emoji: '🥗' },
  { value: 'frozen_foods', label: 'Frozen Foods', emoji: '🧊' },
  { value: 'alcohol', label: 'Alcohol', emoji: '🍷' },
  { value: 'stationary', label: 'Stationary', emoji: '✏️' },
  { value: 'greeting_cards', label: 'Cards', emoji: '💌' },
  { value: 'fruit_veg', label: 'Fruit & Veg', emoji: '🥬' },
  { value: 'food_to_go', label: 'Food To Go', emoji: '🥪' },
  { value: 'seasonal', label: 'Seasonal', emoji: '🎁' },
  { value: 'cakes', label: 'Cakes', emoji: '🎂' },
  { value: 'stamps', label: 'Stamps', emoji: '📮' },
  { value: 'disposable_electric', label: 'Disposable Electric', emoji: '⚡' },
  { value: 'beer', label: 'Beer', emoji: '🍺' },
]

interface ProductListingPageProps {
  searchQuery?: string
}

export function ProductListingPage({ searchQuery = '' }: ProductListingPageProps) {
  const [products] = useKV<Product[]>('products', [])
  const [campaigns] = useKV<SalesCampaign[]>('sales-campaigns', [])
  const [banners] = useKV<PromotionalBanner[]>('promotional-banners', [])
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all')
  const productsRef = useRef<HTMLDivElement>(null)

  const activeCampaigns = useMemo(() => {
    const now = new Date()
    return (campaigns || [])
      .filter(c => 
        c.isActive && 
        new Date(c.startDate) <= now && 
        new Date(c.endDate) >= now &&
        c.bannerText
      )
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 3)
  }, [campaigns])

  const filteredProducts = useMemo(() => {
    let filtered = products || []

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      )
    }

    return filtered.filter(p => p.isActive)
  }, [products, selectedCategory, searchQuery])

  const popularProducts = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive && p.section?.includes('popular'))
      .slice(0, 10)
  }, [products])

  const bestSellers = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive && p.section?.includes('best_sellers'))
      .slice(0, 10)
  }, [products])

  const dailyDeals = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive && p.section?.includes('daily_deals'))
      .slice(0, 10)
  }, [products])

  const featuredProducts = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive && p.section?.includes('featured'))
      .slice(0, 5)
  }, [products])

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="py-6 md:py-8 bg-background">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          {banners && banners.length > 0 ? (
            <BannerCarousel 
              banners={banners} 
              autoPlayInterval={5000}
              onBannerClick={(banner) => {
                if (banner.ctaLink) {
                  const element = document.querySelector(banner.ctaLink)
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' })
                  }
                }
              }}
            />
          ) : (
            <Card className="relative overflow-hidden border-2 h-[300px] md:h-[400px] bg-gradient-to-br from-primary/10 via-background to-background">
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-10 right-10 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 left-10 w-96 h-96 bg-accent rounded-full blur-3xl"></div>
              </div>
              
              <div className="relative h-full flex flex-col justify-center px-8 md:px-12 lg:px-16">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 leading-tight">
                  Fresh Groceries
                  <br />
                  <span className="text-primary">Click & Collect</span>
                </h1>
                
                <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed">
                  Enjoy farm-fresh quality, affordable prices, and convenient collection.
                </p>
                
                <div>
                  <Button 
                    size="lg" 
                    className="text-base h-12 px-8 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow"
                    onClick={scrollToProducts}
                  >
                    Shop Now
                    <ArrowRight size={20} className="ml-2" weight="bold" />
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      {activeCampaigns.length > 0 && (
        <section className="py-6 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 border-b border-border">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <div className="space-y-3">
              {activeCampaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="rounded-xl p-4 md:p-6 text-center font-semibold shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                  style={{ 
                    backgroundColor: campaign.bannerColor || '#f3f4f6',
                    color: campaign.bannerColor ? '#000' : 'inherit'
                  }}
                  onClick={scrollToProducts}
                >
                  <div className="flex items-center justify-center gap-2 text-base md:text-lg">
                    <Sparkle weight="fill" size={20} />
                    <span>{campaign.bannerText}</span>
                    <Sparkle weight="fill" size={20} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-12 bg-card border-b border-border">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center md:text-left">Categories</h2>
          
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4 md:gap-6">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                onClick={() => {
                  setSelectedCategory(category.value)
                  scrollToProducts()
                }}
                className={`flex flex-col items-center gap-2 md:gap-3 group ${
                  selectedCategory === category.value ? 'text-primary' : 'text-foreground'
                }`}
              >
                <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-3xl md:text-4xl transition-all ${
                  selectedCategory === category.value 
                    ? 'bg-primary/10 ring-2 ring-primary shadow-lg' 
                    : 'bg-secondary group-hover:bg-primary/5 group-hover:shadow-md'
                }`}>
                  {category.emoji}
                </div>
                <span className={`text-xs md:text-sm font-medium text-center transition-colors ${
                  selectedCategory === category.value ? 'text-primary' : 'text-foreground group-hover:text-primary'
                }`}>
                  {category.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="py-8 md:py-12 bg-background">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="Featured Products"
              description="Hand-picked items just for you"
              products={featuredProducts}
              sectionType="featured"
              maxProducts={5}
              columns={5}
              onViewAll={scrollToProducts}
            />
          </div>
        </section>
      )}

      {dailyDeals.length > 0 && (
        <section className="py-8 md:py-12 bg-card border-y border-border">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="Daily Best Sales"
              description="Amazing deals you don't want to miss"
              products={dailyDeals}
              sectionType="daily_deals"
              maxProducts={10}
              columns={5}
              onViewAll={scrollToProducts}
            />
          </div>
        </section>
      )}

      {popularProducts.length > 0 && (
        <section className="py-8 md:py-12 bg-background">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="Popular Products"
              description="Customer favorites this week"
              products={popularProducts}
              sectionType="popular"
              maxProducts={10}
              columns={5}
              onViewAll={scrollToProducts}
            />
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="py-8 md:py-12 bg-card border-y border-border">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="Best Sellers"
              description="Top picks from our store"
              products={bestSellers}
              sectionType="best_sellers"
              maxProducts={10}
              columns={5}
              onViewAll={scrollToProducts}
            />
          </div>
        </section>
      )}

      <section className="py-12 bg-card">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-xl transition-shadow">
              <div className="p-8 md:p-10">
                <h3 className="text-2xl md:text-3xl font-bold mb-3 text-orange-900">
                  Fresh Vegetables and Fruit Basket
                </h3>
                <p className="text-orange-800 mb-6 text-sm md:text-base">
                  Save up to 20% on our freshest produce. Farm to table quality delivered daily.
                </p>
                <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-lg">
                  Shop Now
                  <ArrowRight size={18} className="ml-2" weight="bold" />
                </Button>
              </div>
              <div className="absolute -right-8 -bottom-8 text-9xl opacity-20">
                🥕
              </div>
            </Card>

            <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-xl transition-shadow">
              <div className="p-8 md:p-10">
                <h3 className="text-2xl md:text-3xl font-bold mb-3 text-emerald-900">
                  Power Up with Nature's Goodness
                </h3>
                <p className="text-emerald-800 mb-6 text-sm md:text-base">
                  Organic options available. Boost your health with our premium selection.
                </p>
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg">
                  View Collection
                  <ArrowRight size={18} className="ml-2" weight="bold" />
                </Button>
              </div>
              <div className="absolute -right-8 -bottom-8 text-9xl opacity-20">
                🥗
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section ref={productsRef} className="py-12 md:py-16 bg-background">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <Package size={32} weight="bold" className="text-primary" />
              <h2 className="text-2xl md:text-3xl font-bold">
                {selectedCategory === 'all' ? 'All Products' : CATEGORIES.find(c => c.value === selectedCategory)?.label}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {searchQuery ? `Search results for "${searchQuery}"` : `Showing ${filteredProducts.length} products`}
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-xl text-muted-foreground mb-2">No products found</p>
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'Try a different search term' : 'Check back soon for new items'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <ShoppingBag size={48} weight="bold" className="mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Get free delivery on orders above £50
            </h2>
            <p className="text-lg mb-6 opacity-90">
              Shop your daily essentials with ease. Fresh, fast, and delivered right to your doorstep.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              className="rounded-xl font-semibold shadow-lg"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Start Shopping
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
