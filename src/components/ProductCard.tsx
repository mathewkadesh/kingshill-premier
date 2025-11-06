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
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <div className="aspect-square bg-muted relative">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <span className="text-4xl">🛒</span>
          </div>
        )}
        {product.isAgeRestricted && (
          <Badge 
            className="absolute top-2 right-2 bg-warning text-warning-foreground"
          >
            <Warning size={14} weight="fill" className="mr-1" />
            18+
          </Badge>
        )}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="destructive" className="text-lg">
              Out of Stock
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-medium text-lg leading-tight mb-1">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {product.description}
        </p>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold text-primary">
            {formatCurrency(product.price)}
          </span>
          {product.stock > 0 && product.stock <= 10 && (
            <span className="text-xs text-warning">
              Only {product.stock} left
            </span>
          )}
        </div>
        {product.isAgeRestricted && (
          <p className="text-xs text-muted-foreground mt-2 italic">
            ID will be checked at collection
          </p>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <Button 
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          <Plus size={20} weight="bold" className="mr-2" />
          Add to Basket
        </Button>
      </CardFooter>
    </Card>
  )
}
