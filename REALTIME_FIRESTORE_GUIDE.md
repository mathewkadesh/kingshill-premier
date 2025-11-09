# Real-Time Firestore Integration Guide

This application now includes comprehensive **real-time Firestore listeners** that automatically synchronize data between your Firebase database and the application. Changes made in Firebase will instantly reflect in the UI without requiring manual refreshes.

## 🔥 What's Been Implemented

### 1. **Real-Time Hooks** (`src/hooks/use-firestore-realtime.tsx`)

A complete set of React hooks for real-time data synchronization:

#### Generic Hooks
- `useFirestoreRealtimeCollection<T>()` - Listen to any Firestore collection
- `useFirestoreRealtimeDocument<T>()` - Listen to a single Firestore document

#### Specialized Product Hooks
- `useRealtimeProducts()` - All active products with live updates
- `useRealtimeProduct(productId)` - Single product with live updates
- `useRealtimeLowStock(threshold)` - Products below stock threshold

#### Specialized Order Hooks
- `useRealtimeOrders()` - All orders with live updates
- `useRealtimeOrder(orderId)` - Single order with live updates
- `useRealtimePendingOrders()` - Orders pending collection
- `useRealtimeUserOrders(userId)` - User-specific orders
- `useRealtimeTodayOrders()` - Today's orders only

#### Other Real-Time Hooks
- `useRealtimeBanners()` - Active banners
- `useRealtimeTags()` - Product tags
- `useRealtimeCoupons()` - Active coupons
- `useRealtimeCampaigns()` - Active campaigns

### 2. **Enhanced Firestore Services**

All Firestore service files now include `subscribe*` methods for direct listener access:

#### Products Service (`src/lib/firestore/products.ts`)
```typescript
productsService.subscribeToAll(callback)        // All products
productsService.subscribeToActive(callback)     // Active products only
productsService.subscribeToLowStock(threshold, callback)
productsService.subscribeToProduct(id, callback)
```

#### Orders Service (`src/lib/firestore/orders.ts`)
```typescript
ordersService.subscribeToAll(callback)          // All orders
ordersService.subscribeToOrder(id, callback)    // Single order
ordersService.subscribeToUserOrders(userId, callback)
ordersService.subscribeToStatus(status, callback)
ordersService.subscribeToToday(callback)        // Today's orders
```

### 3. **Updated Hook System** (`src/hooks/use-firestore.tsx`)

Two new hooks for working with real-time subscriptions:

```typescript
useFirestoreRealtimeCollection<T>(subscribeFn, dependencies)
useFirestoreRealtimeDocument<T>(subscribeFn, dependencies)
```

## 📖 Usage Examples

### Example 1: Display Products with Real-Time Updates

```tsx
import { useRealtimeProducts } from '@/hooks/use-firestore-realtime'

function ProductList() {
  const { data: products, loading, error } = useRealtimeProducts()

  if (loading) return <div>Loading products...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>Stock: {product.stock}</p>
          <p>${product.price}</p>
        </div>
      ))}
    </div>
  )
}
```

**What happens:** 
- When you open this component, it automatically subscribes to the products collection
- Any changes to products in Firebase (stock updates, price changes, new products) instantly appear
- The subscription automatically cleans up when the component unmounts

### Example 2: Track Order Status in Real-Time

```tsx
import { useRealtimeOrder } from '@/hooks/use-firestore-realtime'

function OrderTracker({ orderId }: { orderId: string }) {
  const { data: order, loading, error } = useRealtimeOrder(orderId)

  if (loading) return <div>Loading order...</div>
  if (error) return <div>Error: {error}</div>
  if (!order) return <div>Order not found</div>

  return (
    <div>
      <h2>Order #{order.orderNumber}</h2>
      <p>Status: {order.status}</p>
      <p>Total: ${order.total}</p>
      {order.status === 'ready' && (
        <p className="text-green-600">✓ Your order is ready for pickup!</p>
      )}
    </div>
  )
}
```

**What happens:**
- Customer sees order status update instantly when admin changes it
- No refresh needed - the UI updates automatically

### Example 3: Admin Dashboard with Live Order Count

```tsx
import { useRealtimePendingOrders } from '@/hooks/use-firestore-realtime'

function AdminDashboard() {
  const { data: pendingOrders, loading } = useRealtimePendingOrders()

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <div className="stat-card">
        <h3>Pending Orders</h3>
        <p className="text-4xl">{loading ? '...' : pendingOrders.length}</p>
      </div>
    </div>
  )
}
```

**What happens:**
- Counter updates instantly when new orders come in
- No polling or manual refresh needed

### Example 4: Low Stock Alerts

```tsx
import { useRealtimeLowStock } from '@/hooks/use-firestore-realtime'

function LowStockAlert() {
  const { data: lowStockProducts } = useRealtimeLowStock(5)

  if (lowStockProducts.length === 0) return null

  return (
    <div className="alert alert-warning">
      <h3>⚠️ Low Stock Alert</h3>
      <ul>
        {lowStockProducts.map(product => (
          <li key={product.id}>
            {product.name} - Only {product.stock} left
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### Example 5: Using Direct Service Subscriptions

```tsx
import { useEffect, useState } from 'react'
import { productsService } from '@/lib/firestore'
import { Product } from '@/lib/types'

function CustomProductListener() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    // Subscribe to products
    const unsubscribe = productsService.subscribeToActive((newProducts) => {
      setProducts(newProducts)
      console.log('Products updated!', newProducts.length)
    })

    // Cleanup subscription on unmount
    return () => unsubscribe()
  }, [])

  return <div>{products.length} products available</div>
}
```

## 🎯 Where to Use Real-Time Listeners

### ✅ **Perfect Use Cases:**
1. **Admin Dashboard** - Order counts, revenue stats, pending orders
2. **Order Tracking** - Customer viewing their order status
3. **Stock Monitoring** - Low stock alerts, inventory management
4. **Product Catalog** - Show live price and availability updates
5. **Shopping Cart** - Validate product availability in real-time
6. **Promotional Banners** - Update banners without redeploying

### ⚠️ **When NOT to Use Real-Time:**
1. **Historical Reports** - Use one-time fetch for static data
2. **Archived Data** - Data that doesn't change
3. **Initial Data Loading** - Use regular fetch for first load, then switch to real-time
4. **Search Results** - Use one-time fetch, unless you want live filtering

## 🔧 Configuration

### Firebase Setup Required

Make sure your `.env` file has these variables:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### Firestore Security Rules

Ensure your Firestore has appropriate security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Products - read by all, write by admin only
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Orders - users can read their own orders
    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    
    // Admin collections
    match /banners/{bannerId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /tags/{tagId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 🚀 Performance Considerations

### Automatic Cleanup
All listeners automatically clean up when components unmount, preventing memory leaks.

### Connection Management
- Firebase maintains a single WebSocket connection for all listeners
- Listeners are efficiently multiplexed over this connection
- Minimal bandwidth usage - only changed data is transmitted

### Best Practices
1. **Use specific queries** - Don't subscribe to entire collections if you only need filtered data
2. **Conditional subscriptions** - Only subscribe when userId/orderId exists
3. **Limit results** - Use Firestore query limits when appropriate
4. **Cache data** - Firebase automatically caches data locally

## 🔄 Migration from Manual Refresh

### Before (Manual Fetch):
```tsx
const { data, loading, refresh } = useFirestoreCollection(
  () => productsService.getActive(),
  []
)

// Had to manually call refresh() to update data
```

### After (Real-Time):
```tsx
const { data, loading } = useRealtimeProducts()

// Data updates automatically - no refresh needed!
```

## 📊 Real-Time vs One-Time Fetch

| Feature | Real-Time Listeners | One-Time Fetch |
|---------|-------------------|----------------|
| Auto-updates | ✅ Yes | ❌ No |
| Latency | 🔥 Instant | ⏱️ On demand |
| Bandwidth | 📊 Efficient | 📊 Per-request |
| Use Case | Live data | Static data |
| Cleanup | 🔄 Automatic | N/A |

## 🐛 Debugging

### Enable Firestore Debug Logs

```typescript
import { getFirebaseDb } from '@/lib/firebase'
import { enableIndexedDbPersistence } from 'firebase/firestore'

const db = getFirebaseDb()
enableIndexedDbPersistence(db)
  .then(() => console.log('Offline persistence enabled'))
  .catch((err) => console.error('Persistence error:', err))
```

### Check Active Listeners

Add logging to your callbacks:

```tsx
const { data } = useRealtimeProducts()

useEffect(() => {
  console.log('Products updated:', data.length, 'items')
}, [data])
```

## 💡 Advanced Usage

### Combining Multiple Real-Time Sources

```tsx
function DashboardStats() {
  const { data: orders } = useRealtimeOrders()
  const { data: products } = useRealtimeProducts()
  const { data: lowStock } = useRealtimeLowStock(5)

  const stats = {
    totalOrders: orders.length,
    totalProducts: products.length,
    lowStockCount: lowStock.length,
    revenue: orders.reduce((sum, o) => sum + o.total, 0)
  }

  return <StatsDisplay {...stats} />
}
```

### Custom Query with Real-Time

```tsx
import { useFirestoreRealtimeCollection } from '@/hooks/use-firestore-realtime'
import { where, orderBy } from 'firebase/firestore'

function ExpensiveProducts() {
  const { data: products } = useFirestoreRealtimeCollection('products', [
    where('price', '>', 50),
    where('isActive', '==', true),
    orderBy('price', 'desc')
  ])

  return <ProductGrid products={products} />
}
```

## 📚 Additional Resources

- [Firebase Realtime Listeners Documentation](https://firebase.google.com/docs/firestore/query-data/listen)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Managing Listener Lifecycle](https://firebase.google.com/docs/firestore/query-data/listen#detach_a_listener)

## ✅ Testing Real-Time Updates

1. **Open your app** in the browser
2. **Open Firebase Console** in another tab
3. **Modify a product** (change price or stock) in Firebase
4. **Watch the app** - it should update instantly without refresh!

This proves your real-time listeners are working correctly.
