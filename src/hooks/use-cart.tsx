import { createContext, useContext, ReactNode, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { CartItem, Product, Coupon, SalesCampaign } from '@/lib/types'
import { calculateCartTotals } from '@/lib/cart-utils'

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  itemCount: number
  cart: ReturnType<typeof calculateCartTotals>
  appliedCoupon: Coupon | null
  setAppliedCoupon: (coupon: Coupon | null) => void
  activeCampaigns: SalesCampaign[]
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useKV<CartItem[]>('cart-items', [])
  const [appliedCoupon, setAppliedCoupon] = useKV<Coupon | null>('applied-coupon', null)
  const [allCampaigns] = useKV<SalesCampaign[]>('sales-campaigns', [])

  const activeCampaigns = useMemo(() => {
    const now = new Date()
    return (allCampaigns || []).filter(campaign => 
      campaign.isActive && 
      new Date(campaign.startDate) <= now && 
      new Date(campaign.endDate) >= now
    )
  }, [allCampaigns])

  const addItem = (product: Product, quantity: number = 1) => {
    setItems((currentItems = []) => {
      const existingItem = currentItems.find(item => item.product.id === product.id)
      
      if (existingItem) {
        return currentItems.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      
      return [...currentItems, { product, quantity }]
    })
  }

  const removeItem = (productId: string) => {
    setItems((currentItems = []) => currentItems.filter(item => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    
    setItems((currentItems = []) =>
      currentItems.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    )
  }

  const clearCart = () => {
    setItems([])
    setAppliedCoupon(null)
  }

  const itemCount = (items || []).reduce((sum, item) => sum + item.quantity, 0)
  const cart = calculateCartTotals(items || [], appliedCoupon || null, activeCampaigns)

  return (
    <CartContext.Provider
      value={{
        items: items || [],
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        cart,
        appliedCoupon: appliedCoupon || null,
        setAppliedCoupon,
        activeCampaigns
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
