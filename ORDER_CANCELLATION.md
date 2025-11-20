# Order Cancellation Feature

## Overview

The order cancellation feature provides a comprehensive system for managing order cancellations with detailed reasons and product unavailability tracking. When an admin cancels an order, they can specify why and which products are unavailable, and customers receive detailed notifications.

## Features

### 1. Cancellation Reasons

Admins can select from predefined cancellation reasons:

- **Customer Request** - Customer asked to cancel the order
- **Products Not Available** - One or more items are out of stock or unavailable
- **Payment Issue** - Problem with payment processing or verification
- **Collection Time Unavailable** - Selected collection time is no longer available
- **Duplicate Order** - Customer placed multiple orders by mistake
- **Other** - Other reason not listed above

### 2. Product Unavailability Management

When selecting "Products Not Available" as the cancellation reason:

- Admins can select specific items that are unavailable
- For each unavailable item, admins can provide a reason (e.g., "Out of stock", "Discontinued", "Supplier issue")
- The system shows:
  - Original order total
  - Recalculated total if only some items are unavailable
  - Number of remaining items
  - Advisory to contact customer about partial fulfillment

### 3. Order Adjustment Options

When some (but not all) products are unavailable:

- The system calculates what the adjusted order would look like
- Shows the new subtotal, VAT, and total
- Provides a note reminding the admin to contact the customer
- Customer can decide whether to proceed with adjusted order or cancel completely

### 4. Customer Notifications

Customers receive detailed notifications when an order is cancelled:

**SMS Template Variables:**
- `{{customerName}}` - Customer's name
- `{{orderNumber}}` - Order number
- `{{cancellationReason}}` - Human-readable cancellation reason
- `{{unavailableProducts}}` - List of unavailable items with quantities
- `{{cancellationDetails}}` - Additional details provided by admin

**Example SMS:**
```
Hi John Smith, your order #KH-2024-001 has been cancelled. Reason: Some products are not available. Unavailable items: Coca Cola 2L (2), Fresh Milk (1). If you have any questions, please contact us. We apologize for any inconvenience.
```

### 5. Order History Display

**Admin View:**
- Cancelled orders show cancellation reason
- Additional details provided by admin
- List of unavailable items with reasons
- Clear visual indication with red/destructive styling

**Customer View:**
- Cancelled orders are clearly marked
- Shows cancellation reason in customer-friendly language
- Lists unavailable items if applicable
- Displays any additional details

## Usage

### Cancelling an Order (Admin)

1. Navigate to Admin Panel → Orders
2. Select the order to cancel
3. Click the "Cancel" button
4. In the cancellation dialog:
   - Select a cancellation reason
   - If "Products Not Available":
     - Check the items that are unavailable
     - Provide a reason for each unavailable item
     - Review the recalculated order total
   - Add any additional details (optional)
   - Review customer information
5. Click "Confirm Cancellation"

The customer will automatically receive an SMS notification with the cancellation details.

### Viewing Cancelled Orders (Customer)

1. Navigate to "Order Status" page
2. Cancelled orders show:
   - Red "Cancelled" badge
   - Cancellation reason
   - List of unavailable items (if applicable)
   - Additional details from the store

## Data Structure

### Order Type Extensions

```typescript
interface Order {
  // ... existing fields
  cancellationReason?: CancellationReason
  cancellationDetails?: string
  unavailableItems?: UnavailableItem[]
}

type CancellationReason = 
  | 'customer_request'
  | 'products_unavailable'
  | 'payment_issue'
  | 'collection_time_unavailable'
  | 'duplicate_order'
  | 'other'

interface UnavailableItem {
  productId: string
  productName: string
  quantity: number
  reason: string
}
```

## Notification Templates

### Customizing Cancellation Messages

1. Navigate to Admin Panel → Notification Templates
2. Select "Order Cancelled"
3. Edit the SMS and Email templates
4. Use available variables:
   - `{{customerName}}`
   - `{{orderNumber}}`
   - `{{collectionDate}}`
   - `{{collectionTime}}`
   - `{{total}}`
   - `{{cancellationReason}}` (cancellation-specific)
   - `{{unavailableProducts}}` (cancellation-specific)

## Best Practices

### When Products Are Unavailable

1. **Be Specific** - Provide clear reasons for why items are unavailable
2. **Suggest Alternatives** - In the additional details, mention if similar products are available
3. **Contact Customer** - For high-value orders or partial unavailability, call the customer to discuss options
4. **Update Inventory** - Ensure product stock levels are updated to prevent future issues

### When Cancelling Orders

1. **Act Quickly** - Cancel orders as soon as you know there's an issue
2. **Be Clear** - Provide enough detail in the cancellation reason and additional details
3. **Be Professional** - Use polite, apologetic language in additional details
4. **Follow Up** - For customer requests, confirm the cancellation was received

### Communication Tips

**Good Additional Details Examples:**
- "We apologize - our supplier was unable to deliver these items. Would you like to proceed with the remaining items?"
- "Unfortunately, we ran out of stock earlier today. We'll have fresh stock tomorrow if you'd like to place a new order."
- "As per your phone request, your order has been cancelled. Looking forward to serving you next time!"

**Avoid:**
- Vague reasons without context
- Blaming the customer
- Not providing any additional information when items are unavailable

## Integration with Existing Features

### Order Workflow

The cancellation feature integrates with the existing order status workflow:

1. **Pending** → Can be cancelled
2. **Preparing** → Can be cancelled (products may have been unavailable during preparation)
3. **Ready to Collect** → Can be cancelled (customer may have changed plans)
4. **Collected** → Cannot be cancelled
5. **Completed** → Cannot be cancelled

### Notification System

- Cancellation notifications use the same SMS/Email system as other order status notifications
- Templates can be customized in the Notification Templates admin section
- All cancellation notifications are logged in the SMS notifications history

### Inventory Management

When products are marked as unavailable:
- Consider updating stock levels in Admin → Stock Management
- Review low stock alerts in Admin → Low Stock Monitor
- Update product availability if items are permanently discontinued

## Future Enhancements

Potential improvements for future iterations:

1. **Automatic Refund Processing** - Integrate with payment systems for automatic refunds
2. **Customer Self-Cancellation** - Allow customers to cancel their own orders within a time window
3. **Partial Order Fulfillment** - Allow system to automatically adjust orders when items are unavailable
4. **Cancellation Analytics** - Track cancellation reasons to identify recurring issues
5. **Alternative Product Suggestions** - Automatically suggest replacement products for unavailable items
