# Firestore Database Setup Guide

This application is fully integrated with Firebase Firestore for data persistence. Follow these steps to connect your Firestore database.

## Prerequisites

1. A Google/Firebase account
2. Basic understanding of Firestore (NoSQL database)

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard:
   - Enter project name (e.g., "kingshill-mart")
   - Enable/disable Google Analytics (optional)
   - Create project

## Step 2: Create a Firestore Database

1. In your Firebase project, click "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose a location (select closest to your users)
4. Start in **Production mode** (we'll configure rules later)
5. Click "Enable"

## Step 3: Get Your Firebase Configuration

1. In Firebase Console, click the gear icon next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon `</>` to add a web app
5. Register your app with a nickname (e.g., "Kingshill Web")
6. Copy the configuration values

## Step 4: Configure Your Application

1. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Firebase configuration values in `.env`:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXX
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
   ```

3. **Important**: Never commit `.env` to version control!

## Step 5: Set Up Firestore Security Rules

1. In Firebase Console, go to Firestore Database
2. Click the "Rules" tab
3. Replace the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Products - Read: Everyone, Write: Admins only
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Orders - Read: Owner or Admin, Write: Authenticated users
    match /orders/{orderId} {
      allow read: if request.auth != null && 
        (resource.data.customerId == request.auth.uid || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Users - Read/Write: Self or Admin
    match /users/{userId} {
      allow read: if request.auth != null && 
        (request.auth.uid == userId || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Coupons - Read: Everyone, Write: Admin only
    match /coupons/{couponId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Sales Campaigns - Read: Everyone, Write: Admin only
    match /sales_campaigns/{campaignId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Banners - Read: Everyone, Write: Admin only
    match /banners/{bannerId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Product Tags - Read: Everyone, Write: Admin only
    match /product_tags/{tagId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

4. Click "Publish"

## Step 6: Create Firestore Indexes

Some queries require composite indexes. Create them manually or wait for Firestore to prompt you when running queries:

1. **Products by category and active status**:
   - Collection: `products`
   - Fields: `category` (Ascending), `isActive` (Ascending), `name` (Ascending)

2. **Orders by customer and date**:
   - Collection: `orders`
   - Fields: `customerId` (Ascending), `createdAt` (Descending)

3. **Orders by status and date**:
   - Collection: `orders`
   - Fields: `status` (Ascending), `createdAt` (Descending)

4. **Orders by date range**:
   - Collection: `orders`
   - Fields: `createdAt` (Ascending), `createdAt` (Descending)

Or go to the "Indexes" tab and click "Add Index" for each.

## Step 7: Seed Initial Data (Optional)

You can manually add some test data through the Firebase Console:

### Sample Product Document (products collection):
```json
{
  "name": "Fresh Milk 2L",
  "description": "Fresh whole milk",
  "price": 2.50,
  "category": "groceries",
  "stock": 50,
  "isAgeRestricted": false,
  "isActive": true,
  "tags": [],
  "section": [],
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Database Collections Structure

### Collections:
- **products**: Product catalog
- **orders**: Customer orders
- **users**: User profiles and authentication data
- **coupons**: Discount coupon codes
- **sales_campaigns**: Automated sales promotions
- **banners**: Homepage promotional banners
- **product_tags**: Custom product tags

## Firestore Services Available

All Firestore operations are abstracted into service modules in `src/lib/firestore/`:

- `productsService`: CRUD operations for products
- `ordersService`: Order management
- `usersService`: User profile management
- `couponsService`: Coupon management
- `campaignsService`: Sales campaign management
- `bannersService`: Banner management
- `tagsService`: Tag management

### Example Usage:

```typescript
import { productsService } from '@/lib/firestore'

// Get all active products
const products = await productsService.getActive()

// Create a new product
const productId = await productsService.create({
  name: "Fresh Bread",
  description: "Freshly baked",
  price: 1.50,
  category: "bakery",
  stock: 30,
  isAgeRestricted: false,
  isActive: true
})

// Update product stock
await productsService.updateStock(productId, -5) // Decrease by 5

// Search products
const results = await productsService.search("bread")
```

## Testing the Connection

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Check the browser console for any Firebase connection errors

3. Try loading the products page - it should fetch from Firestore

4. Open Firebase Console > Firestore Database to see data in real-time

## Troubleshooting

### "Missing or insufficient permissions"
- Check your security rules
- Ensure you're authenticated if required
- Verify the user has the correct role (admin/customer)

### "The query requires an index"
- Click the link in the error message to auto-create the index
- Or manually create it in Firebase Console > Indexes

### "Firebase: Error (auth/unauthorized-domain)"
- Go to Firebase Console > Authentication > Settings > Authorized domains
- Add your domain (e.g., `localhost` for development)

### Environment variables not loading
- Ensure `.env` file exists in project root
- Restart your development server after changing `.env`
- Variables must start with `VITE_` to be accessible

## Security Best Practices

1. **Never expose your API key in public repositories**
2. Use Security Rules to restrict data access
3. Enable App Check for production (prevents API abuse)
4. Regularly audit your Firestore security rules
5. Use Firebase Authentication for user management
6. Enable Firebase billing alerts to monitor usage

## Performance Tips

1. **Use indexes** for complex queries
2. **Limit query results** to avoid large data transfers
3. **Cache data** locally when appropriate
4. **Paginate** large result sets
5. **Minimize document reads** by fetching only needed fields
6. **Use batch operations** for multiple writes

## Cost Management

Firestore pricing is based on:
- Document reads/writes
- Storage used
- Network bandwidth

**Free tier includes:**
- 50,000 reads/day
- 20,000 writes/day
- 1 GB storage
- 10 GB/month network egress

Monitor usage in Firebase Console > Usage and billing.

## Next Steps

1. Set up Firebase Authentication for user login
2. Configure Firebase Storage for product images
3. Set up Firebase Cloud Functions for backend logic
4. Enable Firebase Analytics for user tracking
5. Set up Firebase Hosting for deployment

## Support

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Guide](https://firebase.google.com/docs/firestore)
- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Support](https://firebase.google.com/support)
