import { X, Plus, Minus, Trash, ShoppingCart, Tag, Sparkle, Receipt } from '@phosphor-icons/react'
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
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/hooks/use-cart'
import { formatCurrency } from '@/lib/cart-utils'
import { toast } from 'sonner'

interface CartSheetProps {
  open: boolean
  onClose: () => void
  onCheckout: () => void
}

export function CartSheet({ open, onClose, onCheckout }: CartSheetProps) {
  const { items, updateQuantity, removeItem, cart, activeCampaigns } = useCart()

  const handleCheckout = () => {
    onClose()
    onCheckout()
  }

  const handleUpdateQuantity = (productId: string, productName: string, newQuantity: number, currentQuantity: number) => {
    updateQuantity(productId, newQuantity)
    
    if (newQuantity > currentQuantity) {
      toast.success(`Increased ${productName} quantity`)
    } else if (newQuantity < currentQuantity && newQuantity > 0) {
      toast.success(`Decreased ${productName} quantity`)
    }
  }

  const handleRemoveItem = (productId: string, productName: string) => {
    removeItem(productId)
    toast.success(`${productName} removed from basket`)
  }

  const hasActivePromotions = activeCampaigns.length > 0 || (cart.discounts && cart.discounts.length > 0)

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
              {hasActivePromotions && (
                <div className="bg-primary/10 border border-primary/30 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkle size={16} weight="fill" className="text-primary" />
                    <p className="text-sm font-semibold text-primary">Active Promotions</p>
                  </div>
                  <div className="space-y-1">
                    {activeCampaigns.map(campaign => (
                      <p key={campaign.id} className="text-xs text-muted-foreground">
                        • {campaign.name}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 bg-primary/5 border border-primary/20 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Receipt size={18} weight="bold" className="text-primary" />
                  <p className="text-sm font-semibold text-foreground">Price Breakdown</p>
                </div>
                
                {cart.discounts && cart.discounts.length > 0 && (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                      </div>
                      {cart.discounts.map((discount) => (
                        <div key={discount.id} className="flex justify-between text-sm">
                          <span className="flex items-center gap-1.5 text-success">
                            <Tag size={14} weight="fill" />
                            <span className="font-medium">{discount.name}</span>
                          </span>
                          <span className="font-semibold text-success">-{formatCurrency(discount.discountAmount)}</span>
                        </div>
                      ))}
                    </div>
                    <Separator className="bg-border/50" />
                  </>
                )}
                
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-2xl font-bold text-primary">{formatCurrency(cart.total)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Includes VAT • No hidden fees
                  </p>
                </div>
                
                {cart.discounts && cart.discounts.length > 0 && (
                  <div className="bg-success/10 border border-success/30 px-3 py-2 rounded-md">
                    <p className="text-xs font-bold text-success flex items-center gap-1.5">
                      <Sparkle size={14} weight="fill" />
                      You're saving {formatCurrency(cart.discounts.reduce((sum, d) => sum + d.discountAmount, 0))}!
                    </p>
                  </div>
                )}
              </div>

              <Button 
                onClick={handleCheckout} 
                className="w-full font-semibold shadow-lg hover:shadow-xl transition-all" 
                size="lg"
              >
                <ShoppingCart size={20} weight="fill" className="mr-2" />
                Proceed to Checkout
              </Button>
            </div>

            <Separator className="my-4 flex-shrink-0" />

            <div className="flex-1 overflow-hidden -mx-6">
              <ScrollArea className="h-full px-6">
                <div className="space-y-4 py-2">
                  {items.map((item) => (
                    <div 
                      key={item.product.id} 
                      className="flex gap-4 p-3 rounded-lg hover:bg-muted/50 transition-all duration-200 border border-transparent hover:border-border"
                    >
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
                          {item.quantity > 1 && (
                            <span className="text-xs text-muted-foreground font-normal ml-1.5">
                              each
                            </span>
                          )}
                        </p>
                        
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 border-2 rounded-lg p-0.5 bg-background">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 hover:bg-primary/10 hover:text-primary"
                              onClick={() => handleUpdateQuantity(item.product.id, item.product.name, item.quantity - 1, item.quantity)}
                            >
                              <Minus size={16} weight="bold" />
                            </Button>
                            <span className="text-sm font-bold w-8 text-center">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 hover:bg-primary/10 hover:text-primary"
                              onClick={() => handleUpdateQuantity(item.product.id, item.product.name, item.quantity + 1, item.quantity)}
                              disabled={item.quantity >= item.product.stock}
                            >
                              <Plus size={16} weight="bold" />
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 ml-auto text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            onClick={() => handleRemoveItem(item.product.id, item.product.name)}
                          >
                            <Trash size={18} weight="bold" />
                          </Button>
                        </div>
                        
                        {item.quantity >= item.product.stock && (
                          <p className="text-xs text-warning mt-2 font-medium">
                            Max stock reached
                          </p>
                        )}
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
