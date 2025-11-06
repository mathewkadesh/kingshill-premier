import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Product, ProductCategory } from '@/lib/types'
import { ProductCard } from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MagnifyingGlass } from '@phosphor-icons/react'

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
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-1">Shop Products</h1>
        <p className="text-sm text-muted-foreground">
          Browse our selection and add items to your basket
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
  )
}
