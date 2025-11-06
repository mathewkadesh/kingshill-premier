import { X, Plus, Minus, Trash, ShoppingCart } from '@phosphor-icons/react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useCart } from '@/hooks/use-cart'
import { formatCurrency } from '@/lib/cart-utils'

interface CartSheetProps {
  open: boolean
  onClose: () => void
  onCheckout: () => void
}

export function CartSheet({ open, onClose, onCheckout }: CartSheetProps) {
  const { items, updateQuantity, removeItem, cart } = useCart()

  const handleCheckout = () => {
    onClose()
    onCheckout()
  }

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-2xl">
            <ShoppingCart size={28} weight="duotone" />
            Your Basket
          </SheetTitle>
          <SheetDescription>
            {items.length === 0 ? 'Your basket is empty' : `${items.length} item${items.length > 1 ? 's' : ''} in your basket`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6">
              <ShoppingCart size={48} className="text-muted-foreground" weight="duotone" />
            </div>
            <p className="text-xl font-semibold mb-2">Your basket is empty</p>
            <p className="text-sm text-muted-foreground mb-8 max-w-sm">
              Start adding items from our selection to get started with your order
            </p>
            <Button onClick={onClose} variant="default" size="lg" className="px-8">
              Start Shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-4 pt-4 flex-shrink-0">
              <div className="space-y-3 bg-primary/5 border border-primary/20 p-4 rounded-lg">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(cart.total)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  VAT included in all prices
                </p>
              </div>

              <Button 
                onClick={handleCheckout} 
                className="w-full font-semibold" 
                size="lg"
              >
                Proceed to Payment
              </Button>
            </div>

            <Separator className="my-4 flex-shrink-0" />

            <div className="flex-1 overflow-hidden -mx-6">
              <ScrollArea className="h-full px-6">
                <div className="space-y-4 py-2">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-24 h-24 bg-gradient-to-br from-muted to-muted/50 rounded-lg flex-shrink-0 overflow-hidden">
                        {item.product.imageUrl ? (
                          <img 
                            src={item.product.imageUrl} 
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl opacity-40">
                            🛒
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm leading-snug mb-2">
                          {item.product.name}
                        </h4>
                        <p className="text-base font-bold text-foreground mb-3">
                          {formatCurrency(item.product.price)}
                        </p>
                        
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-2 border rounded-lg p-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            >
                              <Minus size={16} weight="bold" />
                            </Button>
                            <span className="text-sm font-semibold w-8 text-center">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              disabled={item.quantity >= item.product.stock}
                            >
                              <Plus size={16} weight="bold" />
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 ml-auto text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeItem(item.product.id)}
                          >
                            <Trash size={18} />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-base">
                          {formatCurrency(item.product.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
