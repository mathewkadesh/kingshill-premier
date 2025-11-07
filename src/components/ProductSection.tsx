import { useMemo } from 'react'
import { Product, ProductSectionType } from '@/lib/types'
import { ProductCard } from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { ArrowRight } from '@phosphor-icons/react'

interface ProductSectionProps {
  title: string
  description?: string
  products: Product[]
  sectionType?: ProductSectionType
  maxProducts?: number
  columns?: 2 | 3 | 4 | 5 | 6
  onViewAll?: () => void
}

const SECTION_CONFIG: Record<ProductSectionType, { title: string; description: string }> = {
  popular: {
    title: 'Popular Products',
    description: 'Customer favorites this week'
  },
  best_sellers: {
    title: 'Daily Best Sales',
    description: 'Amazing deals you don\'t want to miss'
  },
  daily_deals: {
    title: 'Today\'s Special Offers',
    description: 'Limited time deals on selected items'
  },
  new_arrivals: {
    title: 'New Arrivals',
    description: 'Fresh products just added to our store'
  },
  featured: {
    title: 'Featured Products',
    description: 'Hand-picked items just for you'
  }
}

export function ProductSection({
  title: customTitle,
  description: customDescription,
  products,
  sectionType,
  maxProducts = 10,
  columns = 5,
  onViewAll
}: ProductSectionProps) {
  const config = sectionType ? SECTION_CONFIG[sectionType] : null
  const title = customTitle || config?.title || 'Products'
  const description = customDescription || config?.description

  const displayProducts = useMemo(() => {
    return products.slice(0, maxProducts)
  }, [products, maxProducts])

  if (displayProducts.length === 0) {
    return null
  }

  const gridColsClass = {
    2: 'grid-cols-2 md:grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
  }[columns]

  return (
    <section className="py-8 md:py-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>
          {description && (
            <p className="text-muted-foreground text-sm md:text-base">{description}</p>
          )}
        </div>
        
        {onViewAll && products.length > maxProducts && (
          <Button 
            variant="ghost" 
            onClick={onViewAll}
            className="hidden md:flex items-center gap-2"
          >
            View All
            <ArrowRight size={18} weight="bold" />
          </Button>
        )}
      </div>

      <div className={`grid ${gridColsClass} gap-3 md:gap-4`}>
        {displayProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {onViewAll && products.length > maxProducts && (
        <div className="flex justify-center mt-6 md:hidden">
          <Button 
            variant="outline" 
            onClick={onViewAll}
            className="flex items-center gap-2"
          >
            View All
            <ArrowRight size={18} weight="bold" />
          </Button>
        </div>
      )}
    </section>
  )
}
