import { useState } from 'react'
import {
  useRealtimeProducts,
  useRealtimeOrders,
  useRealtimePendingOrders,
  useRealtimeLowStock,
  useRealtimeTodayOrders
} from '@/hooks/use-firestore-realtime'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Package, 
  ShoppingCart, 
  Clock, 
  TrendDown, 
  Calendar,
  CheckCircle,
  XCircle,
  Circle
} from '@phosphor-icons/react'

export function RealtimeDemo() {
  const { data: products, loading: productsLoading } = useRealtimeProducts()
  const { data: allOrders, loading: ordersLoading } = useRealtimeOrders()
  const { data: pendingOrders } = useRealtimePendingOrders()
  const { data: lowStockProducts } = useRealtimeLowStock(10)
  const { data: todayOrders } = useRealtimeTodayOrders()

  const activeProducts = products.filter(p => p.isActive)
  const totalRevenue = allOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0)

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">🔥 Real-Time Firestore Demo</h1>
        <p className="text-muted-foreground">
          All data below updates automatically when your Firestore database changes. Try modifying data in Firebase Console!
        </p>
      </div>

      <Alert>
        <CheckCircle className="h-5 w-5 text-green-500" />
        <AlertDescription>
          <strong>Real-time listeners active!</strong> Changes in Firebase will instantly reflect here without page refresh.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {productsLoading ? '...' : activeProducts.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Active products in catalog
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-500">
              {pendingOrders.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting collection
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today's Orders</CardTitle>
            <Calendar className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-500">
              {todayOrders.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Orders placed today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alert</CardTitle>
            <TrendDown className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">
              {lowStockProducts.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Products low in stock
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
          <CardDescription>Total revenue from all orders (real-time)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-green-600">
            ${ordersLoading ? '...' : totalRevenue.toFixed(2)}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Across {allOrders.length} total orders
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Recent Orders</TabsTrigger>
          <TabsTrigger value="lowstock">Low Stock</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Products (Live)</CardTitle>
              <CardDescription>
                {productsLoading ? 'Loading...' : `${activeProducts.length} products - updates in real-time`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {activeProducts.slice(0, 10).map(product => (
                  <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">${product.price.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
                      </div>
                      {product.stock < 10 && (
                        <Badge variant="destructive">Low</Badge>
                      )}
                      {product.salePrice && (
                        <Badge variant="default">Sale</Badge>
                      )}
                    </div>
                  </div>
                ))}
                {activeProducts.length === 0 && !productsLoading && (
                  <p className="text-center text-muted-foreground py-8">
                    No active products found. Add products in Firebase!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders (Live)</CardTitle>
              <CardDescription>
                {ordersLoading ? 'Loading...' : `${allOrders.length} total orders - updates in real-time`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {allOrders.slice(0, 10).map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">Order #{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">{order.customerName}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">${order.total.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.items.length} items
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </div>
                ))}
                {allOrders.length === 0 && !ordersLoading && (
                  <p className="text-center text-muted-foreground py-8">
                    No orders yet. Place an order to see it appear here instantly!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lowstock" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Low Stock Products (Live)</CardTitle>
              <CardDescription>
                Products with 10 or fewer items in stock - updates in real-time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lowStockProducts.map(product => (
                  <div key={product.id} className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                    <div className="flex-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold text-red-600">
                          {product.stock} left
                        </p>
                        <p className="text-xs text-muted-foreground">${product.price.toFixed(2)}</p>
                      </div>
                      <Badge variant="destructive">
                        <TrendDown className="h-3 w-3 mr-1" />
                        Low Stock
                      </Badge>
                    </div>
                  </div>
                ))}
                {lowStockProducts.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    <p className="font-medium text-green-600">All products well stocked!</p>
                    <p className="text-sm text-muted-foreground">No items below 10 units</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Orders (Live)</CardTitle>
              <CardDescription>
                Orders awaiting collection - updates in real-time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pendingOrders.map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 border border-amber-200 rounded-lg bg-amber-50">
                    <div className="flex-1">
                      <p className="font-medium">Order #{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">${order.total.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                      <Badge variant="secondary" className="bg-amber-500 text-white">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    </div>
                  </div>
                ))}
                {pendingOrders.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    <p className="font-medium text-green-600">All caught up!</p>
                    <p className="text-sm text-muted-foreground">No pending orders at the moment</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>🔥 Test Real-Time Updates</CardTitle>
          <CardDescription>Follow these steps to see real-time synchronization in action</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 list-decimal list-inside">
            <li className="text-sm">
              <strong>Keep this page open</strong> in your browser
            </li>
            <li className="text-sm">
              <strong>Open Firebase Console</strong> in a new tab (Firestore Database)
            </li>
            <li className="text-sm">
              <strong>Modify a product</strong> - change price, stock, or name
            </li>
            <li className="text-sm">
              <strong>Watch this page</strong> - the changes appear instantly without refresh! 🎉
            </li>
            <li className="text-sm">
              <strong>Try creating a new order</strong> or changing order status - same instant update!
            </li>
          </ol>
          <Alert className="mt-4 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>Pro Tip:</strong> Open this page in multiple browser windows and watch changes sync across all of them in real-time!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}

function OrderStatusBadge({ status }: { status: string }) {
  const statusConfig = {
    pending_collection: { label: 'Pending', variant: 'secondary' as const, icon: Clock, color: 'text-amber-500' },
    ready: { label: 'Ready', variant: 'default' as const, icon: CheckCircle, color: 'text-blue-500' },
    collected: { label: 'Collected', variant: 'default' as const, icon: CheckCircle, color: 'text-green-500' },
    cancelled: { label: 'Cancelled', variant: 'destructive' as const, icon: XCircle, color: 'text-red-500' }
  }

  const config = statusConfig[status as keyof typeof statusConfig] || {
    label: status,
    variant: 'secondary' as const,
    icon: Circle,
    color: 'text-gray-500'
  }

  const Icon = config.icon

  return (
    <Badge variant={config.variant}>
      <Icon className={`h-3 w-3 mr-1 ${config.color}`} />
      {config.label}
    </Badge>
  )
}
