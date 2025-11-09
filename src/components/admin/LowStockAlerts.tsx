import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Warning, X, Package, TrendDown } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Product } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface LowStockAlertsProps {
  threshold?: number
  showDismissed?: boolean
}

export function LowStockAlerts({ threshold = 10, showDismissed = false }: LowStockAlertsProps) {
  const [products] = useKV<Product[]>('products', [])
  const [dismissedAlerts, setDismissedAlerts] = useKV<string[]>('dismissed-stock-alerts', [])
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([])
  const [criticalStockProducts, setCriticalStockProducts] = useState<Product[]>([])

  useEffect(() => {
    const activeProducts = (products || []).filter(p => p.isActive)
    
    const critical = activeProducts.filter(p => 
      p.stock === 0 && 
      (!dismissedAlerts || !dismissedAlerts.includes(p.id))
    )
    
    const low = activeProducts.filter(p => 
      p.stock > 0 && 
      p.stock <= threshold && 
      (!dismissedAlerts || !dismissedAlerts.includes(p.id))
    )
    
    const previousCriticalCount = criticalStockProducts.length
    const previousLowCount = lowStockProducts.length
    
    if (critical.length > previousCriticalCount) {
      toast.error('Critical Stock Alert', {
        description: `${critical.length - previousCriticalCount} product(s) are now out of stock!`,
        duration: 10000,
      })
    }
    
    if (low.length > previousLowCount && previousCriticalCount === critical.length) {
      toast.warning('Low Stock Warning', {
        description: `${low.length - previousLowCount} product(s) have low inventory levels.`,
        duration: 5000,
      })
    }
    
    setCriticalStockProducts(critical)
    setLowStockProducts(low)
  }, [products, dismissedAlerts, threshold])

  const handleDismiss = (productId: string) => {
    setDismissedAlerts((current = []) => [...current, productId])
    toast.success('Alert dismissed')
  }

  const handleClearDismissed = () => {
    setDismissedAlerts([])
    toast.success('All dismissed alerts cleared')
  }

  const totalAlerts = criticalStockProducts.length + lowStockProducts.length

  if (totalAlerts === 0 && !showDismissed) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <Package size={48} className="mx-auto mb-4 text-success" />
            <p className="text-lg font-medium text-success">All stock levels are healthy</p>
            <p className="text-sm text-muted-foreground mt-1">
              No items below {threshold} units
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Warning size={24} className="text-warning" />
          <h3 className="text-lg font-semibold">Stock Alerts</h3>
          {totalAlerts > 0 && (
            <Badge variant="destructive" className="ml-2">
              {totalAlerts}
            </Badge>
          )}
        </div>
        {dismissedAlerts && dismissedAlerts.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearDismissed}
          >
            Show Dismissed ({dismissedAlerts.length})
          </Button>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {criticalStockProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Alert variant="destructive" className="border-2">
              <Warning size={20} />
              <AlertTitle className="font-bold">Critical Stock Alert</AlertTitle>
              <AlertDescription>
                <p className="mb-3">
                  {criticalStockProducts.length} product(s) are completely out of stock and unavailable for purchase.
                </p>
                <div className="space-y-2">
                  {criticalStockProducts.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center justify-between bg-background/50 p-3 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{product.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {product.category}
                          </Badge>
                          <span className="text-sm">{formatCurrency(product.price)}</span>
                          <span className="text-sm font-bold text-destructive">
                            0 units
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDismiss(product.id)}
                      >
                        <X size={16} />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {lowStockProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2, delay: 0.1 }}
          >
            <Card className="border-warning border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-warning">
                    <TrendDown size={20} />
                    Low Stock Warning
                  </CardTitle>
                  <Badge className="bg-warning text-warning-foreground">
                    {lowStockProducts.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These products have {threshold} or fewer units remaining.
                </p>
                <div className="space-y-2">
                  {lowStockProducts.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center justify-between bg-muted/50 p-3 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{product.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {product.category}
                          </Badge>
                          <span className="text-sm">{formatCurrency(product.price)}</span>
                          <span className="text-sm font-bold text-warning">
                            {product.stock} units left
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDismiss(product.id)}
                      >
                        <X size={16} />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
