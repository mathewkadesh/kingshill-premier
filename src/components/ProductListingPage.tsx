import { useState, useMemo, useRef, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Product, ProductCategory } from '@/lib/types'
import { ProductCard } from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MagnifyingGlass, ArrowRight, Sparkle } from '@phosphor-icons/react'

const CATEGORIES: { value: ProductCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Products' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'drinks', label: 'Drinks' },
  { value: 'household', label: 'Household' },
  { value: 'alcohol', label: 'Alcohol' },
  { value: 'cigarettes', label: 'Cigarettes' },
  { value: 'vapes', label: 'Vapes' },
]

export function ProductListingPage() {
  const [products] = useKV<Product[]>('products', [])
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const productsRef = useRef<HTMLDivElement>(null)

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

  const featuredProducts = useMemo(() => {
    return (products || []).filter(p => p.isActive).slice(0, 6)
  }, [products])

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-background via-background to-muted overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent"></div>
        
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-20 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkle size={16} weight="fill" />
              <span>Your Local Corner Shop, Now Online</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Shop Local,
              <br />
              <span className="text-primary">Collect Whenever</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Browse hundreds of products from your favorite corner shop. Order online, choose your collection time, and pick up at your convenience.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="text-base h-12 px-8"
                onClick={scrollToProducts}
              >
                Start Shopping
                <ArrowRight size={20} className="ml-2" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="text-base h-12 px-8"
                onClick={scrollToProducts}
              >
                View All Products
              </Button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Featured Products</h2>
              <p className="text-muted-foreground text-lg">Popular items from our store</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section ref={productsRef} className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">All Products</h2>
            <p className="text-muted-foreground text-lg">
              Browse our full selection of {products?.length || 0} products
            </p>
          </div>

      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Button
              key={category.value}
              variant={selectedCategory === category.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category.value)}
              className={selectedCategory === category.value ? 'bg-primary text-primary-foreground' : ''}
            >
              {category.label}
            </Button>
          ))}
        </div>
        
        <div className="relative max-w-md">
          <MagnifyingGlass 
            size={18} 
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" 
          />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-9"
          />
        </div>
      </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground mb-2">No products found</p>
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'Try a different search term' : 'Check back soon for new items'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
