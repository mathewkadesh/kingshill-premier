# Planning Guide

A comprehensive Click & Collect web application for Kingshill Premier Store, a UK corner shop, enabling customers to browse products, place orders online, schedule collection times, and pay digitally, while providing store staff with a robust admin dashboard to manage inventory, orders, and business analytics.

**🔥 Firebase Firestore Integration**: This application is fully integrated with Firebase Firestore for cloud-based data persistence with **real-time synchronization**. All products, orders, users, promotions, and settings are stored in Firestore with automatic real-time listeners that instantly sync changes across all connected clients - no manual refresh needed! See `FIRESTORE_SETUP.md` for setup instructions and `REALTIME_FIRESTORE_GUIDE.md` for comprehensive real-time implementation documentation.

**Experience Qualities**:
1. **Sophisticated** - The interface should feel premium and refined, with elegant typography, generous spacing, and smooth interactions that convey quality and attention to detail.
2. **Effortless** - The shopping experience should be intuitive and frictionless, with clear visual hierarchy and purposeful design that guides users naturally through their journey.
3. **Trustworthy** - Clean design, transparent pricing, clear information architecture, and professional presentation build confidence in the digital shopping experience.

**Complexity Level**: Complex Application (advanced functionality, accounts)
  - This is a full e-commerce platform with dual interfaces (customer storefront + admin dashboard), user authentication, payment processing, inventory management, order lifecycle, time-slot booking, and business analytics. It requires sophisticated state management, real-time calculations, and multi-role access control.

## Essential Features

### 1. Homepage & Navigation
- **Functionality**: Separate home page showcasing featured products, promotional banners, curated sections (Featured, Daily Deals, New Arrivals, Popular, Best Sellers), and promotional cards; dedicated Shop page for browsing with category filters; dedicated Promotions page showing only items on sale with promotional labels
- **Purpose**: Create distinct user experiences - homepage for discovery and marketing, shop page for focused browsing, promotions page for deal hunting
- **Trigger**: Customer visits site (lands on homepage), clicks navigation links for Shop or Promotions
- **Progression**: Homepage (hero banner → featured sections → promotional cards) → Shop page (category selection → filtered product grid) → Promotions page (active campaigns/coupons → promotional products with sale badges)
- **Success criteria**: Clear navigation between Home/Shop/Promotions in header, homepage shows curated content without overwhelming, shop page focuses on browsing/filtering, promotions page displays only items with active promotions, all promotional images display correctly

### 2. Product Browsing & Discovery
- **Functionality**: Display categorized product catalog with search, filtering by category, stock availability, and age restrictions
- **Purpose**: Enable customers to quickly find items they need from a familiar corner shop inventory
- **Trigger**: Customer clicks "Shop" in navigation or "Shop Now" buttons
- **Progression**: Shop page → Select category → View filtered products → Product details → Add to basket
- **Success criteria**: Products load in <1s, categories are intuitive, age-restricted items show 18+ badge, stock levels are accurate

### 3. Real-time Shopping Basket
- **Functionality**: Dynamic cart with instant quantity updates, automatic VAT calculation (20%), subtotal and total recalculation without page refresh
- **Purpose**: Give customers immediate feedback on their order cost and contents as they shop
- **Trigger**: Customer clicks "Add to basket" or modifies quantities
- **Progression**: Add item → Basket updates (animation) → Adjust quantity (+/-) → Totals recalculate instantly → View full basket
- **Success criteria**: All calculations update within 100ms, VAT is accurate to 2 decimal places, basket persists across sessions

### 4. Collection Time Scheduling & Checkout Flow
- **Functionality**: Multi-step checkout process with clear progression indicators; date picker with available time slots (30-minute intervals from 4:00 PM - 10:00 PM); supports same-day and future scheduling up to 14 days; prevents double-booking with slot capacity (max 10 orders per slot); real-time slot availability with visual indicators for full/past slots; comprehensive order review step showing all details before payment; mandatory terms agreement with detailed collection policies; contact number collection with UK format validation; clear validation messages near relevant fields
- **Purpose**: Allow customers to choose convenient collection times while managing store capacity; ensure customers understand collection requirements and fees before payment; reduce confusion about "when do I pick it up?" through prominent display of collection date/time; minimize checkout friction by asking only essential information; provide trustworthy payment experience with friendly error handling
- **Trigger**: Customer clicks "Proceed to Collection & Payment" in basket
- **Progression**: View basket → Step 1: Select collection date (up to 14 days ahead) → Choose available time slot (with slot capacity indicator) → See disabled/past slots clearly marked → Step 2: Review complete order summary (items, quantities, collection time, total price) → Review and agree to collection terms (late fees, ID requirements) → Step 3: Enter contact info (guest) or use saved details (logged in) → Choose payment method (Apple Pay/Card) → Enter card details with inline validation → See friendly error messages near fields if validation fails → Complete payment → Receive confirmation with order number, collection details, ID requirements if applicable
- **Success criteria**: Only available slots shown with clear visual states (available/low/full/past), date selection is intuitive, past times are automatically disabled for today, full slots show "Full" label, low-capacity slots show remaining count, comprehensive review step displays all order details with edit option, collection time prominently displayed before payment, terms must be agreed before proceeding, guest checkout collects name/phone/email with UK phone validation, card fields validate in real-time with specific error messages (e.g., "Please enter a valid 16-digit card number"), validation errors appear near relevant fields not just as toasts, payment button disabled until terms agreed in review step, order summary sticky on desktop for reference, "Back" button on each step to edit previous choices, confirmation shows order number and collection details clearly, customer phone number collected and validated for all orders, no console errors during payment flow, HTTPS branding maintained throughout

### 5. Customer Authentication & Accounts
- **Functionality**: Sign up/login system with JWT tokens, persistent sessions, password security, guest checkout option with mandatory contact number
- **Purpose**: Enable saved payment methods, order history, receipt downloads, and personalized reordering; ensure contactability for all customers
- **Trigger**: Customer clicks "Sign in / Register" or attempts to save payment method
- **Progression**: Click sign in → Enter email/password (or register) → Authenticate → Access account features (saved cards, order history, quick reorder) | Guest: Provide name & phone → Proceed with order
- **Success criteria**: Login persists across sessions, guest checkout works seamlessly with phone validation, passwords are hashed, JWT expires appropriately, UK phone numbers validated

### 5. Mock Payment Processing & Order Confirmation
- **Functionality**: Three-step checkout flow with visual progress indicators; Apple Pay simulation with one-click payment; saved card/wallet management; new card addition with real-time validation (tokenized mock); comprehensive order review before payment; mandatory terms agreement with checkbox validation; friendly inline error messages near fields; payment confirmation with complete order details; smooth transitions between steps with "Back" option; payment error handling with clear retry options; comprehensive confirmation screen with order number, collection date/time/location (with Google Maps link), "What to Bring" checklist, and contact information
- **Purpose**: Demonstrate complete checkout flow with modern payment options; ensure customers review order details before payment; make validation clear and helpful; ensure customers agree to collection terms; provide trustworthy payment experience with no console errors; handle payment failures gracefully without leaving users stuck; provide all necessary information for successful collection
- **Trigger**: Customer confirms collection time and proceeds through review step to payment
- **Progression**: Step 1: Collection Time → Step 2: Review Order (view all items, quantities, collection time, total) → Agree to terms (mandatory checkbox) → Step 3: Payment → Enter guest contact info (name, phone, email) with inline validation → Choose payment method (Apple Pay/Saved/New) → Enter card details if new (number, name, expiry, CVV) with real-time validation → See specific error messages near fields (e.g., "Please enter a valid 16-digit card number" below card number field) → Process payment (demo mode indicator shown, 5% simulated failure rate) → If payment fails: See clear error message with retry option → If successful: Show confirmation with order number, collection date/time, location with Google Maps link, "What to Bring" checklist (order number, confirmation, ID if required, phone), phone number, late collection policy, ID requirements if applicable → Status set to "Pending Collection" → SMS confirmation sent
- **Success criteria**: Payment flow feels realistic and secure, three-step progress clearly shown with badges, terms must be agreed in review step before proceeding to payment, payment button disabled until terms checkbox checked, validation errors appear inline near relevant fields with warning icons, guest checkout validates UK phone format (07XXX or +44) with helpful error message, card number formats automatically (groups of 4), expiry auto-formats to MM/YY, CVV limited to 3 digits, specific validation messages (not generic "fill all fields"), demo mode clearly indicated but doesn't feel insecure, payment failures show friendly error messages with retry option, payment button shows processing state with spinner, no console errors throughout flow, confirmation shows complete details including order number and collection time prominently, Google Maps link opens correct location in new tab, "What to Bring" section clearly lists required items including ID for age-restricted orders, contact information prominently displayed for help, order status is "Pending Collection", HTTPS/secure branding maintained, smooth transitions between steps, "Back" button available on each step to review/edit

### 7. Age-Restricted Product Handling & Collection Terms
- **Functionality**: Automatic flagging of orders containing alcohol, cigarettes, vapes, or lottery with "ID REQUIRED AT COLLECTION" notices; comprehensive collection terms including late fees and ID requirements
- **Purpose**: Ensure legal compliance, prepare both customer and staff for ID verification at collection, and establish clear expectations for collection timing and penalties
- **Trigger**: Customer adds age-restricted item to basket or views terms during checkout
- **Progression**: Add restricted item → 18+ badge appears → Checkout shows ID warning → Review terms (late collection fees, ID requirements) → Agree to terms → Order flagged → Admin sees ID requirement → Staff verifies at collection
- **Success criteria**: All age-restricted items are flagged, warnings appear in checkout and confirmation, terms clearly state: £1.00 fee for 2+ hours late, £2.50 restocking fee if not collected by closing, mandatory ID check for 18+ items, 1-hour courtesy call policy; admin view highlights ID checks prominently

### 8. Admin Dashboard
- **Functionality**: Left-sidebar navigation with sections for Orders, Products, Stock Management, Reports/Analytics, with CRUD operations
- **Purpose**: Give store staff complete control over inventory, order fulfillment, and business insights
- **Trigger**: Admin logs in and accesses dashboard
- **Progression**: Login → Dashboard home (today's metrics) → Navigate sections → View/edit records → Save changes → See updates reflected
- **Success criteria**: All CRUD operations work, charts display accurate data, orders can be marked as collected/completed, stock updates reflect immediately

### 9. Order Management & Status Tracking
- **Functionality**: Order lifecycle (Pending Collection → Collected → Completed/Cancelled), status updates, customer notifications, order history, public order lookup by order number
- **Purpose**: Provide visibility into order status for both customers and staff, ensure smooth collection process, allow guest customers to track orders without login
- **Trigger**: Order is created after payment, admin updates status, or customer enters order number in lookup page
- **Progression**: Order placed → Receive order number via text → Enter order number in "Order Status" page → View real-time status and collection details | Logged-in users: View in "My Orders"
- **Success criteria**: Order lookup works for any valid order number, status changes are instant, customers can view order details and receipt without login, admin can filter by status and date

### 10. Public Order Status Lookup
- **Functionality**: Dedicated page where any customer can enter their order number (received via text message) to view order status, collection details, and requirements without needing to log in
- **Purpose**: Enable guest customers and all shoppers to easily track their orders using only their order number, improving transparency and customer service
- **Trigger**: Customer clicks "Order Status" in main navigation or header
- **Progression**: Navigate to Order Status → Enter order number → Search → View complete order details including status, collection time/date, location, items, and total
- **Success criteria**: Order found instantly by number, displays all relevant information, shows collection countdown timer, ID requirements visible, works without authentication

### 11. About Us & Contact Pages
- **Functionality**: Rich informational pages with store history, owner information, staff profiles, certifications, contact details including store phone (+44 1453 123 456) and manager phone (+44 7700 900 123), opening hours, location with map integration, and social media links
- **Purpose**: Build trust and community connection by sharing the store's story (opened 2020 by Rajesh & Priya Patel), showcasing certifications (Food Safety Level 5, Alcohol License, Environmental Certificate, Excellence in Retail Award), introducing the team, and providing multiple contact channels
- **Trigger**: Customer clicks "About Us" or "Contact" in header promotional bar
- **Progression**: Click link → View beautifully designed page with sections → Read store history → See team members (6 staff including owners) → View certifications with badges → Access contact information → Return to shop
- **Success criteria**: Pages load quickly, content is engaging and well-organized, contact information is prominent and clickable (tel: and mailto: links), Google Maps integration works, reflects authentic store personality

### 12. Analytics & Reporting
- **Functionality**: Revenue charts, top-selling products, order volume trends, peak collection times, category performance, sales forecasting, date-range filtering, CSV export
- **Purpose**: Help store owner make data-driven decisions on inventory, staffing, and promotions with predictive insights
- **Trigger**: Admin navigates to Analytics & Reports section
- **Progression**: View reports → Filter by date range (Today/Week/Month/Year/Custom) → See charts (revenue trends, order status distribution, top products by revenue, category performance) → View 7-day forecast → Export data to CSV
- **Success criteria**: Charts are visually clear, data is accurate, date filtering works, insights are actionable, forecast helps predict future sales, CSV export functions properly

### 13. Stock Management with Real-Time Inventory Warnings
- **Functionality**: Real-time stock level tracking with intelligent low-stock alerts, automatic critical stock warnings, live inventory monitoring dashboard, bulk editing, product CRUD (add/edit/delete/deactivate), product tagging system, section assignment, and dismissible alert system
- **Purpose**: Prevent overselling, proactively manage inventory replenishment, provide instant visibility into critical stock situations, maintain accurate inventory, manage product catalog efficiently, organize products with tags for better discovery, and feature products in special sections
- **Trigger**: Admin accesses Stock Management, Products, or Tags section; product stock levels change through sales or manual updates
- **Progression**: View products → Edit stock level → Save → System prevents orders if out of stock → Real-time low stock warning appears with toast notification → Critical stock alert triggers for out-of-stock items → Admin views live monitoring dashboard → Dismisses resolved alerts → Monitor stock changes in real-time alert feed | Manage Tags → Create custom tags with colors and icons → Assign tags to products → Organize products into sections (Popular, Best Sellers, Daily Deals, New Arrivals, Featured)
- **Success criteria**: Stock decrements on order placement, "Out of stock" shown to customers, real-time toast notifications appear when items fall below threshold (10 units) or reach zero, alerts display with animated badges showing severity (critical/low/restocked), admin dashboard shows live stock alert feed with timestamps, notification badge appears on Stock Management sidebar menu, alerts can be dismissed individually, sound notifications optional, system tracks stock changes and shows previous/current values, both monitoring dashboard and management views available via tabs, all changes sync instantly across admin sessions

### 14. Seasonal Theme System with Visual Customization
- **Functionality**: Six seasonal themes (Default, Christmas, Halloween, Valentine's Day, Easter, Summer) with dynamic color schemes, animated background emojis, thematic imagery, and custom color editor for each theme; theme changes apply globally to both customer storefront and admin dashboard
- **Purpose**: Create engaging, festive shopping experiences that resonate with customers during different seasons and holidays, while allowing store owners to customize colors to match their brand; maintain consistent theming across customer and admin interfaces
- **Trigger**: Admin navigates to Theme Settings section or customers visit the storefront
- **Progression**: Admin: View theme gallery → Preview theme with live emojis and colors → Customize theme colors (primary, secondary, accent, background, foreground) → Apply theme → See changes reflected on storefront | Customer: Visit site → Experience active theme with background emojis, custom colors, and seasonal visuals
- **Success criteria**: Theme changes instantly update colors and visuals across entire site (customer pages and admin), background emojis animate smoothly without performance impact, custom colors override defaults while maintaining accessibility, theme persists across sessions, customers see same theme as set by admin

### 15. Promotions & Discounts Management with Image Support
- **Functionality**: Comprehensive promotional system with two components: (1) Coupon Codes - create, edit, and manage discount codes with percentage or fixed-amount discounts, usage limits (unlimited, once per customer, or total cap), minimum purchase requirements, validity periods, applicability to specific categories or products, and **multiple promotional images** for visual marketing; (2) Sales Campaigns - set up automatic sales with Buy X Get Y offers, percentage or fixed discounts, priority levels, custom promotional banners with color customization, scheduled start/end dates, and **multiple promotional images** to showcase offers
- **Purpose**: Enable store owners to boost revenue through strategic promotions with visual appeal, reward loyal customers with discount codes, run seasonal sales campaigns with engaging imagery, create urgency through limited-time offers, and showcase promotions on dedicated Promotions page; provides complete control over promotional activities with real-time analytics and visual marketing materials
- **Trigger**: Admin navigates to Promotions & Discounts section to create promotions with images; customers navigate to Promotions page to browse deals, view promotional images, or enter coupon codes at checkout
- **Progression**: Admin: Navigate to Promotions section → Choose Coupons or Campaigns tab → Create new promotion → Set discount type, value, and conditions → **Add multiple promotional images via URL** → Define validity period and usage limits → Customize banner (campaigns) or generate code (coupons) → Activate promotion → Monitor performance in Analytics tab | Customer: Click "Promotions" in navigation → View active campaigns/coupons with promotional images → Browse products on promotion with sale badges → Add eligible products to basket → Enter coupon code at checkout → See discount applied → Complete purchase
- **Success criteria**: Coupons and campaigns support multiple image URLs, images display in admin interface and on Promotions page, Promotions page shows only products with active promotions, sale badges appear on promotional products, promotional images appear in campaign/coupon cards, expired promotions automatically deactivate, multiple promotions can run simultaneously with priority rules, analytics show top-performing coupons and total discount value, admin can toggle active/inactive status, promotional system respects category and product restrictions

### 16. Product Tags & Section Management
- **Functionality**: Create and manage custom product tags with personalized colors, icons (emojis), and names; assign multiple tags to products for visual categorization; organize products into special sections (Popular Products, Best Sellers, Daily Best Deals, New Arrivals, Featured) to control homepage display; tags appear as colored badges on product cards
- **Purpose**: Provide flexible product organization beyond categories, enable visual highlighting of product attributes (New, Sale, Organic, etc.), improve product discoverability through curated sections, allow store owners to feature specific products strategically on the homepage
- **Trigger**: Admin creates tags in Tags section, assigns tags/sections in Products section, customers view tagged products on storefront
- **Progression**: Admin: Navigate to Tags → Create tag (name, color preset or custom, emoji icon) → Save → Navigate to Products → Edit product → Select applicable tags → Choose sections (Popular, Best Sellers, etc.) → Save | Customer: Browse products → See colored tag badges on product cards → View curated sections on homepage
- **Success criteria**: Tags can be created with custom OKLCH colors and emoji icons, tags display consistently on all product cards, multiple tags can be assigned per product, primary tag shows on card, section assignments control which products appear in homepage sections (Popular, Best Sellers, Daily Deals, New Arrivals, Featured), tags are reusable across products, deleting a tag removes it from all products, color contrast meets accessibility standards

### 17. SMS Notifications System
- **Functionality**: Automatic SMS text message notifications sent to customers at key order milestones; notifications include order placed confirmation with collection details, order collected thank you message, and order cancelled refund notice; mobile numbers collected during registration and guest checkout with UK format validation; admin dashboard tracks all sent SMS with delivery status and message content
- **Purpose**: Improve customer communication and satisfaction by providing immediate order confirmations and updates via text message; ensure customers have order details readily accessible on their mobile devices; reduce missed collections through text reminders with order numbers
- **Trigger**: Order is placed (automatic SMS sent), admin marks order as collected (SMS sent), admin cancels order (SMS sent); admin views SMS history in admin panel
- **Progression**: Customer: Complete checkout with phone number → Receive instant SMS with order number, collection time, and ID requirements → Order status changes → Receive SMS notification | Admin: View SMS Notifications section → See statistics (total sent, successful, failed) → Filter by status → View individual message details and recipient phone numbers → Track delivery status
- **Success criteria**: SMS sent within 1 second of order placement, phone numbers validated as UK format (07XXX or +44), messages include all critical information (order number, collection date/time, total, ID requirements), delivery status tracked accurately, admin can view complete SMS history with timestamps, failed SMS are logged with error details, order placed SMS includes "Thank you for your order" with full collection details, collected SMS includes feedback request, cancelled SMS includes refund timeline

### 18. Footer & Policies
- **Functionality**: Comprehensive footer with store branding, contact information (store phone, manager phone, email), location details, collection hours, and policy links (Terms & Conditions, Privacy Policy, Refund & Cancellation, Allergy Information); policy dialogs with scrollable, well-formatted policy content covering all legal and operational aspects
- **Purpose**: Build trust and provide easy access to important information; ensure legal compliance with clear terms, privacy policy, and allergy disclosures; help customers easily contact the store for pickup assistance or questions; establish professional credibility
- **Trigger**: Customer scrolls to bottom of any page and sees footer, or clicks policy links in footer
- **Progression**: View any page → Scroll to footer → See contact information (clickable phone/email links) → See location and hours → Click policy link → View detailed policy in modal dialog → Close and return
- **Success criteria**: Footer displays on all customer-facing pages (not admin), contact information is clickable (tel: and mailto: links work), location matches collection address, collection hours clearly stated (4:00 PM - 10:00 PM daily), all four policy links work and open dialogs, policy dialogs are scrollable with clear formatting, policies cover all necessary legal and operational topics (late fees, ID requirements, age restrictions, GDPR rights, allergen disclosures, refund process, cancellation terms), footer maintains theme colors and styling, "Need help picking up your order?" message with phone number is prominent in footer

### 19. Confirmation Email (Visual Preview)
- **Functionality**: Beautifully formatted HTML confirmation email template with order details, collection information with Google Maps link, "What to Bring" checklist, order summary with itemized list and total, late collection policy, ID requirements alert if applicable, and comprehensive contact information; admin email preview section to view how emails appear to customers
- **Purpose**: Demonstrate what confirmation emails would look like in production; ensure all critical order information is communicated clearly; provide mobile-optimized email design; give customers easy access to collection location via Google Maps; remind customers what to bring
- **Trigger**: Admin navigates to Email Preview section and selects an order to preview
- **Progression**: Admin: Navigate to Email Preview → Select order from dropdown → View rendered email template with all order details | Customer (production): Place order → Receive email within 1 minute → Open on mobile/desktop → Read order details → Click Google Maps link → Arrive at collection location
- **Success criteria**: Email template displays in admin preview section, order selection dropdown works, email includes all elements (order number, collection date/time/location, Google Maps link, "What to Bring" checklist with ID requirement if applicable, itemized order summary, late collection policy, contact information), email design is mobile-responsive, formatting is clean and professional, clickable phone/email links work, visual hierarchy makes scanning easy, color scheme matches store branding, ID warnings prominently displayed for age-restricted orders

## Edge Case Handling

- **Out of Stock During Checkout** - If an item sells out while customer is checking out, show clear notification and remove item from basket with option to continue or browse alternatives
- **Expired Time Slots** - If a customer leaves checkout page open and their selected time slot becomes unavailable, prompt them to select a new slot before payment
- **Abandoned Baskets** - Preserve basket contents for 24 hours for logged-in users, 2 hours for guests, with option to clear manually
- **Age Restriction Attempts** - All age-restricted purchases are allowed online but flagged; no age verification happens until in-person collection with valid photo ID
- **Duplicate Orders** - Prevent duplicate order submission with debounced payment button and order ID tracking
- **Network Failures** - Show clear error messages for failed API calls, preserve form data, provide retry mechanism
- **Invalid Phone Numbers** - Validate UK phone numbers (format: 07XXX XXXXXX or +447XXX XXXXXX), provide clear error messages for invalid formats
- **Late Collection** - System tracks collection windows: 1-hour grace period with courtesy call, 2+ hours incurs £1.00 storage fee, uncollected by closing (10 PM) results in £2.50 restocking fee
- **No-Show Customers** - Staff can call customer phone number if not arrived within 1 hour of slot; orders not collected by closing are auto-cancelled with fee
- **ID Check Failures** - Staff can reject collection if customer cannot provide valid ID for age-restricted items (driving licence, passport, PASS card); order refunded minus restocking fee
- **Concurrent Admin Edits** - Last-write-wins for now, with future consideration for optimistic locking
- **Mobile Keyboard Overlap** - Ensure input fields scroll into view and forms are accessible on small screens
- **Payment Failures** - Clear error messaging with option to try different payment method, order is not created until payment succeeds
- **Terms Not Agreed** - Payment button disabled until customer checks terms agreement box; clear error if attempting to proceed without agreement

## Design Direction

The design evokes a fresh, clean, and modern grocery store experience inspired by FreshMart - bright and inviting with generous white space, fresh green color scheme, and a layout that emphasizes product discovery through circular category icons and promotional banners. The interface feels approachable and health-focused while maintaining professionalism, using a vibrant green primary color that communicates freshness, nature, and sustainability. The design prioritizes visual clarity through clean typography, organized sections, and purposeful use of product imagery.

## Color Selection

**Fresh Green & Clean Whites** - Using a vibrant, natural green as the primary color (representing freshness, health, and organic quality) with bright white backgrounds and soft gray accents, creating a clean, grocery-store visual identity that feels fresh and trustworthy.

- **Primary Color**: Fresh Green `oklch(0.50 0.15 145)` - Communicates freshness, health, and sustainability; used for primary actions, accents, and brand elements
- **Secondary Colors**: Pure White `oklch(1 0 0)` for cards, Near White `oklch(0.99 0.01 145)` for backgrounds with subtle green tint, Light Gray `oklch(0.97 0.005 145)` for muted elements
- **Accent Color**: Same Fresh Green `oklch(0.50 0.15 145)` - Used consistently for CTAs, category highlights, and interactive elements
- **Foreground/Background Pairings**:
  - Background (Near White `oklch(0.99 0.01 145)`): Dark text `oklch(0.20 0.02 145)` - Ratio 16.5:1 ✓
  - Card (White `oklch(1 0 0)`): Dark text `oklch(0.20 0.02 145)` - Ratio 17.8:1 ✓
  - Primary (Green `oklch(0.50 0.15 145)`): White text `oklch(1 0 0)` - Ratio 7.2:1 ✓
  - Secondary (Light Gray `oklch(0.97 0.005 145)`): Dark text `oklch(0.20 0.02 145)` - Ratio 16.8:1 ✓
  - Accent (Green `oklch(0.50 0.15 145)`): White text `oklch(1 0 0)` - Ratio 7.2:1 ✓
  - Muted (Soft Gray `oklch(0.96 0.01 145)`): Medium text `oklch(0.50 0.02 145)` - Ratio 7.5:1 ✓
  - Sale (Red `oklch(0.55 0.22 25)`): White text `oklch(1 0 0)` - Ratio 5.1:1 ✓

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
  - **Navigation**: Two-tier header with green top bar for site info, main navigation with Home/Shop/Promotions links, integrated search bar, shadcn Dropdown Menu for user account, Badge for basket count
  - **Homepage**: Hero banner carousel or gradient card, curated product sections (Featured, Daily Deals, New Arrivals, Popular, Best Sellers), promotional gradient cards with CTAs
  - **Shop Page**: Category navigation with circular icons, product grid with filtering, search integration
  - **Promotions Page**: Active campaign/coupon cards with promotional images, promotional products grid with sale badges, visual discount displays
  - **Category Navigation**: Circular category icons with emojis in a horizontal grid, hover effects with ring highlights
  - **Promotional Banners**: Colorful gradient cards (orange/emerald) with large emoji decorations, contrasting CTA buttons
  - **Product Display**: shadcn Card with rounded corners (2xl), thick borders, gradient backgrounds, hover scale and shadow effects, sale badges for promotional items
  - **Featured Section**: Grid layout with section titles and descriptions
  - **Basket/Cart**: shadcn Sheet with enhanced styling, larger product images, grouped controls
  - **Forms**: shadcn Input with larger sizing, Select for time slots, Calendar (react-day-picker) for date selection
  - **Checkout Flow**: shadcn Tabs for payment methods, Radio Group for selection, Dialog for confirmation
  - **Admin Dashboard**: shadcn Sidebar for navigation, Table with sorting/filtering, Charts (recharts) for analytics, image URL inputs for promotions
  - **Feedback**: sonner Toast for notifications, shadcn Alert for important notices, Badge for sale tags and promotional labels
  - **Footer Section**: Full-width green footer with centered messaging and CTA

- **Customizations**: 
  - Hero section with organic gradient overlays using green/accent tints
  - Circular category selectors (80px) with emoji icons and ring highlights on active state
  - Product cards with thick 2px borders, rounded-2xl corners, and dramatic hover scale
  - Promotional banner cards with gradient backgrounds (orange-50 to orange-100, emerald-50 to emerald-100)
  - Two-tier header with promotional strip and main navigation with integrated search
  - Large product images with smooth scale transitions
  - Rounded brand logo with shadow

- **States**: 
  - Buttons: default (solid green), hover (shadow + scale), active (pressed), disabled (opacity 50%), loading (spinner)
  - Inputs: default (border-2), focus (ring-2 ring-primary), error (border-destructive), filled (subtle background)
  - Product Cards: default (border-2), hover (border-primary/40 + shadow-xl + scale-110 on image), out-of-stock (overlay)
  - Category Circles: default (bg-secondary), hover (bg-primary/5 + shadow), active (bg-primary/10 + ring-2 + text-primary)
  - Order Status: pending (amber), collected (green), cancelled (red) with colored badges
  - Sale Badges: red background with white text in top-right corner

- **Icon Selection**: 
  - Phosphor icons with bold weight: ShoppingCart, User, Storefront for brand, Package for products
  - ArrowRight for CTAs, Plus (bold) for add to cart, MagnifyingGlass for search
  - Warning (fill) for age restrictions, emojis for categories (🥫🥖🥤🧹🍷🚬💨)
  - Large decorative emojis in promotional sections (🥕🥗)

- **Spacing**: 
  - Hero section: py-12 md:py-16 for balanced vertical space
  - Section gaps: py-12 md:py-16 (48px → 64px) for organized breathing room
  - Container padding: px-4 md:px-6 lg:px-8 (16px → 24px → 32px)
  - Card padding: p-4 (16px) for products, p-8 md:p-10 for promotional cards
  - Product grid: gap-4 md:gap-5 (16px → 20px)
  - Category grid: gap-4 md:gap-6 (16px → 24px)
  - Header height: h-20 for main navigation, h-10 for top promotional bar

- **Mobile**: 
  - Hero adjusts to single column on mobile with centered text
  - Search bar moves below main navigation on mobile as separate strip
  - Category circles maintain grid: 4 columns (mobile) → 8 (desktop)
  - Product grid: 2 columns (mobile) → 3 (tablet) → 4 → 5 (desktop)
  - Promotional banners stack vertically on mobile
  - Navigation icons remain accessible, account button hidden on smallest screens
  - Forms: Single column with full-width inputs

## Seasonal Themes

The application features a comprehensive seasonal theme system that transforms the entire customer-facing storefront and admin interface with holiday-appropriate colors, emojis, and visual elements. Admins can activate themes from the Theme Management section.

### Available Themes

1. **Default** - Clean and professional design with green accents (🛒)
   - Primary: Green, Background: Light neutral
   - Elements: Shopping cart, vegetables, bread, juice emojis

2. **Christmas** - Festive red and green with winter decorations (🎄)
   - Primary: Rich red, Secondary: Forest green, Background: Soft cream
   - Elements: Christmas trees, Santa, gifts, snowmen, snowflakes, bells, stars, reindeer
   - Image: Holiday decorations

3. **Halloween** - Spooky orange and purple with dark aesthetic (🎃)
   - Primary: Bright orange, Secondary: Deep purple, Background: Dark purple-black
   - Elements: Pumpkins, ghosts, bats, spiders, webs, skulls, moon, witch
   - Image: Halloween decorations

4. **Valentine's Day** - Romantic pink and red love theme (💝)
   - Primary: Deep red, Secondary: Soft pink, Background: Light pink-white
   - Elements: Hearts (multiple styles), roses, flowers, bows, kiss marks
   - Image: Valentine's decorations

5. **Easter** - Pastel spring colors with nature elements (🐰)
   - Primary: Soft green, Secondary: Light yellow, Accent: Lavender
   - Elements: Bunnies, eggs, chicks, tulips, flowers, butterflies, bees
   - Image: Spring flowers

6. **Summer** - Bright and sunny beach vibes (☀️)
   - Primary: Golden yellow, Secondary: Ocean blue, Accent: Warm orange
   - Elements: Sun, waves, beach, watermelon, ice cream, palm trees, sunglasses, surfing
   - Image: Beach scene

7. **Spring** - Fresh blooms and new beginnings (🌸)
   - Primary: Medium green, Secondary: Pale yellow-green, Accent: Pink
   - Elements: Cherry blossoms, flowers (various), butterflies, bees, shamrocks, leaves, bouquets
   - Image: Spring garden

8. **Black Friday** - Bold deals and dramatic savings (🏷️)
   - Primary: Deep black, Secondary: Hot red, Accent: Gold yellow
   - Background: Dark black, Foreground: White
   - Elements: Price tags, money, fire, lightning, credit cards, shopping bags, megaphone
   - Image: Sales/shopping

### Theme Features

- **Dynamic Color System**: Each theme overrides the CSS custom properties for primary, secondary, accent, background, and foreground colors
- **Background Animations**: Floating emoji decorations appear subtly in the background with smooth animations
- **Customization**: Admins can override any theme's default colors with custom OKLCH values
- **Live Preview**: Preview themes before applying them store-wide
- **Persistent**: Theme selections and customizations are saved using the KV store
- **Real-time Updates**: Theme changes immediately apply to both admin and customer views
