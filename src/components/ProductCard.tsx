import { Plus, Warning } from '@phosphor-icons/react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Product } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'
import { useCart } from '@/hooks/use-cart'
import { toast } from 'sonner'

interface ProductCardProps {
  product: Product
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

  return (
    <Card className="group overflow-hidden border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-card">
      <div className="aspect-square bg-gradient-to-br from-muted to-muted/50 relative overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <div className="text-5xl opacity-40">🛒</div>
          </div>
        )}
        {product.isAgeRestricted && (
          <Badge 
            className="absolute top-2 right-2 bg-warning text-warning-foreground text-xs px-2 py-1 shadow-md"
          >
            <Warning size={14} weight="fill" className="mr-1" />
            18+
          </Badge>
        )}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center">
            <Badge variant="destructive" className="text-sm px-4 py-2">
              Out of Stock
            </Badge>
          </div>
        )}
        {product.stock > 0 && product.stock <= 10 && (
          <div className="absolute top-2 left-2">
            <Badge variant="secondary" className="text-xs px-2 py-1 bg-warning/20 text-warning-foreground border-warning/30">
              Only {product.stock} left
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm leading-snug mb-2 line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-foreground">
            {formatCurrency(product.price)}
          </span>
        </div>
        <Button 
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          size="sm"
          className="w-full h-9 font-semibold"
        >
          <Plus size={18} weight="bold" className="mr-1" />
          Add to Basket
        </Button>
      </CardContent>
    </Card>
  )
}
