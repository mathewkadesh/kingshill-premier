import { useKV } from '@github/spark/hooks'
import { Product, PromotionalBanner } from '@/lib/types'
import { ProductSection } from '@/components/ProductSection'
import { BannerCarousel } from '@/components/BannerCarousel'
import { Button } from '@/components/ui/button'
import { ArrowRight, ShoppingBag, Clock, CalendarCheck, MapPin, ListChecks } from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'
import { useMemo } from 'react'

interface HomePageProps {
  onShopNowClick: () => void
}

export function HomePage({ onShopNowClick }: HomePageProps) {
  const [products] = useKV<Product[]>('products', [])
  const [banners] = useKV<PromotionalBanner[]>('promotional-banners', [])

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

  const newArrivals = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive && p.section?.includes('new_arrivals'))
      .slice(0, 10)
  }, [products])

  const featuredProducts = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive && p.section?.includes('featured'))
      .slice(0, 5)
  }, [products])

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
                    onClick={onShopNowClick}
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

      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 hover:shadow-lg transition-shadow bg-card">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Clock size={28} weight="duotone" className="text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Opening Hours</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Mon - Sat</p>
                    <p>8:00 AM - 6:00 PM</p>
                    <p className="font-medium text-foreground mt-2">Sunday</p>
                    <p>Closed</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow bg-card">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <CalendarCheck size={28} weight="duotone" className="text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Collection Days</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Monday - Saturday</p>
                    <p className="font-medium text-foreground mt-2">Collection Times:</p>
                    <p>10:00 AM - 5:30 PM</p>
                    <p className="text-xs mt-2 text-primary">Order by 2 PM for same-day collection</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow bg-card">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <MapPin size={28} weight="duotone" className="text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Our Location</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Kingshill Mart</p>
                    <p>123 Kingshill Road</p>
                    <p>London, SW19 2AB</p>
                    <p className="text-xs mt-2 text-primary">Serving local communities</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <ListChecks size={28} weight="duotone" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">How It Works</h3>
                  <div className="text-sm space-y-1 opacity-90">
                    <p>1. Browse & add to cart</p>
                    <p>2. Choose collection time</p>
                    <p>3. Pay securely online</p>
                    <p>4. Collect your order</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-primary/5 via-background to-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">How It Works</h2>
              <p className="text-muted-foreground text-lg md:text-xl">Three simple steps to fresh groceries</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 md:gap-6">
              <div className="text-center group">
                <div className="relative mb-6">
                  <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <span className="text-5xl">🛒</span>
                  </div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-xl shadow-lg">
                    1
                  </div>
                </div>
                <h3 className="font-bold text-xl md:text-2xl mb-3">Choose Items</h3>
                <p className="text-muted-foreground text-base leading-relaxed">Browse fresh groceries and add your favorites to the cart</p>
              </div>

              <div className="text-center group relative">
                <div className="hidden md:block absolute top-12 -left-8 w-16 h-1 bg-gradient-to-r from-primary to-accent"></div>
                <div className="relative mb-6">
                  <div className="w-24 h-24 bg-accent rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <span className="text-5xl">⏰</span>
                  </div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 bg-accent text-accent-foreground rounded-full flex items-center justify-center font-bold text-xl shadow-lg">
                    2
                  </div>
                </div>
                <h3 className="font-bold text-xl md:text-2xl mb-3">Pick Time</h3>
                <p className="text-muted-foreground text-base leading-relaxed">Select your preferred collection time at checkout</p>
              </div>

              <div className="text-center group relative">
                <div className="hidden md:block absolute top-12 -left-8 w-16 h-1 bg-gradient-to-r from-accent to-success"></div>
                <div className="relative mb-6">
                  <div className="w-24 h-24 bg-success rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <span className="text-5xl">📍</span>
                  </div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center font-bold text-xl shadow-lg">
                    3
                  </div>
                </div>
                <h3 className="font-bold text-xl md:text-2xl mb-3">Collect at Kings Hill</h3>
                <p className="text-muted-foreground text-base leading-relaxed">Pick up your order fresh and ready at our Kings Hill location</p>
              </div>
            </div>

            <div className="mt-12 text-center">
              <Button 
                size="lg" 
                className="rounded-2xl font-semibold text-lg px-10 py-6 h-auto shadow-2xl hover:shadow-xl transition-all"
                onClick={onShopNowClick}
              >
                Start Shopping Now
                <ArrowRight size={24} className="ml-2" weight="bold" />
              </Button>
            </div>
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
              onViewAll={onShopNowClick}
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
              onViewAll={onShopNowClick}
            />
          </div>
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className="py-8 md:py-12 bg-background">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="New Arrivals"
              description="Check out what's new in store"
              products={newArrivals}
              sectionType="new_arrivals"
              maxProducts={10}
              columns={5}
              onViewAll={onShopNowClick}
            />
          </div>
        </section>
      )}

      {popularProducts.length > 0 && (
        <section className="py-8 md:py-12 bg-card border-y border-border">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="Popular Products"
              description="Customer favorites this week"
              products={popularProducts}
              sectionType="popular"
              maxProducts={10}
              columns={5}
              onViewAll={onShopNowClick}
            />
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="py-8 md:py-12 bg-background">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <ProductSection
              title="Best Sellers"
              description="Top picks from our store"
              products={bestSellers}
              sectionType="best_sellers"
              maxProducts={10}
              columns={5}
              onViewAll={onShopNowClick}
            />
          </div>
        </section>
      )}

      <section className="py-12 bg-card border-y border-border">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-xl transition-shadow cursor-pointer" onClick={onShopNowClick}>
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

            <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer" onClick={onShopNowClick}>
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
              onClick={onShopNowClick}
            >
              Start Shopping
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
