# Firestore Integration Documentation

## Overview

This application is fully integrated with Firebase Firestore, a cloud-hosted NoSQL database that provides real-time synchronization, offline support, and scalability. The integration allows you to:

- Store products, orders, users, promotions, banners, and tags in the cloud
- Sync data between multiple devices in real-time
- Scale to handle thousands of concurrent users
- Maintain data persistence across sessions
- Backup and restore data easily

## Architecture

### Dual Storage Strategy

The application uses a **hybrid storage approach**:

1. **Local Storage (KV Store)**: Fast, immediate access for UI operations
2. **Cloud Storage (Firestore)**: Persistent, synchronized, and scalable

This allows the app to work seamlessly while providing cloud backup and multi-device sync capabilities.

### File Structure

```
src/
├── lib/
│   ├── firebase.ts              # Firebase initialization
│   ├── firestore/               # Firestore service modules
│   │   ├── index.ts            # Exports all services
│   │   ├── products.ts         # Product CRUD operations
│   │   ├── orders.ts           # Order management
│   │   ├── users.ts            # User profile management
│   │   ├── promotions.ts       # Coupons and campaigns
│   │   ├── banners.ts          # Banner management
│   │   └── tags.ts             # Tag management
│   └── firestore-sync.ts       # Sync utilities
├── hooks/
│   └── use-firestore.tsx       # React hooks for Firestore
└── components/
    └── admin/
        └── AdminFirestoreSync.tsx  # Admin UI for sync
```

## Services API

### Products Service

```typescript
import { productsService } from '@/lib/firestore'

// Get all products
const products = await productsService.getAll()

// Get by ID
const product = await productsService.getById('product-id')

// Get by category
const groceries = await productsService.getByCategory('groceries')

// Get active products only
const activeProducts = await productsService.getActive()

// Get low stock products
const lowStock = await productsService.getLowStock(10) // threshold = 10

// Create product
const productId = await productsService.create({
  name: 'Fresh Milk',
  description: 'Whole milk 2L',
  price: 2.50,
  category: 'groceries',
  stock: 50,
  isAgeRestricted: false,
  isActive: true
})

// Update product
await productsService.update('product-id', {
  price: 2.75,
  stock: 45
})

// Update stock (relative change)
await productsService.updateStock('product-id', -5) // Decrease by 5

// Bulk stock update
await productsService.bulkUpdateStock([
  { id: 'product-1', quantity: -2 },
  { id: 'product-2', quantity: 10 }
])

// Search products
const results = await productsService.search('bread')

// Delete product
await productsService.delete('product-id')
```

### Orders Service

```typescript
import { ordersService } from '@/lib/firestore'

// Get all orders
const orders = await ordersService.getAll()

// Get by ID
const order = await ordersService.getById('order-id')

// Get by order number
const order = await ordersService.getByOrderNumber('ORD-12345')

// Get customer orders
const customerOrders = await ordersService.getByCustomerId('user-id')

// Get by status
const pending = await ordersService.getByStatus('pending_collection')

// Get by date range
const startDate = new Date('2024-01-01')
const endDate = new Date('2024-01-31')
const januaryOrders = await ordersService.getByDateRange(startDate, endDate)

// Get today's orders
const todayOrders = await ordersService.getTodayOrders()

// Create order
const orderId = await ordersService.create({
  orderNumber: 'ORD-12345',
  customerId: 'user-id',
  customerEmail: 'customer@example.com',
  customerName: 'John Doe',
  customerPhone: '07700900123',
  items: cartItems,
  subtotal: 25.00,
  vat: 5.00,
  total: 30.00,
  status: 'pending_collection',
  collectionDate: '2024-01-15',
  collectionTime: '14:00',
  paymentMethod: 'card',
  hasAgeRestricted: false,
  requiresIdCheck: false
})

// Update order status
await ordersService.updateStatus('order-id', 'collected')

// Update order
await ordersService.update('order-id', {
  notes: 'Customer called, running late'
})

// Get statistics
const stats = await ordersService.getStats()
// Returns: { totalOrders, pendingOrders, totalRevenue, todayOrders }
```

### Users Service

```typescript
import { usersService } from '@/lib/firestore'

// Get user by ID
const user = await usersService.getById('user-id')

// Create user
await usersService.create('user-id', {
  email: 'user@example.com',
  name: 'Jane Doe',
  phone: '07700900123',
  role: 'customer',
  savedPaymentMethods: []
})

// Update user
await usersService.update('user-id', {
  phone: '07700900456'
})

// Add payment method
await usersService.addPaymentMethod('user-id', {
  id: 'pm-123',
  type: 'card',
  last4: '4242',
  cardBrand: 'Visa',
  isDefault: true
})

// Remove payment method
await usersService.removePaymentMethod('user-id', 'pm-123')

// Set default payment method
await usersService.setDefaultPaymentMethod('user-id', 'pm-456')
```

### Coupons Service

```typescript
import { couponsService } from '@/lib/firestore'

// Get all coupons
const coupons = await couponsService.getAll()

// Get by ID
const coupon = await couponsService.getById('coupon-id')

// Get by code
const coupon = await couponsService.getByCode('SAVE10')

// Get active coupons
const activeCoupons = await couponsService.getActive()

// Create coupon
const couponId = await couponsService.create({
  code: 'SAVE10',
  description: '10% off your order',
  discountType: 'percentage',
  discountValue: 10,
  minPurchaseAmount: 20,
  usageLimit: 'unlimited',
  timesUsed: 0,
  startDate: '2024-01-01T00:00:00Z',
  endDate: '2024-12-31T23:59:59Z',
  status: 'active',
  isActive: true
})

// Update coupon
await couponsService.update('coupon-id', {
  discountValue: 15
})

// Increment usage
await couponsService.incrementUsage('coupon-id')

// Delete coupon
await couponsService.delete('coupon-id')
```

### Campaigns Service

```typescript
import { campaignsService } from '@/lib/firestore'

// Get all campaigns
const campaigns = await campaignsService.getAll()

// Get active campaigns
const activeCampaigns = await campaignsService.getActive()

// Create campaign
const campaignId = await campaignsService.create({
  name: 'Summer Sale',
  description: '20% off all drinks',
  discountType: 'percentage',
  discountValue: 20,
  applicableCategories: ['drinks'],
  startDate: '2024-06-01T00:00:00Z',
  endDate: '2024-08-31T23:59:59Z',
  status: 'active',
  isActive: true,
  priority: 1,
  bannerText: 'Summer Sale: 20% off drinks!',
  bannerColor: '#FFB800'
})

// Update campaign
await campaignsService.update('campaign-id', {
  discountValue: 25
})

// Delete campaign
await campaignsService.delete('campaign-id')
```

### Banners Service

```typescript
import { bannersService } from '@/lib/firestore'

// Get all banners
const banners = await bannersService.getAll()

// Get active banners
const activeBanners = await bannersService.getActive()

// Create banner
const bannerId = await bannersService.create({
  title: 'New Products Available',
  subtitle: 'Check out our latest arrivals',
  ctaText: 'Shop Now',
  imageUrl: '/images/banner.jpg',
  backgroundColor: '#4CAF50',
  textColor: '#FFFFFF',
  order: 1,
  isActive: true
})

// Update banner
await bannersService.update('banner-id', {
  title: 'Sale Extended!'
})

// Reorder banner
await bannersService.reorder('banner-id', 2)

// Delete banner
await bannersService.delete('banner-id')
```

### Tags Service

```typescript
import { tagsService } from '@/lib/firestore'

// Get all tags
const tags = await tagsService.getAll()

// Create tag
const tagId = await tagsService.create({
  name: 'New',
  color: '#FFFFFF',
  backgroundColor: '#4CAF50',
  icon: '🆕'
})

// Update tag
await tagsService.update('tag-id', {
  name: 'New Arrival'
})

// Delete tag
await tagsService.delete('tag-id')
```

## React Hooks

### useFirestore

Initialize Firestore and access all services:

```typescript
import { useFirestore } from '@/hooks/use-firestore'

function MyComponent() {
  const { isConnected, error, products, orders } = useFirestore()
  
  if (error) {
    return <div>Error: {error}</div>
  }
  
  if (!isConnected) {
    return <div>Connecting to Firestore...</div>
  }
  
  // Use services
  const loadProducts = async () => {
    const data = await products.getAll()
    console.log(data)
  }
  
  return <button onClick={loadProducts}>Load Products</button>
}
```

### useFirestoreCollection

Fetch and manage collections with automatic loading states:

```typescript
import { useFirestoreCollection } from '@/hooks/use-firestore'
import { productsService } from '@/lib/firestore'

function ProductList() {
  const { data, loading, error, refresh } = useFirestoreCollection(
    () => productsService.getActive(),
    [] // dependencies
  )
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <div>
      {data.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
      <button onClick={refresh}>Refresh</button>
    </div>
  )
}
```

### useFirestoreDocument

Fetch a single document:

```typescript
import { useFirestoreDocument } from '@/hooks/use-firestore'
import { ordersService } from '@/lib/firestore'

function OrderDetails({ orderId }) {
  const { data, loading, error } = useFirestoreDocument(
    () => ordersService.getById(orderId),
    [orderId]
  )
  
  if (loading) return <div>Loading order...</div>
  if (error) return <div>Error: {error}</div>
  if (!data) return <div>Order not found</div>
  
  return <div>Order #{data.orderNumber}</div>
}
```

## Sync Utilities

### Manual Sync

```typescript
import { firestoreSync } from '@/lib/firestore-sync'

// Sync products to Firestore
await firestoreSync.syncProductsToFirestore(localProducts)

// Sync products from Firestore
const products = await firestoreSync.syncProductsFromFirestore()

// Sync all data to Firestore
await firestoreSync.syncAllToFirestore({
  products: localProducts,
  orders: localOrders,
  coupons: localCoupons,
  campaigns: localCampaigns,
  banners: localBanners,
  tags: localTags
})

// Sync all data from Firestore
const allData = await firestoreSync.syncAllFromFirestore()
```

### Admin UI Sync

The application includes a full admin interface for managing Firestore sync:

1. Navigate to Admin Dashboard
2. Click "Firestore Sync" in the sidebar
3. Use "Upload to Firestore" to push local data to cloud
4. Use "Download from Firestore" to pull cloud data locally
5. Individual collection sync available for granular control

## Security

### Firestore Rules

The application uses security rules to protect data:

- **Products**: Public read, admin-only write
- **Orders**: Owner or admin read, authenticated create, admin update
- **Users**: Self or admin access
- **Coupons/Campaigns/Banners/Tags**: Public read, admin write

See `FIRESTORE_SETUP.md` for complete security rules.

### Environment Variables

Never commit your Firebase configuration to version control. Use environment variables:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

## Best Practices

### 1. Error Handling

Always wrap Firestore calls in try-catch blocks:

```typescript
try {
  const products = await productsService.getAll()
  setProducts(products)
} catch (error) {
  console.error('Failed to fetch products:', error)
  toast.error('Could not load products')
}
```

### 2. Optimistic Updates

Update UI immediately, sync to Firestore in background:

```typescript
// Update local state first
setProducts(prev => prev.map(p => 
  p.id === productId ? { ...p, stock: newStock } : p
))

// Then sync to Firestore
await productsService.update(productId, { stock: newStock })
```

### 3. Batch Operations

Use batch operations for multiple writes:

```typescript
await productsService.bulkUpdateStock([
  { id: 'prod-1', quantity: -1 },
  { id: 'prod-2', quantity: -2 },
  { id: 'prod-3', quantity: -3 }
])
```

### 4. Query Optimization

- Use indexes for complex queries
- Limit result sets when possible
- Cache frequently accessed data locally

### 5. Real-time Updates

For real-time synchronization, consider implementing Firestore listeners (not currently implemented, but can be added):

```typescript
import { onSnapshot, collection } from 'firebase/firestore'

const unsubscribe = onSnapshot(
  collection(db, 'products'),
  (snapshot) => {
    const products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    setProducts(products)
  }
)

// Cleanup
return () => unsubscribe()
```

## Troubleshooting

### Common Issues

**"Permission denied"**
- Check Firestore security rules
- Ensure user is authenticated
- Verify user role (admin/customer)

**"Index not found"**
- Click the error link to create index
- Or manually create in Firebase Console

**"Network error"**
- Check internet connection
- Verify Firebase configuration
- Check Firebase Console for outages

**Data not syncing**
- Check browser console for errors
- Verify `.env` file exists and is correct
- Ensure Firestore is enabled in Firebase Console

## Migration Guide

### From KV-only to Firestore

1. Set up Firebase project (see `FIRESTORE_SETUP.md`)
2. Configure environment variables
3. Go to Admin > Firestore Sync
4. Click "Upload All to Firestore"
5. Data is now backed up in cloud

### From Firestore to Fresh Install

1. Set up Firebase configuration
2. Go to Admin > Firestore Sync
3. Click "Download All from Firestore"
4. All cloud data is restored locally

## Performance Considerations

- Firestore has read/write limits (50k reads/day free tier)
- Cache data locally to minimize reads
- Use batch operations to reduce write operations
- Monitor usage in Firebase Console

## Future Enhancements

Potential improvements for Firestore integration:

1. **Real-time listeners**: Auto-sync on data changes
2. **Offline support**: Enhanced offline capabilities
3. **Conflict resolution**: Handle concurrent edits
4. **Incremental sync**: Only sync changed data
5. **Background sync**: Automatic periodic sync
6. **Data validation**: Server-side validation rules
7. **Audit logs**: Track all data changes
8. **Backup/restore**: Automated backups

## Support

For Firebase/Firestore specific issues:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Guide](https://firebase.google.com/docs/firestore)
- [Firebase Support](https://firebase.google.com/support)
