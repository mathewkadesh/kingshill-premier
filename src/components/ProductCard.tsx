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
    <Card className="overflow-hidden hover:shadow-md transition-all duration-200 hover:-translate-y-1">
      <div className="aspect-[4/3] bg-muted relative">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <span className="text-3xl">🛒</span>
          </div>
        )}
        {product.isAgeRestricted && (
          <Badge 
            className="absolute top-1.5 right-1.5 bg-warning text-warning-foreground text-xs px-1.5 py-0.5"
          >
            <Warning size={12} weight="fill" className="mr-0.5" />
            18+
          </Badge>
        )}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="destructive" className="text-sm">
              Out of Stock
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-3">
        <h3 className="font-semibold text-sm leading-tight mb-1 line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(product.price)}
          </span>
          {product.stock > 0 && product.stock <= 10 && (
            <span className="text-[10px] text-warning font-medium">
              {product.stock} left
            </span>
          )}
        </div>
        <Button 
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          size="sm"
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-8"
        >
          <Plus size={16} weight="bold" className="mr-1" />
          Add
        </Button>
      </CardContent>
    </Card>
  )
}
