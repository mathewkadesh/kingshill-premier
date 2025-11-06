# Planning Guide

A comprehensive Click & Collect web application for Kingshill Premier Store, a UK corner shop, enabling customers to browse products, place orders online, schedule collection times, and pay digitally, while providing store staff with a robust admin dashboard to manage inventory, orders, and business analytics.

**Experience Qualities**:
1. **Efficient** - The checkout process should be lightning-fast with minimal friction, allowing busy customers to complete their order in under 2 minutes.
2. **Trustworthy** - Clear pricing, VAT breakdown, age-restriction notices, and order confirmations create confidence in the digital shopping experience.
3. **Familiar** - The interface should feel like walking into a friendly local shop - simple, welcoming, and unpretentious, avoiding corporate complexity.

**Complexity Level**: Complex Application (advanced functionality, accounts)
  - This is a full e-commerce platform with dual interfaces (customer storefront + admin dashboard), user authentication, payment processing, inventory management, order lifecycle, time-slot booking, and business analytics. It requires sophisticated state management, real-time calculations, and multi-role access control.

## Essential Features

### 1. Product Browsing & Discovery
- **Functionality**: Display categorized product catalog with search, filtering by category, stock availability, and age restrictions
- **Purpose**: Enable customers to quickly find items they need from a familiar corner shop inventory
- **Trigger**: Customer lands on home page or clicks "Start Shopping"
- **Progression**: Home page → Product listing (filter by category) → Product details view → Add to basket
- **Success criteria**: Products load in <1s, categories are intuitive, age-restricted items show 18+ badge, stock levels are accurate

### 2. Real-time Shopping Basket
- **Functionality**: Dynamic cart with instant quantity updates, automatic VAT calculation (20%), subtotal and total recalculation without page refresh
- **Purpose**: Give customers immediate feedback on their order cost and contents as they shop
- **Trigger**: Customer clicks "Add to basket" or modifies quantities
- **Progression**: Add item → Basket updates (animation) → Adjust quantity (+/-) → Totals recalculate instantly → View full basket
- **Success criteria**: All calculations update within 100ms, VAT is accurate to 2 decimal places, basket persists across sessions

### 3. Collection Time Scheduling
- **Functionality**: Date picker with available time slots (30-minute intervals), supports same-day and future scheduling, prevents double-booking
- **Purpose**: Allow customers to choose convenient collection times while managing store capacity
- **Trigger**: Customer clicks "Proceed to Collection & Payment" in basket
- **Progression**: View basket → Select collection option (Today/Future) → Choose date → Select available time slot → Confirm slot → Proceed to payment
- **Success criteria**: Only available slots shown, past times are disabled, confirmation displays chosen time clearly

### 4. Customer Authentication & Accounts
- **Functionality**: Sign up/login system with JWT tokens, persistent sessions, password security, guest checkout option
- **Purpose**: Enable saved payment methods, order history, receipt downloads, and personalized reordering
- **Trigger**: Customer clicks "Sign in / Register" or attempts to save payment method
- **Progression**: Click sign in → Enter email/password (or register) → Authenticate → Access account features (saved cards, order history, quick reorder)
- **Success criteria**: Login persists across sessions, guest checkout works seamlessly, passwords are hashed, JWT expires appropriately

### 5. Mock Payment Processing
- **Functionality**: Apple Pay simulation, saved card/wallet management, new card addition (tokenized mock), payment confirmation
- **Purpose**: Demonstrate complete checkout flow with modern payment options without actual payment gateway integration
- **Trigger**: Customer confirms collection time and proceeds to payment
- **Progression**: Choose payment method (Apple Pay/Saved/New) → Enter details (if new card) → Process payment → Show confirmation → Create order record
- **Success criteria**: Payment flow feels realistic, confirmation shows order number and collection details, order status is "Pending Collection"

### 6. Age-Restricted Product Handling
- **Functionality**: Automatic flagging of orders containing alcohol, cigarettes, vapes, or lottery with "ID REQUIRED AT COLLECTION" notices
- **Purpose**: Ensure legal compliance and prepare both customer and staff for ID verification at collection
- **Trigger**: Customer adds age-restricted item to basket
- **Progression**: Add restricted item → 18+ badge appears → Checkout shows ID warning → Order flagged → Admin sees ID requirement → Staff verifies at collection
- **Success criteria**: All age-restricted items are flagged, warnings appear in checkout and confirmation, admin view highlights ID checks prominently

### 7. Admin Dashboard
- **Functionality**: Left-sidebar navigation with sections for Orders, Products, Stock Management, Reports/Analytics, with CRUD operations
- **Purpose**: Give store staff complete control over inventory, order fulfillment, and business insights
- **Trigger**: Admin logs in and accesses dashboard
- **Progression**: Login → Dashboard home (today's metrics) → Navigate sections → View/edit records → Save changes → See updates reflected
- **Success criteria**: All CRUD operations work, charts display accurate data, orders can be marked as collected/completed, stock updates reflect immediately

### 8. Order Management & Status Tracking
- **Functionality**: Order lifecycle (Pending Collection → Collected → Completed/Cancelled), status updates, customer notifications, order history
- **Purpose**: Provide visibility into order status for both customers and staff, ensure smooth collection process
- **Trigger**: Order is created after payment, or admin updates status
- **Progression**: Order placed → Status "Pending Collection" → Customer sees in "My Orders" → Admin sees in "Today's Orders" → Staff marks collected → Status updates → Archive
- **Success criteria**: Status changes are instant, customers can view order details and receipt, admin can filter by status and date

### 9. Analytics & Reporting
- **Functionality**: Revenue charts, top-selling products, order volume trends, peak collection times, category performance
- **Purpose**: Help store owner make data-driven decisions on inventory, staffing, and promotions
- **Trigger**: Admin navigates to Reports/Analytics section
- **Progression**: View reports → Filter by date range → See charts (revenue, products, times) → Export data (future)
- **Success criteria**: Charts are visually clear, data is accurate, date filtering works, insights are actionable

### 10. Stock Management
- **Functionality**: Real-time stock level tracking, low-stock alerts, bulk editing, product CRUD (add/edit/delete/deactivate)
- **Purpose**: Prevent overselling, maintain accurate inventory, manage product catalog efficiently
- **Trigger**: Admin accesses Stock Management or Products section
- **Progression**: View products → Edit stock level → Save → System prevents orders if out of stock → Low stock warning appears → Restock
- **Success criteria**: Stock decrements on order placement, "Out of stock" shown to customers, admin gets alerts at threshold

## Edge Case Handling

- **Out of Stock During Checkout** - If an item sells out while customer is checking out, show clear notification and remove item from basket with option to continue or browse alternatives
- **Expired Time Slots** - If a customer leaves checkout page open and their selected time slot becomes unavailable, prompt them to select a new slot before payment
- **Abandoned Baskets** - Preserve basket contents for 24 hours for logged-in users, 2 hours for guests, with option to clear manually
- **Age Restriction Attempts** - All age-restricted purchases are allowed online but flagged; no age verification happens until in-person collection
- **Duplicate Orders** - Prevent duplicate order submission with debounced payment button and order ID tracking
- **Network Failures** - Show clear error messages for failed API calls, preserve form data, provide retry mechanism
- **Invalid Promo Codes** - Gracefully handle invalid codes with helpful error messages (future feature)
- **Concurrent Admin Edits** - Last-write-wins for now, with future consideration for optimistic locking
- **Mobile Keyboard Overlap** - Ensure input fields scroll into view and forms are accessible on small screens
- **Payment Failures** - Clear error messaging with option to try different payment method, order is not created until payment succeeds

## Design Direction

The design should evoke a sense of modern convenience blended with local-shop warmth - clean and efficient like a well-run convenience store, yet friendly and approachable like your neighborhood corner shop. The interface should feel professional without being sterile, using a minimal design that prioritizes speed and clarity over decorative elements, with purposeful touches that make customers feel welcomed and staff feel empowered.

## Color Selection

**Complementary (opposite colors)** - Using a warm primary green (representing freshness and trust common in UK convenience stores like Premier) complemented by warm orange accents (for calls-to-action and energy), creating visual interest while maintaining professional appeal.

- **Primary Color**: Deep Fresh Green `oklch(0.45 0.15 145)` - Communicates trust, freshness, and aligns with UK convenience store branding expectations; used for header, primary buttons, and key actions
- **Secondary Colors**: Soft Neutral Gray `oklch(0.96 0.005 270)` for backgrounds and cards, Mid Gray `oklch(0.65 0.01 270)` for supporting elements
- **Accent Color**: Warm Coral Orange `oklch(0.68 0.17 35)` - Attention-grabbing for CTAs like "Add to Basket", "Pay Now", and important status badges
- **Foreground/Background Pairings**:
  - Background (White `oklch(1 0 0)`): Dark text `oklch(0.2 0.01 270)` - Ratio 16.5:1 ✓
  - Card (Soft Gray `oklch(0.96 0.005 270)`): Dark text `oklch(0.2 0.01 270)` - Ratio 15.2:1 ✓
  - Primary (Deep Green `oklch(0.45 0.15 145)`): White text `oklch(1 0 0)` - Ratio 7.8:1 ✓
  - Secondary (Mid Gray `oklch(0.65 0.01 270)`): Dark text `oklch(0.2 0.01 270)` - Ratio 5.2:1 ✓
  - Accent (Warm Orange `oklch(0.68 0.17 35)`): Dark text `oklch(0.2 0.01 270)` - Ratio 5.5:1 ✓
  - Muted (Light Gray `oklch(0.88 0.005 270)`): Mid-dark text `oklch(0.35 0.01 270)` - Ratio 7.1:1 ✓
  - Destructive (Red `oklch(0.55 0.22 25)`): White text `oklch(1 0 0)` - Ratio 5.8:1 ✓

## Font Selection

Typefaces should convey modern efficiency while remaining warm and accessible, avoiding overly corporate fonts in favor of friendly, highly-readable options suitable for quick-scanning product lists and checkout flows - **Inter** for interface elements and **Lora** for any promotional or welcoming content.

- **Typographic Hierarchy**:
  - H1 (Store Name/Page Titles): Inter Bold / 32px / -0.02em letter-spacing / 38px line-height
  - H2 (Section Headers): Inter SemiBold / 24px / -0.01em letter-spacing / 32px line-height
  - H3 (Product Names, Card Titles): Inter Medium / 18px / normal letter-spacing / 26px line-height
  - Body (Descriptions, Form Labels): Inter Regular / 16px / normal letter-spacing / 24px line-height (1.5)
  - Small (Prices, Metadata): Inter Medium / 14px / normal letter-spacing / 20px line-height
  - Caption (Timestamps, Badges): Inter Regular / 12px / 0.01em letter-spacing / 18px line-height
  - Button Text: Inter SemiBold / 16px / 0.01em letter-spacing / uppercase for primary actions

## Animations

Animations should enhance efficiency and provide subtle confirmation - every motion serves to guide the user's attention to their next action or confirm their previous one, with particular focus on basket updates, quantity changes, and checkout progression. The overall feel should be snappy and responsive rather than showy.

- **Purposeful Meaning**: Animations communicate system response (item added to basket with a satisfying scale+fade), guide attention to collection time requirements (subtle pulse on ID warnings), and smooth transitions between checkout steps (slide transitions that maintain spatial context)
- **Hierarchy of Movement**:
  1. **Critical**: Basket icon bounce + count update when item added, payment processing spinner
  2. **Important**: Product card hover lift, button press feedback, form validation shake on error
  3. **Supportive**: Page transitions, dropdown expansions, toast notifications slide-in
  4. **Subtle**: Nav underline slide, card border glow on focus, skeleton loading pulses

## Component Selection

- **Components**: 
  - **Navigation**: Custom top bar with store branding, shadcn Dropdown Menu for user account, Badge for basket count
  - **Product Display**: shadcn Card components with hover states, Badge for 18+ indicators, Button for add-to-basket
  - **Basket/Cart**: shadcn Sheet (slide-out panel) for quick view, Table for full checkout view, custom quantity stepper
  - **Forms**: shadcn Input, Select for time slots, Calendar (react-day-picker) for date selection, Form with react-hook-form validation
  - **Checkout Flow**: shadcn Tabs for payment methods, Radio Group for Apple Pay vs Saved Card, Dialog for confirmation
  - **Admin Dashboard**: shadcn Sidebar for navigation, Table with sorting/filtering, Charts (recharts) for analytics, Alert for low stock warnings
  - **Feedback**: sonner Toast for notifications, shadcn Alert for important notices, Progress for loading states
  - **Data Display**: shadcn Tabs for order status filtering, Accordion for order details, Separator for visual hierarchy

- **Customizations**: 
  - Custom quantity stepper with Phosphor icons (Minus/Plus) that works in both basket and product cards
  - Custom "Collection Time Slot" selector combining Calendar with time grid
  - Branded payment method cards for Apple Pay and Saved Wallet mockups
  - Admin metrics cards with icons and color-coded KPIs
  - Product image placeholder component for items without images

- **States**: 
  - Buttons: default (solid primary), hover (slight darken + shadow), active (pressed inset), disabled (opacity 50% + cursor not-allowed), loading (spinner)
  - Inputs: default (border-input), focus (ring-2 ring-primary), error (border-destructive + shake), filled (subtle background change)
  - Product Cards: default, hover (lift + shadow-lg), selected (border-primary), out-of-stock (opacity 60% + overlay text)
  - Order Status: pending (amber), collected (green), cancelled (red) with colored badges
  - Time Slots: available (clickable card), selected (border-primary bg-primary/10), unavailable (disabled + strikethrough)

- **Icon Selection**: 
  - Phosphor icons throughout: ShoppingCart/Basket for cart, Clock for time slots, Calendar for dates, User/UserCircle for account, 
  - ChartBar for analytics, Package for orders, Cube for products, WarningCircle for age restrictions (18+),
  - CheckCircle for completed, Clock for pending, X for cancel, Plus/Minus for quantities,
  - MagnifyingGlass for search, Funnel for filters, Download for receipts, CaretDown for dropdowns

- **Spacing**: 
  - Container padding: px-4 md:px-6 lg:px-8 (16px → 24px → 32px)
  - Card padding: p-4 md:p-6 (16px → 24px)
  - Section gaps: gap-6 md:gap-8 (24px → 32px)
  - Form field gaps: gap-4 (16px)
  - Button padding: px-6 py-3 (24px horizontal, 12px vertical)
  - Grid gaps: gap-4 (product grid), gap-2 (time slot grid)
  - Margin between sections: mb-8 md:mb-12 (32px → 48px)

- **Mobile**: 
  - Navigation collapses to hamburger menu below 768px with full-height slide-out menu
  - Product grid: 1 column (mobile) → 2 columns (tablet) → 3-4 columns (desktop)
  - Basket: Full-width slide-up sheet on mobile, side panel on desktop
  - Admin sidebar: Hidden by default on mobile with toggle button, always visible on desktop
  - Tables: Horizontal scroll on mobile with sticky first column, full view on desktop
  - Forms: Single column on mobile with full-width inputs, can expand to 2-column on desktop
  - Collection time slots: Vertical scrolling list on mobile, grid on desktop
  - Font sizes: Scale down by 10% on screens <640px for body text
