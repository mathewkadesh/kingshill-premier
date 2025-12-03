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
      <section className="py-4 md:py-6 bg-background">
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
            <Card className="relative overflow-hidden border-2 h-[400px] md:h-[450px] lg:h-[500px] bg-gradient-to-br from-primary/10 via-background to-background">
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-10 right-10 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 left-10 w-96 h-96 bg-accent rounded-full blur-3xl"></div>
              </div>
              
              <div className="relative h-full flex flex-col justify-center px-6 md:px-12 lg:px-16">
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-3 md:mb-4 leading-tight">
                  Fresh Groceries
                  <br />
                  <span className="text-primary">Click & Collect</span>
                </h1>
                
                <p className="text-sm md:text-lg text-muted-foreground mb-6 md:mb-8 max-w-xl leading-relaxed">
                  Enjoy farm-fresh quality, affordable prices, and convenient collection.
                </p>
                
                <div>
                  <Button 
                    size="lg" 
                    className="text-base md:text-lg h-14 md:h-16 px-8 md:px-10 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all w-full sm:w-auto"
                    onClick={onShopNowClick}
                  >
                    Start Shopping
                    <ArrowRight size={20} className="ml-2" weight="bold" />
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      <section className="py-8 md:py-12 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <Card className="p-5 md:p-6 hover:shadow-lg transition-shadow bg-card">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="p-2.5 md:p-3 bg-primary/10 rounded-xl flex-shrink-0">
                  <Clock size={24} weight="duotone" className="text-primary md:w-7 md:h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base md:text-lg mb-2">Opening Hours</h3>
                  <div className="text-xs md:text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Mon - Sat</p>
                    <p>8:00 AM - 6:00 PM</p>
                    <p className="font-medium text-foreground mt-2">Sunday</p>
                    <p>Closed</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5 md:p-6 hover:shadow-lg transition-shadow bg-card">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="p-2.5 md:p-3 bg-primary/10 rounded-xl flex-shrink-0">
                  <CalendarCheck size={24} weight="duotone" className="text-primary md:w-7 md:h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base md:text-lg mb-2">Collection Days</h3>
                  <div className="text-xs md:text-sm text-muted-foreground space-y-1">
                    <p>Monday - Saturday</p>
                    <p className="font-medium text-foreground mt-2">Collection Times:</p>
                    <p>10:00 AM - 5:30 PM</p>
                    <p className="text-xs mt-2 text-primary">Order by 2 PM for same-day</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5 md:p-6 hover:shadow-lg transition-shadow bg-card">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="p-2.5 md:p-3 bg-primary/10 rounded-xl flex-shrink-0">
                  <MapPin size={24} weight="duotone" className="text-primary md:w-7 md:h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base md:text-lg mb-2">Our Location</h3>
                  <div className="text-xs md:text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Kingshill Mart</p>
                    <p>123 Kingshill Road</p>
                    <p>London, SW19 2AB</p>
                    <p className="text-xs mt-2 text-primary">Serving local communities</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5 md:p-6 hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="p-2.5 md:p-3 bg-white/20 rounded-xl flex-shrink-0">
                  <ListChecks size={24} weight="duotone" className="md:w-7 md:h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base md:text-lg mb-2">How It Works</h3>
                  <div className="text-xs md:text-sm space-y-1 opacity-90">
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

      <section className="py-12 md:py-16 bg-gradient-to-br from-primary/5 via-background to-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10 md:mb-12">
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4">How It Works</h2>
              <p className="text-muted-foreground text-base md:text-lg lg:text-xl">Three simple steps to fresh groceries</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
              <div className="text-center group">
                <div className="relative mb-5 md:mb-6">
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-primary rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <span className="text-4xl md:text-5xl">🛒</span>
                  </div>
                  <div className="absolute -top-2 -right-2 md:right-1/4 w-10 h-10 md:w-12 md:h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg md:text-xl shadow-lg">
                    1
                  </div>
                </div>
                <h3 className="font-bold text-lg md:text-xl lg:text-2xl mb-2 md:mb-3">Choose Items</h3>
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed px-2">Browse fresh groceries and add your favorites to the cart</p>
              </div>

              <div className="text-center group relative">
                <div className="hidden md:block absolute top-12 -left-8 w-16 h-1 bg-gradient-to-r from-primary to-accent"></div>
                <div className="relative mb-5 md:mb-6">
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-accent rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <span className="text-4xl md:text-5xl">⏰</span>
                  </div>
                  <div className="absolute -top-2 -right-2 md:right-1/4 w-10 h-10 md:w-12 md:h-12 bg-accent text-accent-foreground rounded-full flex items-center justify-center font-bold text-lg md:text-xl shadow-lg">
                    2
                  </div>
                </div>
                <h3 className="font-bold text-lg md:text-xl lg:text-2xl mb-2 md:mb-3">Pick Time</h3>
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed px-2">Select your preferred collection time at checkout</p>
              </div>

              <div className="text-center group relative">
                <div className="hidden md:block absolute top-12 -left-8 w-16 h-1 bg-gradient-to-r from-accent to-success"></div>
                <div className="relative mb-5 md:mb-6">
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-success rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <span className="text-4xl md:text-5xl">📍</span>
                  </div>
                  <div className="absolute -top-2 -right-2 md:right-1/4 w-10 h-10 md:w-12 md:h-12 bg-success text-success-foreground rounded-full flex items-center justify-center font-bold text-lg md:text-xl shadow-lg">
                    3
                  </div>
                </div>
                <h3 className="font-bold text-lg md:text-xl lg:text-2xl mb-2 md:mb-3">Collect at Kings Hill</h3>
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed px-2">Pick up your order fresh and ready at our Kings Hill location</p>
              </div>
            </div>

            <div className="mt-10 md:mt-12 text-center">
              <Button 
                size="lg" 
                className="rounded-2xl font-semibold text-base md:text-lg px-8 md:px-10 py-5 md:py-6 h-auto shadow-2xl hover:shadow-xl transition-all w-full sm:w-auto"
                onClick={onShopNowClick}
              >
                Start Shopping Now
                <ArrowRight size={20} className="ml-2 md:w-6 md:h-6" weight="bold" />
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

      <section className="py-8 md:py-12 bg-card border-y border-border">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <Card className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-xl transition-shadow cursor-pointer" onClick={onShopNowClick}>
              <div className="p-6 md:p-8 lg:p-10">
                <h3 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-3 text-orange-900">
                  Fresh Vegetables and Fruit Basket
                </h3>
                <p className="text-orange-800 mb-4 md:mb-6 text-xs md:text-sm lg:text-base leading-relaxed">
                  Save up to 20% on our freshest produce. Farm to table quality delivered daily.
                </p>
                <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-lg h-12 md:h-auto w-full sm:w-auto">
                  Shop Now
                  <ArrowRight size={18} className="ml-2" weight="bold" />
                </Button>
              </div>
              <div className="absolute -right-4 -bottom-4 md:-right-8 md:-bottom-8 text-6xl md:text-9xl opacity-20">
                🥕
              </div>
            </Card>

            <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer" onClick={onShopNowClick}>
              <div className="p-6 md:p-8 lg:p-10">
                <h3 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-3 text-emerald-900">
                  Power Up with Nature's Goodness
                </h3>
                <p className="text-emerald-800 mb-4 md:mb-6 text-xs md:text-sm lg:text-base leading-relaxed">
                  Organic options available. Boost your health with our premium selection.
                </p>
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg h-12 md:h-auto w-full sm:w-auto">
                  View Collection
                  <ArrowRight size={18} className="ml-2" weight="bold" />
                </Button>
              </div>
              <div className="absolute -right-4 -bottom-4 md:-right-8 md:-bottom-8 text-6xl md:text-9xl opacity-20">
                🥗
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <ShoppingBag size={40} weight="bold" className="mx-auto mb-3 md:mb-4 md:w-12 md:h-12" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 md:mb-4">
              Get free delivery on orders above £50
            </h2>
            <p className="text-base md:text-lg mb-5 md:mb-6 opacity-90 leading-relaxed">
              Shop your daily essentials with ease. Fresh, fast, and delivered right to your doorstep.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              className="rounded-xl font-semibold shadow-lg h-12 md:h-auto w-full sm:w-auto"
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
