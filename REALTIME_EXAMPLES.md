# Real-Time Firestore Usage Examples

This document provides practical, copy-paste-ready examples for implementing real-time Firestore synchronization throughout your application.

## Table of Contents
1. [Basic Real-Time Data Display](#basic-real-time-data-display)
2. [Admin Dashboard Examples](#admin-dashboard-examples)
3. [Customer-Facing Examples](#customer-facing-examples)
4. [Advanced Patterns](#advanced-patterns)
5. [Performance Optimization](#performance-optimization)

---

## Basic Real-Time Data Display

### Example 1: Product List with Live Updates

```tsx
import { useRealtimeProducts } from '@/hooks/use-firestore-realtime'
import { Card } from '@/components/ui/card'

export function LiveProductCatalog() {
  const { data: products, loading, error } = useRealtimeProducts()

  if (loading) {
    return <div>Loading products...</div>
  }

  if (error) {
    return <div>Error: {error}</div>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {products.map(product => (
        <Card key={product.id} className="p-4">
          <h3 className="font-bold">{product.name}</h3>
          <p className="text-sm text-muted-foreground">{product.category}</p>
          <p className="text-lg font-semibold mt-2">${product.price}</p>
          <p className="text-xs">Stock: {product.stock}</p>
          {product.stock < 10 && (
            <p className="text-red-500 text-xs mt-1">⚠️ Low stock!</p>
          )}
        </Card>
      ))}
    </div>
  )
}
```

**What it does:** Displays all active products and automatically updates when:
- Product prices change
- Stock levels update
- New products are added
- Products are deactivated

---

## Admin Dashboard Examples

### Example 2: Live Order Counter

```tsx
import { useRealtimePendingOrders, useRealtimeTodayOrders } from '@/hooks/use-firestore-realtime'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, Calendar } from '@phosphor-icons/react'

export function OrderStats() {
  const { data: pendingOrders } = useRealtimePendingOrders()
  const { data: todayOrders } = useRealtimeTodayOrders()

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-amber-500">
            {pendingOrders.length}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-blue-500">
            {todayOrders.length}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

**Updates in real-time when:**
- New orders are placed
- Orders are marked as collected
- Orders are cancelled

---

### Example 3: Low Stock Alert System

```tsx
import { useRealtimeLowStock } from '@/hooks/use-firestore-realtime'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { TrendDown } from '@phosphor-icons/react'

export function LowStockAlerts() {
  const { data: lowStockProducts } = useRealtimeLowStock(10)

  if (lowStockProducts.length === 0) {
    return (
      <Alert className="border-green-500 bg-green-50">
        <AlertDescription className="text-green-700">
          ✅ All products are well-stocked!
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="border-red-500 bg-red-50">
      <TrendDown className="h-5 w-5 text-red-500" />
      <AlertDescription className="text-red-700">
        <strong>⚠️ {lowStockProducts.length} products</strong> are running low:
        <ul className="mt-2 ml-4 list-disc">
          {lowStockProducts.map(product => (
            <li key={product.id}>
              {product.name} - Only {product.stock} left
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  )
}
```

**Instantly alerts when:**
- Product stock drops below threshold
- Stock is replenished above threshold

---

### Example 4: Live Revenue Dashboard

```tsx
import { useRealtimeOrders } from '@/hooks/use-firestore-realtime'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function RevenueDashboard() {
  const { data: orders, loading } = useRealtimeOrders()

  const stats = {
    total: orders.length,
    revenue: orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0),
    pending: orders.filter(o => o.status === 'pending_collection').length,
    collected: orders.filter(o => o.status === 'collected').length,
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Total Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">
            ${loading ? '...' : stats.revenue.toFixed(2)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Total Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{stats.total}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Pending</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-amber-500">
            {stats.pending}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Collected</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-500">
            {stats.collected}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

---

## Customer-Facing Examples

### Example 5: Real-Time Order Tracker

```tsx
import { useRealtimeOrder } from '@/hooks/use-firestore-realtime'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Clock, Package } from '@phosphor-icons/react'

interface OrderTrackerProps {
  orderId: string
}

export function OrderTracker({ orderId }: OrderTrackerProps) {
  const { data: order, loading, error } = useRealtimeOrder(orderId)

  if (loading) return <div>Loading order...</div>
  if (error) return <div>Error loading order: {error}</div>
  if (!order) return <div>Order not found</div>

  const statusConfig = {
    pending_collection: {
      icon: Clock,
      color: 'text-amber-500',
      message: 'Your order is being prepared'
    },
    ready: {
      icon: Package,
      color: 'text-blue-500',
      message: 'Your order is ready for pickup!'
    },
    collected: {
      icon: CheckCircle,
      color: 'text-green-500',
      message: 'Order completed'
    }
  }

  const config = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending_collection
  const StatusIcon = config.icon

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Order #{order.orderNumber}</h2>
          <Badge variant={order.status === 'ready' ? 'default' : 'secondary'}>
            {order.status.replace('_', ' ')}
          </Badge>
        </div>

        <div className={`flex items-center gap-3 ${config.color}`}>
          <StatusIcon className="h-8 w-8" />
          <p className="text-lg font-semibold">{config.message}</p>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold mb-2">Order Details</h3>
          <ul className="space-y-1">
            {order.items.map((item, index) => (
              <li key={index} className="flex justify-between text-sm">
                <span>{item.quantity}x {item.productName}</span>
                <span>${item.price.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between font-bold mt-3 pt-3 border-t">
            <span>Total</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

        {order.status === 'ready' && (
          <Alert className="border-blue-500 bg-blue-50">
            <Package className="h-5 w-5 text-blue-500" />
            <AlertDescription className="text-blue-700">
              Your order is ready! Please collect it at your earliest convenience.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </Card>
  )
}
```

**Customer sees updates instantly when:**
- Admin marks order as ready
- Order status changes
- No page refresh needed!

---

### Example 6: Live Product Availability

```tsx
import { useRealtimeProduct } from '@/hooks/use-firestore-realtime'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface ProductDetailsProps {
  productId: string
}

export function LiveProductDetails({ productId }: ProductDetailsProps) {
  const { data: product, loading } = useRealtimeProduct(productId)

  if (loading) return <div>Loading...</div>
  if (!product) return <div>Product not found</div>

  const isLowStock = product.stock < 10
  const isOutOfStock = product.stock === 0

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{product.name}</h1>
      
      <div className="flex items-center gap-2">
        <span className="text-2xl font-semibold">${product.price}</span>
        {product.salePrice && (
          <>
            <span className="text-lg line-through text-muted-foreground">
              ${product.salePrice}
            </span>
            <Badge variant="destructive">Sale!</Badge>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isOutOfStock ? (
          <Badge variant="destructive">Out of Stock</Badge>
        ) : isLowStock ? (
          <Badge variant="secondary" className="bg-amber-500 text-white">
            Only {product.stock} left!
          </Badge>
        ) : (
          <Badge variant="default" className="bg-green-500">
            In Stock ({product.stock} available)
          </Badge>
        )}
      </div>

      <p className="text-muted-foreground">{product.description}</p>

      <Button 
        disabled={isOutOfStock}
        size="lg"
        className="w-full"
      >
        {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
      </Button>

      {isLowStock && !isOutOfStock && (
        <p className="text-sm text-amber-600">
          ⚠️ Limited stock - Order soon!
        </p>
      )}
    </div>
  )
}
```

**Updates in real-time:**
- Stock levels change immediately
- Price updates appear instantly
- "Out of Stock" badge appears when last item sells
- Sales badges appear/disappear with price changes

---

## Advanced Patterns

### Example 7: Custom Real-Time Hook

```tsx
import { useEffect, useState } from 'react'
import { ordersService } from '@/lib/firestore'
import { Order } from '@/lib/types'

export function useUserOrdersRealtime(userId: string | null) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setOrders([])
      setLoading(false)
      return
    }

    const unsubscribe = ordersService.subscribeToUserOrders(userId, (newOrders) => {
      setOrders(newOrders)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [userId])

  return { orders, loading }
}

// Usage
function MyOrdersPage() {
  const userId = 'user123'
  const { orders, loading } = useUserOrdersRealtime(userId)

  return (
    <div>
      <h1>My Orders</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        orders.map(order => (
          <div key={order.id}>Order #{order.orderNumber}</div>
        ))
      )}
    </div>
  )
}
```

---

### Example 8: Multiple Real-Time Sources Combined

```tsx
import { useRealtimeProducts, useRealtimeOrders, useRealtimeLowStock } from '@/hooks/use-firestore-realtime'
import { useMemo } from 'react'

export function ComprehensiveDashboard() {
  const { data: products } = useRealtimeProducts()
  const { data: orders } = useRealtimeOrders()
  const { data: lowStock } = useRealtimeLowStock(5)

  const analytics = useMemo(() => {
    const topProducts = orders
      .flatMap(o => o.items)
      .reduce((acc, item) => {
        acc[item.productName] = (acc[item.productName] || 0) + item.quantity
        return acc
      }, {} as Record<string, number>)

    const topSellers = Object.entries(topProducts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)

    return {
      totalProducts: products.length,
      activeOrders: orders.filter(o => o.status === 'pending_collection').length,
      lowStockCount: lowStock.length,
      revenue: orders.reduce((sum, o) => sum + o.total, 0),
      topSellers
    }
  }, [products, orders, lowStock])

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Real-Time Dashboard</h1>
      
      <div className="grid grid-cols-4 gap-4">
        <StatCard title="Products" value={analytics.totalProducts} />
        <StatCard title="Active Orders" value={analytics.activeOrders} />
        <StatCard title="Low Stock" value={analytics.lowStockCount} />
        <StatCard title="Revenue" value={`$${analytics.revenue.toFixed(2)}`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Selling Products (Live)</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analytics.topSellers.map(([name, quantity]) => (
              <li key={name} className="flex justify-between">
                <span>{name}</span>
                <Badge>{quantity} sold</Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
      </CardContent>
    </Card>
  )
}
```

---

## Performance Optimization

### Example 9: Conditional Subscription (Best Practice)

```tsx
import { useRealtimeOrder } from '@/hooks/use-firestore-realtime'

export function ConditionalOrderTracker({ orderId }: { orderId: string | null }) {
  // Only subscribe when orderId exists
  const { data: order, loading } = useRealtimeOrder(orderId)

  if (!orderId) {
    return <div>Please select an order</div>
  }

  if (loading) {
    return <div>Loading order...</div>
  }

  return <div>Order: {order?.orderNumber}</div>
}
```

**Why this is good:**
- No unnecessary Firebase connections
- Subscription only starts when needed
- Automatic cleanup when component unmounts

---

### Example 10: Debounced Search with Real-Time Results

```tsx
import { useState, useEffect } from 'react'
import { useRealtimeProducts } from '@/hooks/use-firestore-realtime'
import { Input } from '@/components/ui/input'

export function LiveProductSearch() {
  const { data: allProducts } = useRealtimeProducts()
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredProducts, setFilteredProducts] = useState(allProducts)

  useEffect(() => {
    if (!searchTerm) {
      setFilteredProducts(allProducts)
      return
    }

    const timer = setTimeout(() => {
      const filtered = allProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredProducts(filtered)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm, allProducts])

  return (
    <div>
      <Input
        type="search"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-4"
      />

      <div className="grid grid-cols-3 gap-4">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <p className="text-sm text-muted-foreground mt-4">
        Showing {filteredProducts.length} of {allProducts.length} products
      </p>
    </div>
  )
}
```

**Benefits:**
- Real-time product data from Firebase
- Client-side filtering (fast)
- Debounced search (performance)
- Always shows current stock/prices

---

## Testing Real-Time Updates

### Quick Test Script

1. Open your app in browser
2. Open Firebase Console in another tab
3. Run these tests:

**Test 1: Product Update**
- In Firebase, change a product's price or stock
- Watch your app update instantly ✨

**Test 2: New Order**
- Create a new order in Firebase
- See it appear in order list immediately 🚀

**Test 3: Status Change**
- Change an order's status from `pending_collection` to `ready`
- Customer's order tracker updates without refresh 🎯

**Test 4: Multi-Window Sync**
- Open app in 2 browser windows
- Change data in Firebase
- Both windows update simultaneously 🔄

---

## Common Patterns Summary

| Pattern | Hook to Use | Use Case |
|---------|------------|----------|
| All products | `useRealtimeProducts()` | Catalog, search |
| Single product | `useRealtimeProduct(id)` | Product page |
| User's orders | `useRealtimeUserOrders(userId)` | Order history |
| Single order | `useRealtimeOrder(orderId)` | Order tracking |
| Pending orders | `useRealtimePendingOrders()` | Admin queue |
| Today's orders | `useRealtimeTodayOrders()` | Daily stats |
| Low stock | `useRealtimeLowStock(threshold)` | Inventory alerts |

---

## Next Steps

1. Replace manual refresh patterns with real-time hooks
2. Add real-time order tracking for customers
3. Implement live admin dashboard
4. Set up low stock alerts
5. Test with multiple browser windows

**Remember:** All listeners automatically clean up when components unmount - no memory leaks! 🎉
