import { Plus, Warning, Sparkle } from '@phosphor-icons/react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Product } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'
import { useCart } from '@/hooks/use-cart'
import { toast } from 'sonner'

interface ProductCardProps {
  product: Product
}

const TAG_STYLES: Record<string, { bg: string; text: string; icon?: string }> = {
  'Today Deal': { bg: 'bg-success', text: 'text-success-foreground', icon: '🔥' },
  'Best Deal': { bg: 'bg-sale', text: 'text-sale-foreground', icon: '⚡' },
  'Hot': { bg: 'bg-destructive', text: 'text-destructive-foreground', icon: '🌶️' },
  'New': { bg: 'bg-primary', text: 'text-primary-foreground', icon: '✨' },
  'Sale': { bg: 'bg-warning', text: 'text-warning-foreground', icon: '💰' },
  'Organic': { bg: 'bg-success', text: 'text-success-foreground', icon: '🌿' },
  'Fresh': { bg: 'bg-primary', text: 'text-primary-foreground', icon: '🍃' },
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error('This item is out of stock')
      return
    }
    addItem(product, 1)
    toast.success(`${product.name} added to basket`)
  }

  const primaryTag = product.tags?.[0]
  const tagStyle = primaryTag ? TAG_STYLES[primaryTag] : null

  return (
    <Card className="group overflow-hidden border-2 border-border hover:border-primary/40 hover:shadow-xl transition-all duration-300 bg-card rounded-2xl">
      <div className="aspect-square bg-gradient-to-br from-secondary to-muted/50 relative overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-secondary">
            <div className="text-6xl opacity-30">🛒</div>
          </div>
        )}
        
        {primaryTag && tagStyle && (
          <Badge 
            className={`absolute top-3 left-3 ${tagStyle.bg} ${tagStyle.text} text-xs px-2.5 py-1 shadow-lg rounded-lg font-bold border-0`}
          >
            {tagStyle.icon && <span className="mr-1">{tagStyle.icon}</span>}
            {primaryTag}
          </Badge>
        )}
        
        {product.isAgeRestricted && (
          <Badge 
            className="absolute top-3 right-3 bg-sale text-sale-foreground text-xs px-2.5 py-1 shadow-lg rounded-lg font-bold"
          >
            <Warning size={14} weight="fill" className="mr-1" />
            18+
          </Badge>
        )}
        
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center">
            <Badge variant="destructive" className="text-sm px-4 py-2 rounded-lg shadow-lg">
              Out of Stock
            </Badge>
          </div>
        )}
        
        {product.stock > 0 && product.stock <= 10 && !primaryTag && (
          <div className="absolute top-3 left-3">
            <Badge className="text-xs px-2.5 py-1 bg-warning/90 text-warning-foreground border-0 shadow-lg rounded-lg font-semibold">
              Only {product.stock} left
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm leading-tight mb-3 line-clamp-2 min-h-[2.5rem] text-foreground">
          {product.name}
        </h3>
        
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-2xl font-bold text-foreground">
            {formatCurrency(product.price)}
          </span>
        </div>
        
        <Button 
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          size="sm"
          className="w-full h-10 font-bold rounded-xl text-sm hover:shadow-lg transition-shadow"
        >
          <Plus size={18} weight="bold" className="mr-1.5" />
          Add to Bag
        </Button>
      </CardContent>
    </Card>
  )
}
