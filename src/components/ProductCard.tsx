import { useState } from 'react'
import { Plus, Warning, Sparkle, Check, ShoppingCart } from '@phosphor-icons/react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Product, ProductTag } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'
import { useCart } from '@/hooks/use-cart'
import { useKV } from '@github/spark/hooks'
import { toast } from 'sonner'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const [tags] = useKV<ProductTag[]>('product-tags', [])
  const [isAdding, setIsAdding] = useState(false)
  const [justAdded, setJustAdded] = useState(false)

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error('This item is out of stock')
      return
    }
    
    setIsAdding(true)
    
    setTimeout(() => {
      addItem(product, 1)
      setIsAdding(false)
      setJustAdded(true)
      
      toast.success(
        <div className="flex items-center gap-2">
          <ShoppingCart size={18} weight="fill" />
          <span><strong>{product.name}</strong> added to basket</span>
        </div>
      )
      
      setTimeout(() => setJustAdded(false), 2000)
    }, 150)
  }

  const productTags = (tags || []).filter(tag => product.tags?.includes(tag.id))
  const primaryTag = productTags[0]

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
        
        {primaryTag && (
          <Badge 
            className="absolute top-3 left-3 text-xs px-2.5 py-1 shadow-lg rounded-lg font-bold border-0"
            style={{
              backgroundColor: primaryTag.backgroundColor,
              color: primaryTag.color,
            }}
          >
            {primaryTag.icon && <span className="mr-1">{primaryTag.icon}</span>}
            {primaryTag.name}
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
          disabled={product.stock <= 0 || isAdding}
          size="sm"
          className="w-full h-10 font-bold rounded-xl text-sm hover:shadow-lg transition-all relative overflow-hidden group"
        >
          {justAdded ? (
            <>
              <Check size={18} weight="bold" className="mr-1.5 animate-in zoom-in duration-200" />
              Added!
            </>
          ) : (
            <>
              <Plus size={18} weight="bold" className="mr-1.5 transition-transform group-hover:scale-110" />
              Add to Bag
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
