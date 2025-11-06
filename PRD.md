# Planning Guide

A comprehensive Click & Collect web application for Kingshill Premier Store, a UK corner shop, enabling customers to browse products, place orders online, schedule collection times, and pay digitally, while providing store staff with a robust admin dashboard to manage inventory, orders, and business analytics.

**Experience Qualities**:
1. **Sophisticated** - The interface should feel premium and refined, with elegant typography, generous spacing, and smooth interactions that convey quality and attention to detail.
2. **Effortless** - The shopping experience should be intuitive and frictionless, with clear visual hierarchy and purposeful design that guides users naturally through their journey.
3. **Trustworthy** - Clean design, transparent pricing, clear information architecture, and professional presentation build confidence in the digital shopping experience.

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

The design evokes a sophisticated, modern e-commerce experience inspired by premium brands like Parfets - clean and minimal with generous white space, elegant typography, and subtle gradients. The interface feels professional and refined while maintaining approachability, using a sophisticated dark navy/indigo primary color that exudes trust and quality. The design prioritizes visual hierarchy through bold typography, ample spacing, and purposeful animation that enhances rather than distracts.

## Color Selection

**Sophisticated Navy & Clean Neutrals** - Using a refined dark navy/indigo as the primary color (representing trust, sophistication, and premium quality) with clean, bright backgrounds and subtle gradients, creating an elegant, upscale visual identity that feels modern and trustworthy.

- **Primary Color**: Sophisticated Navy `oklch(0.35 0.08 264)` - Communicates trust, quality, and sophistication; used for primary actions, accents, and brand elements
- **Secondary Colors**: Crisp White `oklch(1 0 0)` for cards, Near White `oklch(0.99 0.002 264)` for backgrounds, Light Gray `oklch(0.96 0.005 264)` for muted elements
- **Accent Color**: Same Navy `oklch(0.35 0.08 264)` - Used consistently for CTAs, links, and interactive elements
- **Foreground/Background Pairings**:
  - Background (Near White `oklch(0.99 0.002 264)`): Dark Navy text `oklch(0.15 0.01 264)` - Ratio 18.2:1 ✓
  - Card (White `oklch(1 0 0)`): Dark Navy text `oklch(0.15 0.01 264)` - Ratio 19.5:1 ✓
  - Primary (Navy `oklch(0.35 0.08 264)`): White text `oklch(0.99 0 0)` - Ratio 8.5:1 ✓
  - Secondary (Light Gray `oklch(0.96 0.005 264)`): Dark Navy text `oklch(0.15 0.01 264)` - Ratio 17.8:1 ✓
  - Accent (Navy `oklch(0.35 0.08 264)`): White text `oklch(0.99 0 0)` - Ratio 8.5:1 ✓
  - Muted (Soft Gray `oklch(0.97 0.005 264)`): Medium text `oklch(0.48 0.01 264)` - Ratio 8.2:1 ✓
  - Destructive (Red `oklch(0.55 0.22 25)`): White text `oklch(1 0 0)` - Ratio 5.1:1 ✓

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

Animations should feel refined and purposeful, enhancing the premium feel through smooth, natural motion. Every animation communicates quality through careful timing and elegant easing, with particular emphasis on product interactions, smooth page transitions, and delightful micro-interactions that reward user engagement without feeling excessive.

- **Purposeful Meaning**: Animations enhance the sophisticated feel - smooth card lifts on hover with subtle scale on product images, graceful fade-ins for sections, fluid basket icon updates, and elegant page transitions that maintain spatial context and feel premium
- **Hierarchy of Movement**:
  1. **Critical**: Basket updates with smooth scale animation, payment processing feedback, hero section scroll behaviors
  2. **Important**: Product card hover lifts with image scale, button feedback with subtle scale, smooth hero CTA interactions
  3. **Supportive**: Gradient background animations, smooth scrolling to sections, sheet/dialog open animations
  4. **Subtle**: Border color transitions on focus, smooth opacity changes, gentle backdrop blur effects

## Component Selection

- **Components**: 
  - **Navigation**: Clean top bar with logo, shadcn Dropdown Menu for user account, Badge for basket count, backdrop blur effect
  - **Hero Section**: Large heading with gradient background, badge pill for tagline, dual CTAs (primary + outline)
  - **Product Display**: shadcn Card with hover lift effects, gradient backgrounds, Badge for 18+ and stock indicators
  - **Basket/Cart**: shadcn Sheet with enhanced styling, larger product images, grouped controls
  - **Forms**: shadcn Input, Select for time slots, Calendar (react-day-picker) for date selection, Form with react-hook-form validation
  - **Checkout Flow**: shadcn Tabs for payment methods, Radio Group for selection, Dialog for confirmation
  - **Admin Dashboard**: shadcn Sidebar for navigation, Table with sorting/filtering, Charts (recharts) for analytics, Alert for low stock warnings
  - **Feedback**: sonner Toast for notifications, shadcn Alert for important notices, Progress for loading states
  - **Data Display**: shadcn Tabs for order status filtering, Accordion for order details, Separator for visual hierarchy

- **Customizations**: 
  - Hero section with gradient overlays and radial gradient effects
  - Product cards with square aspect ratio, hover scale effects, and gradient backgrounds
  - Featured products section showcasing top items
  - Enhanced cart items with larger thumbnails and bordered quantity controls
  - Subtle backdrop blur on header for depth
  - Rounded logo container for brand icon

- **States**: 
  - Buttons: default (solid primary), hover (subtle shadow + slight scale), active (pressed), disabled (opacity 50% + cursor not-allowed), loading (spinner)
  - Inputs: default (border-input), focus (ring-2 ring-primary), error (border-destructive + shake), filled (subtle background)
  - Product Cards: default, hover (lift + scale image + shadow-lg + border color change), out-of-stock (overlay with badge)
  - Order Status: pending (amber), collected (green), cancelled (red) with colored badges
  - Time Slots: available (clickable card), selected (border-primary bg-primary/10), unavailable (disabled)

- **Icon Selection**: 
  - Phosphor icons throughout with duotone weight for emphasis: ShoppingCart (duotone) for cart, Sparkle for badge, ArrowRight for CTAs
  - Clock for time slots, Calendar for dates, User for account, Plus/Minus (bold) for quantities
  - ChartBar for analytics, Package for orders, Warning (fill) for age restrictions
  - CheckCircle for completed, Trash for delete, MagnifyingGlass for search

- **Spacing**: 
  - Hero section: py-20 md:py-32 for dramatic vertical space
  - Section gaps: py-16 md:py-24 (64px → 96px) for generous breathing room
  - Container padding: px-4 md:px-6 lg:px-8 (16px → 24px → 32px)
  - Card padding: p-4 (16px)
  - Product grid: gap-4 md:gap-6 (16px → 24px)
  - Form field gaps: gap-4 (16px)
  - Button padding: px-8 py-3 for hero CTAs (larger hit areas)

- **Mobile**: 
  - Hero text scales from 4xl → 6xl → 7xl with responsive line height
  - Navigation remains horizontal with icon buttons on mobile
  - Product grid: 2 columns (mobile) → 3 (tablet) → 6 (desktop) for featured, 2 → 3 → 4 → 5 → 6 for all products
  - Basket: Full-width slide-out sheet on all devices
  - Forms: Single column with full-width inputs, can expand on desktop
  - Cart items: Horizontal layout maintained, images scale appropriately
