import { useState } from 'react'
import { useLowStockMonitor } from '@/hooks/use-low-stock-monitor'
import { Warning, Package, CheckCircle, Bell, BellSlash, Trash } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { formatCurrency } from '@/lib/cart-utils'
import { motion, AnimatePresence } from 'framer-motion'

export function RealtimeStockMonitor() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(false)
  
  const {
    alerts,
    clearAlerts,
    getLowStockProducts,
    getCriticalStockProducts,
    getStockStats,
    threshold
  } = useLowStockMonitor({
    threshold: 10,
    enableNotifications: notificationsEnabled,
    enableSound: soundEnabled
  })

  const lowStockProducts = getLowStockProducts()
  const criticalStockProducts = getCriticalStockProducts()
  const stats = getStockStats()

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return <Warning size={16} className="text-destructive" weight="fill" />
      case 'low':
        return <Package size={16} className="text-warning" weight="fill" />
      case 'restocked':
        return <CheckCircle size={16} className="text-success" weight="fill" />
      default:
        return null
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'text-destructive'
      case 'low':
        return 'text-warning'
      case 'restocked':
        return 'text-success'
      default:
        return ''
    }
  }

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Active products</p>
          </CardContent>
        </Card>

        <Card className="border-destructive/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.critical}</div>
            <p className="text-xs text-muted-foreground">Out of stock</p>
          </CardContent>
        </Card>

        <Card className="border-warning/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-warning">Low Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{stats.low}</div>
            <p className="text-xs text-muted-foreground">≤{threshold} units</p>
          </CardContent>
        </Card>

        <Card className="border-success/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-success">Healthy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.healthy}</div>
            <p className="text-xs text-muted-foreground">Good stock levels</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Real-Time Stock Alerts</CardTitle>
              <CardDescription>Live monitoring of inventory changes</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="notifications"
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                />
                <Label htmlFor="notifications" className="text-sm flex items-center gap-1 cursor-pointer">
                  {notificationsEnabled ? <Bell size={16} /> : <BellSlash size={16} />}
                  Alerts
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="sound"
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                />
                <Label htmlFor="sound" className="text-sm cursor-pointer">
                  Sound
                </Label>
              </div>
              {alerts.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAlerts}
                >
                  <Trash size={16} className="mr-2" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] pr-4">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <Package size={48} className="text-muted-foreground/50 mb-4" />
                <p className="text-sm text-muted-foreground">
                  No recent stock alerts
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Changes will appear here in real-time
                </p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                <div className="space-y-3">
                  {alerts.map((alert, index) => (
                    <motion.div
                      key={`${alert.productId}-${alert.timestamp}`}
                      initial={{ opacity: 0, x: -20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: 'auto' }}
                      exit={{ opacity: 0, x: 20, height: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                    >
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border">
                        <div className="mt-0.5">
                          {getAlertIcon(alert.alertType)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{alert.productName}</p>
                          <p className={`text-xs ${getAlertColor(alert.alertType)} mt-1`}>
                            {alert.alertType === 'critical' && 
                              `Stock depleted (${alert.previousStock} → 0)`}
                            {alert.alertType === 'low' && 
                              `Low stock warning (${alert.previousStock} → ${alert.currentStock})`}
                            {alert.alertType === 'restocked' && 
                              `Restocked (${alert.previousStock} → ${alert.currentStock})`}
                          </p>
                        </div>
                        <div className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatTimestamp(alert.timestamp)}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Warning size={20} />
              Critical Stock Items
            </CardTitle>
            <CardDescription>Products that are completely out of stock</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px]">
              {criticalStockProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-8">
                  <CheckCircle size={48} className="text-success/50 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No critical stock issues
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {criticalStockProducts.map(product => (
                    <div key={product.id} className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{product.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {product.category}
                            </Badge>
                            <span className="text-xs">{formatCurrency(product.price)}</span>
                          </div>
                        </div>
                        <Badge variant="destructive">0 units</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="border-warning/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <Package size={20} />
              Low Stock Items
            </CardTitle>
            <CardDescription>Products with {threshold} or fewer units</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px]">
              {lowStockProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-8">
                  <CheckCircle size={48} className="text-success/50 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    All stock levels healthy
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {lowStockProducts.map(product => (
                    <div key={product.id} className="p-3 rounded-lg bg-warning/5 border border-warning/20">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{product.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {product.category}
                            </Badge>
                            <span className="text-xs">{formatCurrency(product.price)}</span>
                          </div>
                        </div>
                        <Badge className="bg-warning text-warning-foreground">
                          {product.stock} units
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
