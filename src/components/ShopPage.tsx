import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Product, ProductCategory } from '@/lib/types'
import { ProductCard } from '@/components/ProductCard'
import { Package } from '@phosphor-icons/react'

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

interface ShopPageProps {
  searchQuery?: string
}

export function ShopPage({ searchQuery = '' }: ShopPageProps) {
  const [products] = useKV<Product[]>('products', [])
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all')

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

  return (
    <div className="min-h-screen bg-background">
      <section className="py-8 md:py-12 bg-card border-b border-border">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Browse Our Products</h1>
            <p className="text-muted-foreground">
              Explore our wide range of quality products
            </p>
          </div>
          
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4 md:gap-6">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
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

      <section className="py-12 md:py-16 bg-background">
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
    </div>
  )
}
