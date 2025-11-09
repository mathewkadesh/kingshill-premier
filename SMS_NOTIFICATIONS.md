# SMS Notifications System

This document describes the SMS notification system implemented in the Kingshill Mart application.

## Overview

The SMS notification system automatically sends text messages to customers at key points in their order journey. All SMS notifications are triggered automatically and logged for tracking and debugging purposes.

## Features

### Automatic SMS Triggers

The system automatically sends SMS notifications for the following events:

1. **Order Placed** - Sent immediately when a customer completes checkout
   - Includes order number, collection date/time, and total amount
   - Includes ID requirement warning if order contains age-restricted items

2. **Order Collected** - Sent when admin marks order as collected
   - Thanks customer for collecting their order
   - Includes request for feedback

3. **Order Cancelled** - Sent when admin cancels an order
   - Notifies customer of cancellation
   - Includes refund information

### Mobile Number Collection

- **Registration**: Mobile numbers are collected during customer registration
- **Guest Checkout**: Mobile numbers are required for guest checkout
- **Format Validation**: UK phone numbers are validated (07XXX XXXXXX format)
- **Auto-formatting**: Phone numbers are automatically formatted to international format (+44)

## Technical Implementation

### Key Files

- `src/lib/sms-notifications.ts` - Core SMS notification logic
- `src/hooks/use-sms-notifications.tsx` - React hook for SMS functionality
- `src/components/admin/AdminSMSNotifications.tsx` - Admin UI for viewing SMS history

### SMS Notification Structure

```typescript
interface SMSNotification {
  id: string
  orderId: string
  orderNumber: string
  phoneNumber: string
  message: string
  status: 'pending' | 'sent' | 'failed'
  sentAt?: string
  createdAt: string
  eventType: 'order_placed' | 'order_ready' | 'collection_reminder' | 'order_collected' | 'order_cancelled'
}
```

### Using SMS Notifications in Components

```typescript
import { useSMSNotifications } from '@/hooks/use-sms-notifications'

function MyComponent() {
  const { sendNotification } = useSMSNotifications()
  
  // Send a notification
  const handleOrderStatusChange = async (order: Order) => {
    await sendNotification(order, 'order_collected')
  }
}
```

## Admin Dashboard

The admin panel includes an "SMS Notifications" section that provides:

- **Statistics Dashboard**
  - Total notifications sent
  - Successfully sent notifications
  - Failed notifications
  - Pending notifications

- **Notification History**
  - View all SMS notifications
  - Filter by status (sent/failed)
  - View detailed message content
  - Track delivery status

- **Notification Details**
  - Order number
  - Recipient phone number
  - Message content
  - Timestamp
  - Delivery status

## Message Templates

### Order Placed
```
Kingshill Mart - Order #[ORDER_NUMBER]

Thank you for your order! Your items will be ready for collection on [DATE] at [TIME].

Total: £[AMOUNT]

⚠️ ID Required: Please bring valid photo ID for age-restricted items.

Kingshill Mart
123 Kingshill Avenue
```

### Order Collected
```
Kingshill Mart - Order #[ORDER_NUMBER]

Thank you for collecting your order! We hope to see you again soon.

⭐ Rate your experience: [link]

Kingshill Mart
```

### Order Cancelled
```
Kingshill Mart - Order #[ORDER_NUMBER]

Your order has been cancelled. If you didn't request this, please contact us immediately.

Any charges will be refunded within 3-5 business days.

Kingshill Mart
123 Kingshill Avenue
```

## Phone Number Formatting

The system automatically formats phone numbers to the international E.164 format:

- `07123456789` → `+447123456789`
- `447123456789` → `+447123456789`
- `+447123456789` → `+447123456789` (no change)

## Integration with Order Flow

### Checkout Process
1. Customer completes checkout with phone number
2. Order is created and saved
3. SMS notification is automatically queued
4. Notification is sent and logged
5. Customer receives confirmation SMS

### Admin Order Management
1. Admin changes order status (collected/cancelled)
2. Status change triggers SMS notification
3. Customer receives status update SMS
4. Notification is logged in admin panel

## Demo Mode

In the current implementation, SMS notifications are simulated:
- Messages are logged to the console
- Status is marked as "sent" after a brief delay
- No actual SMS gateway is connected

### Connecting a Real SMS Gateway

To connect a real SMS service (Twilio, AWS SNS, etc.), update the `sendSMSNotification` function in `src/lib/sms-notifications.ts`:

```typescript
export async function sendSMSNotification(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber)
    
    // Replace this with your SMS gateway API call
    // Example for Twilio:
    // await twilioClient.messages.create({
    //   body: message,
    //   from: YOUR_TWILIO_NUMBER,
    //   to: formattedPhone
    // })
    
    return { success: true }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}
```

## Best Practices

1. **Always validate phone numbers** before sending SMS
2. **Log all SMS attempts** for debugging and compliance
3. **Handle failures gracefully** - don't block order processing if SMS fails
4. **Include opt-out instructions** in messages (for production)
5. **Respect rate limits** of your SMS provider
6. **Monitor costs** - SMS can be expensive at scale

## Privacy & Compliance

- Phone numbers are stored securely alongside user data
- SMS notifications are sent only to customers who have provided their phone number
- For production use, ensure compliance with:
  - GDPR (EU)
  - PECR (UK)
  - TCPA (US)
  - Other relevant telecommunications regulations

## Future Enhancements

Potential improvements to the SMS notification system:

- [ ] Collection reminder SMS (1 hour before collection time)
- [ ] Order ready notification (when items are prepared)
- [ ] Delivery status updates (if delivery is added)
- [ ] SMS opt-in/opt-out functionality
- [ ] Customizable message templates via admin panel
- [ ] SMS notification preferences per customer
- [ ] Two-way SMS communication
- [ ] SMS verification for phone numbers
- [ ] Support for international phone numbers
- [ ] SMS analytics and reporting
