import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Warning, Package } from '@phosphor-icons/react'
import { Product } from '@/lib/types'
import { motion, AnimatePresence } from 'framer-motion'

interface StockNotificationBadgeProps {
  threshold?: number
}

export function StockNotificationBadge({ threshold = 10 }: StockNotificationBadgeProps) {
  const [products] = useKV<Product[]>('products', [])
  const [dismissedAlerts] = useKV<string[]>('dismissed-stock-alerts', [])
  const [alertCount, setAlertCount] = useState(0)
  const [hasCritical, setHasCritical] = useState(false)

  useEffect(() => {
    const activeProducts = (products || []).filter(p => p.isActive)
    const dismissedSet = new Set(dismissedAlerts || [])
    
    const critical = activeProducts.filter(p => 
      p.stock === 0 && !dismissedSet.has(p.id)
    ).length
    
    const low = activeProducts.filter(p => 
      p.stock > 0 && p.stock <= threshold && !dismissedSet.has(p.id)
    ).length
    
    setAlertCount(critical + low)
    setHasCritical(critical > 0)
  }, [products, dismissedAlerts, threshold])

  if (alertCount === 0) {
    return null
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        className="relative"
      >
        <motion.div
          animate={hasCritical ? { 
            scale: [1, 1.2, 1],
            rotate: [0, -10, 10, -10, 0]
          } : {}}
          transition={{
            duration: 0.5,
            repeat: hasCritical ? Infinity : 0,
            repeatDelay: 3
          }}
          className={`absolute -top-2 -right-2 flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full text-xs font-bold ${
            hasCritical 
              ? 'bg-destructive text-destructive-foreground' 
              : 'bg-warning text-warning-foreground'
          }`}
        >
          {alertCount}
        </motion.div>
        {hasCritical ? (
          <Warning size={20} className="text-destructive" weight="fill" />
        ) : (
          <Package size={20} className="text-warning" weight="fill" />
        )}
      </motion.div>
    </AnimatePresence>
  )
}
