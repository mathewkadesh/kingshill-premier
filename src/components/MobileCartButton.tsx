import { useState, useEffect } from 'react'
import { ShoppingCart } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/hooks/use-cart'
import { useIsMobile } from '@/hooks/use-mobile'

interface MobileCartButtonProps {
  onCartClick: () => void
}

export function MobileCartButton({ onCartClick }: MobileCartButtonProps) {
  const { itemCount } = useCart()
  const isMobile = useIsMobile()
  const [prevItemCount, setPrevItemCount] = useState(itemCount)
  const [isPulsing, setIsPulsing] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    if (itemCount > prevItemCount) {
      setIsPulsing(true)
      setTimeout(() => setIsPulsing(false), 600)
    }
    setPrevItemCount(itemCount)
  }, [itemCount])

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }
      
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  if (!isMobile || itemCount === 0) return null

  return (
    <div 
      className={`fixed bottom-6 right-6 z-40 transition-all duration-300 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'
      }`}
    >
      <Button
        size="lg"
        onClick={onCartClick}
        className={`rounded-full h-14 w-14 shadow-2xl hover:shadow-3xl transition-all relative ${
          isPulsing ? 'animate-pulse scale-110' : ''
        }`}
      >
        <ShoppingCart size={24} weight="fill" />
        {itemCount > 0 && (
          <Badge 
            className={`absolute -right-1 -top-1 h-6 min-w-6 flex items-center justify-center px-1.5 bg-destructive text-destructive-foreground rounded-full text-xs font-bold border-2 border-background transition-all ${
              isPulsing ? 'animate-in zoom-in-50 duration-300' : ''
            }`}
          >
            {itemCount}
          </Badge>
        )}
      </Button>
    </div>
  )
}
