# Real-Time Inventory Warnings System

## Overview

The Real-Time Inventory Warnings system provides comprehensive, proactive stock monitoring with instant alerts for low stock and out-of-stock situations. This system helps store administrators stay on top of inventory levels and prevent stockouts before they impact customer orders.

## Features

### 1. **Live Stock Monitoring Dashboard**
- **Real-time alert feed**: See every stock change as it happens with timestamp
- **Alert categorization**: Critical (out of stock), Low (≤10 units), Restocked (replenished)
- **Visual indicators**: Color-coded alerts with animated badges
- **Alert history**: Track up to 50 recent stock changes
- **Notification controls**: Toggle notifications and sound alerts on/off

### 2. **Intelligent Alert System**
- **Threshold-based warnings**: Automatically triggers when stock falls below configurable threshold (default: 10 units)
- **Critical alerts**: Special high-priority alerts for items that reach zero stock
- **Restock notifications**: Positive feedback when items are replenished above threshold
- **Toast notifications**: Non-intrusive popup notifications with appropriate severity levels
- **Sound alerts**: Optional audio cues for stock events (can be toggled)

### 3. **Stock Alert Components**

#### **LowStockAlerts Component**
Shows expandable panels with detailed information about low stock and critical stock items.

**Features:**
- Animated appearance/disappearance of alerts
- Dismissible alerts (can be individually hidden)
- Shows previous stock levels vs current
- Displays product details (category, price, stock level)
- Separate sections for critical and low stock items
- Show/hide dismissed alerts

**Usage:**
```tsx
import { LowStockAlerts } from '@/components/admin/LowStockAlerts'

<LowStockAlerts threshold={10} showDismissed={false} />
```

#### **StockNotificationBadge Component**
Displays a notification badge on the Stock Management menu item indicating the number of active stock alerts.

**Features:**
- Live count of critical + low stock items
- Animated pulse for critical items
- Color-coded (red for critical, yellow for low stock)
- Auto-hides when no alerts
- Icon changes based on alert type

**Usage:**
```tsx
import { StockNotificationBadge } from '@/components/admin/StockNotificationBadge'

<StockNotificationBadge threshold={10} />
```

#### **RealtimeStockMonitor Component**
Full dashboard view with comprehensive monitoring capabilities.

**Features:**
- Stock statistics cards (Total, Critical, Low Stock, Healthy)
- Real-time alert feed with animations
- Notification toggle controls (alerts and sound)
- Two separate lists: Critical Stock Items and Low Stock Items
- Scrollable alert history
- Timestamp display (relative time: "Just now", "5m ago", etc.)
- Empty states with helpful messaging

**Usage:**
```tsx
import { RealtimeStockMonitor } from '@/components/admin/RealtimeStockMonitor'

<RealtimeStockMonitor />
```

### 4. **useLowStockMonitor Hook**
Custom React hook for monitoring stock levels with configurable options.

**Features:**
- Tracks stock changes across all active products
- Generates alerts based on threshold crossings
- Plays optional sound notifications
- Maintains alert history
- Provides utility functions for stock analysis

**API:**
```tsx
import { useLowStockMonitor } from '@/hooks/use-low-stock-monitor'

const {
  alerts,                    // Array of recent stock alerts
  clearAlerts,              // Function to clear alert history
  getLowStockProducts,      // Get products with low stock
  getCriticalStockProducts, // Get out-of-stock products
  getStockStats,           // Get summary statistics
  threshold                // Current threshold value
} = useLowStockMonitor({
  threshold: 10,           // Stock level threshold (default: 10)
  enableNotifications: true, // Show toast notifications (default: true)
  enableSound: false        // Play sound alerts (default: false)
})
```

**Stock Alert Object:**
```typescript
interface StockAlert {
  productId: string
  productName: string
  previousStock: number
  currentStock: number
  alertType: 'critical' | 'low' | 'restocked'
  timestamp: number
}
```

**Stock Statistics:**
```typescript
interface StockStats {
  total: number      // Total active products
  critical: number   // Products with 0 stock
  low: number       // Products with 1-10 stock
  healthy: number   // Products with >10 stock
}
```

### 5. **Integration Points**

#### **Admin Dashboard**
The `AdminDashboard` automatically displays the `LowStockAlerts` component when there are stock issues:

```tsx
{(stats.outOfStockCount > 0 || stats.lowStockCount > 0) && (
  <div>
    <LowStockAlerts threshold={10} />
  </div>
)}
```

#### **Stock Management Page**
The `AdminStock` page features a tabbed interface:
- **Real-Time Monitor Tab**: Full `RealtimeStockMonitor` dashboard
- **Stock Management Tab**: Traditional stock management table with inline alerts

#### **Admin Sidebar**
The `AdminLayout` displays a `StockNotificationBadge` on the Stock Management menu item for quick visibility:

```tsx
{isStockSection && (
  <div className="ml-auto">
    <StockNotificationBadge threshold={10} />
  </div>
)}
```

## Alert Behavior

### Critical Stock Alerts (Out of Stock)
- **Trigger**: When stock changes from >0 to 0
- **Display**: Red destructive badge with warning icon
- **Toast**: Error-level toast (10 second duration)
- **Sound**: Low-high frequency sweep (0.3s)
- **Message**: "[Product Name] is now out of stock!"

### Low Stock Warnings
- **Trigger**: When stock falls from above threshold to at/below threshold
- **Display**: Yellow warning badge with package icon
- **Toast**: Warning-level toast (5 second duration)
- **Sound**: Single mid-frequency tone (0.2s)
- **Message**: "[Product Name] is running low (X units remaining)"

### Restock Notifications
- **Trigger**: When stock rises from at/below threshold to above threshold
- **Display**: Green success badge with checkmark icon
- **Toast**: Success-level toast (3 second duration)
- **Sound**: Rising tone sequence (0.2s)
- **Message**: "[Product Name] has been restocked (X units)"

## Persistence

### Dismissed Alerts
Dismissed alerts are stored in the KV store using the key `dismissed-stock-alerts`:
```typescript
const [dismissedAlerts, setDismissedAlerts] = useKV<string[]>('dismissed-stock-alerts', [])
```

Dismissed alerts can be cleared using the "Show Dismissed" button in the `LowStockAlerts` component.

### Stock Data
All product stock levels are stored in the KV store under the key `products` and sync automatically across all admin sessions.

## User Experience

### For Store Administrators
1. **Immediate Awareness**: Toast notifications ensure admins are instantly aware of stock changes even when working in other sections
2. **Visual Indicators**: Badge on sidebar menu shows at-a-glance alert count
3. **Detailed Monitoring**: Real-time monitor dashboard provides comprehensive overview
4. **Actionable Alerts**: Each alert shows specific product details and stock levels
5. **Historical Context**: Alert feed shows when changes occurred
6. **Flexible Controls**: Can toggle notifications and sound based on preference
7. **Clean Interface**: Dismissible alerts prevent alert fatigue

### Alert Priority
1. **Critical (Highest)**: Out of stock items - red, animated, persistent
2. **Low Stock (Medium)**: Low inventory items - yellow, standard display
3. **Restocked (Low)**: Positive reinforcement - green, brief display

## Performance Considerations

- **Efficient Updates**: Only processes stock changes, not constant polling
- **Limited History**: Maintains max 50 alerts to prevent memory issues
- **Optimized Animations**: Uses Framer Motion with proper AnimatePresence
- **Debounced Sounds**: Prevents audio spam from rapid changes
- **Conditional Rendering**: Components only render when needed

## Future Enhancements

Potential improvements for the inventory warning system:

1. **Predictive Alerts**: Forecast when items will run out based on sales velocity
2. **Email Notifications**: Send email alerts for critical stock situations
3. **Supplier Integration**: Auto-generate reorder requests
4. **Custom Thresholds**: Per-product or per-category threshold settings
5. **Alert Rules**: Complex rules (e.g., "alert if stock drops 50% in 1 hour")
6. **Batch Operations**: Quick restock buttons in alert panels
7. **Export Alerts**: Download alert history as CSV
8. **Slack/SMS Integration**: Send alerts to external channels
9. **Firestore Real-Time**: Integrate with Firestore listeners for cross-device sync

## Firestore Integration (Future)

When integrated with Firestore, the system will:
- Use `useRealtimeLowStock()` hook from `use-firestore-realtime.tsx`
- Sync alerts across all connected admin devices
- Persist alert history in Firestore
- Enable multi-admin collaboration with shared alert visibility

Example Firestore hook usage:
```typescript
import { useRealtimeLowStock } from '@/hooks/use-firestore-realtime'

const { data: lowStockProducts, loading, error } = useRealtimeLowStock(10)
```

## Testing Recommendations

To test the inventory warning system:

1. **Lower Threshold**: Set a high threshold (e.g., 50) to trigger more alerts
2. **Manual Stock Changes**: Use the Stock Management table to adjust values
3. **Rapid Changes**: Quickly increase/decrease stock to test animation
4. **Sound Alerts**: Enable sound and trigger different alert types
5. **Dismiss/Clear**: Test dismissing individual alerts and clearing all
6. **Multiple Products**: Change stock on multiple products simultaneously
7. **Edge Cases**: Test threshold boundaries (9→10, 10→11, 0→1, 1→0)

## Support

For questions or issues related to the inventory warning system, refer to:
- Component source code in `/src/components/admin/`
- Hook implementation in `/src/hooks/use-low-stock-monitor.tsx`
- Type definitions in `/src/lib/types.ts`
- PRD documentation in `/PRD.md`
