import { useState, useEffect } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { CartProvider } from '@/hooks/use-cart'
import { AuthProvider } from '@/hooks/use-auth'
import { useInitData } from '@/hooks/use-init-data'
import { useKV } from '@github/spark/hooks'
import { Header } from '@/components/Header'
import { CartSheet } from '@/components/CartSheet'
import { AuthDialog } from '@/components/AuthDialog'
import { ProductListingPage } from '@/components/ProductListingPage'
import { CheckoutPage } from '@/components/CheckoutPage'
import { MyOrdersPage } from '@/components/MyOrdersPage'
import { OrderStatusLookupPage } from '@/components/OrderStatusLookupPage'
import { AboutPage } from '@/components/AboutPage'
import { ContactPage } from '@/components/ContactPage'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { AdminOrders } from '@/components/admin/AdminOrders'
import { AdminProducts } from '@/components/admin/AdminProducts'
import { AdminStock } from '@/components/admin/AdminStock'
import { AdminTheme } from '@/components/admin/AdminTheme'
import { AdminReports } from '@/components/admin/AdminReports'
import { AdminPromotions } from '@/components/admin/AdminPromotions'
import { AdminBanners } from '@/components/admin/AdminBanners'
import { AdminTags } from '@/components/admin/AdminTags'
import { AdminFirestoreSync } from '@/components/admin/AdminFirestoreSync'
import { AdminLowStockMonitor } from '@/components/admin/AdminLowStockMonitor'
import { AdminSMSNotifications } from '@/components/admin/AdminSMSNotifications'
import { CustomerDashboard } from '@/components/CustomerDashboard'
import { Button } from '@/components/ui/button'
import { ShieldCheck } from '@phosphor-icons/react'
import { SeasonalTheme, ThemeColors } from '@/lib/types'
import { applyTheme } from '@/lib/themes'

type Page = 'shop' | 'checkout' | 'orders' | 'order-lookup' | 'about' | 'contact' | 'admin' | 'dashboard'
type AdminSection = 'dashboard' | 'orders' | 'products' | 'stock' | 'low-stock-monitor' | 'tags' | 'banners' | 'promotions' | 'sms-notifications' | 'reports' | 'theme' | 'firestore'

function App() {
  useInitData()
  const [activeTheme] = useKV<SeasonalTheme>('active-theme', 'default')
  const [themeCustomizations] = useKV<Partial<Record<SeasonalTheme, Partial<ThemeColors>>>>('theme-customizations', {})
  
  const [currentPage, setCurrentPage] = useState<Page>('shop')
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard')
  const [cartSheetOpen, setCartSheetOpen] = useState(false)
  const [authDialogOpen, setAuthDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (activeTheme) {
      const customization = themeCustomizations?.[activeTheme]
      applyTheme(activeTheme, customization)
    }
  }, [activeTheme, themeCustomizations])

  const handleCheckout = () => {
    setCurrentPage('checkout')
  }

  const handleCheckoutComplete = () => {
    setCurrentPage('shop')
  }

  const renderAdminContent = () => {
    switch (adminSection) {
      case 'dashboard':
        return <AdminDashboard />
      case 'orders':
        return <AdminOrders />
      case 'products':
        return <AdminProducts />
      case 'stock':
        return <AdminStock />
      case 'low-stock-monitor':
        return <AdminLowStockMonitor />
      case 'tags':
        return <AdminTags />
      case 'banners':
        return <AdminBanners />
      case 'promotions':
        return <AdminPromotions />
      case 'sms-notifications':
        return <AdminSMSNotifications />
      case 'reports':
        return <AdminReports />
      case 'theme':
        return <AdminTheme />
      case 'firestore':
        return <AdminFirestoreSync />
      default:
        return <AdminDashboard />
    }
  }

  if (currentPage === 'admin') {
    return (
      <AuthProvider>
        <CartProvider>
          <AdminLayout
            activeSection={adminSection}
            onSectionChange={(section) => setAdminSection(section as AdminSection)}
            onExitAdmin={() => setCurrentPage('shop')}
          >
            {renderAdminContent()}
          </AdminLayout>
          <Toaster />
        </CartProvider>
      </AuthProvider>
    )
  }

  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-background">
          <Header
            onCartClick={() => setCartSheetOpen(true)}
            onAuthClick={() => setAuthDialogOpen(true)}
            onOrdersClick={() => setCurrentPage('order-lookup')}
            onMyOrdersClick={() => setCurrentPage('orders')}
            onShopClick={() => setCurrentPage('shop')}
            onAboutClick={() => setCurrentPage('about')}
            onContactClick={() => setCurrentPage('contact')}
            onDashboardClick={() => setCurrentPage('dashboard')}
            onSearch={setSearchQuery}
            searchQuery={searchQuery}
          />

          <main>
            {currentPage === 'shop' && <ProductListingPage searchQuery={searchQuery} />}
            {currentPage === 'checkout' && (
              <CheckoutPage
                onComplete={handleCheckoutComplete}
                onBack={() => setCurrentPage('shop')}
              />
            )}
            {currentPage === 'orders' && (
              <MyOrdersPage onBackToShop={() => setCurrentPage('shop')} />
            )}
            {currentPage === 'order-lookup' && (
              <OrderStatusLookupPage onBackToShop={() => setCurrentPage('shop')} />
            )}
            {currentPage === 'about' && (
              <AboutPage onBackToShop={() => setCurrentPage('shop')} />
            )}
            {currentPage === 'contact' && (
              <ContactPage onBackToShop={() => setCurrentPage('shop')} />
            )}
            {currentPage === 'dashboard' && (
              <CustomerDashboard onBackToShop={() => setCurrentPage('shop')} />
            )}
          </main>

          <div className="fixed bottom-6 right-6 z-50">
            <Button
              size="lg"
              onClick={() => setCurrentPage('admin')}
              className="shadow-xl rounded-2xl"
            >
              <ShieldCheck size={20} className="mr-2" />
              Admin Access
            </Button>
          </div>

          <CartSheet
            open={cartSheetOpen}
            onClose={() => setCartSheetOpen(false)}
            onCheckout={handleCheckout}
          />

          <AuthDialog
            open={authDialogOpen}
            onClose={() => setAuthDialogOpen(false)}
          />
        </div>
        <Toaster />
      </CartProvider>
    </AuthProvider>
  )
}

export default App