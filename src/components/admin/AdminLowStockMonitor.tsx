import { useLowStockMonitor } from '@/hooks/use-low-stock-monitor'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { 
  Warning, 
  WarningCircle, 
  CheckCircle, 
  Package,
  Bell,
  BellSlash,
  SpeakerHigh,
  SpeakerSlash
} from '@phosphor-icons/react'
import { formatCurrency } from '@/lib/cart-utils'

export function AdminLowStockMonitor() {
  const [enableNotifications, setEnableNotifications] = useState(true)
  const [enableSound, setEnableSound] = useState(false)
  
  const {
    alerts,
    clearAlerts,
    getLowStockProducts,
    getCriticalStockProducts,
    getStockStats,
    threshold
  } = useLowStockMonitor({
    threshold: 10,
    enableNotifications,
    enableSound
  })

  const lowStockProducts = getLowStockProducts()
  const criticalStockProducts = getCriticalStockProducts()
  const stats = getStockStats()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Low Stock Monitor</h2>
        <p className="text-muted-foreground mt-2">
          Real-time inventory alerts and monitoring
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Active products</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Healthy Stock</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.healthy}</div>
            <p className="text-xs text-muted-foreground">Above threshold</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <Warning className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.low}</div>
            <p className="text-xs text-muted-foreground">Needs restocking</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <WarningCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.critical}</div>
            <p className="text-xs text-muted-foreground">Critical level</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>Configure real-time stock alerts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Toast Notifications</Label>
              <div className="text-sm text-muted-foreground">
                Show real-time alerts when stock changes
              </div>
            </div>
            <div className="flex items-center gap-2">
              {enableNotifications ? (
                <Bell className="h-4 w-4 text-muted-foreground" />
              ) : (
                <BellSlash className="h-4 w-4 text-muted-foreground" />
              )}
              <Switch
                checked={enableNotifications}
                onCheckedChange={setEnableNotifications}
              />
            </div>
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Sound Alerts</Label>
              <div className="text-sm text-muted-foreground">
                Play audio notification for stock changes
              </div>
            </div>
            <div className="flex items-center gap-2">
              {enableSound ? (
                <SpeakerHigh className="h-4 w-4 text-muted-foreground" />
              ) : (
                <SpeakerSlash className="h-4 w-4 text-muted-foreground" />
              )}
              <Switch
                checked={enableSound}
                onCheckedChange={setEnableSound}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {alerts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>Latest stock change notifications</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={clearAlerts}>
              Clear All
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.slice(0, 10).map((alert, idx) => (
                <Alert
                  key={idx}
                  className={
                    alert.alertType === 'critical'
                      ? 'border-destructive'
                      : alert.alertType === 'low'
                      ? 'border-warning'
                      : 'border-success'
                  }
                >
                  <AlertTitle className="flex items-center gap-2">
                    {alert.alertType === 'critical' && (
                      <WarningCircle className="h-4 w-4 text-destructive" />
                    )}
                    {alert.alertType === 'low' && (
                      <Warning className="h-4 w-4 text-warning" />
                    )}
                    {alert.alertType === 'restocked' && (
                      <CheckCircle className="h-4 w-4 text-success" />
                    )}
                    {alert.productName}
                  </AlertTitle>
                  <AlertDescription className="flex items-center justify-between">
                    <span>
                      Stock changed: {alert.previousStock} → {alert.currentStock} units
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {criticalStockProducts.length > 0 && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <WarningCircle className="h-5 w-5" />
              Out of Stock ({criticalStockProducts.length})
            </CardTitle>
            <CardDescription>Products that are completely out of stock</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 border border-destructive/20 rounded-lg bg-destructive/5"
                >
                  <div className="flex-1">
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-muted-foreground capitalize">
                      {product.category}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(product.price)}</div>
                    <Badge variant="destructive" className="mt-1">
                      OUT OF STOCK
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {lowStockProducts.length > 0 && (
        <Card className="border-warning">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <Warning className="h-5 w-5" />
              Low Stock ({lowStockProducts.length})
            </CardTitle>
            <CardDescription>
              Products with {threshold} or fewer units remaining
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 border border-warning/20 rounded-lg bg-warning/5"
                >
                  <div className="flex-1">
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-muted-foreground capitalize">
                      {product.category}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(product.price)}</div>
                    <Badge variant="outline" className="mt-1 border-warning text-warning">
                      {product.stock} units left
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {criticalStockProducts.length === 0 && lowStockProducts.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-12 w-12 mx-auto text-success mb-4" />
            <p className="text-lg font-medium">All Products Well Stocked</p>
            <p className="text-sm text-muted-foreground mt-2">
              No inventory warnings at this time
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
