import { useState, useEffect } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { CartProvider } from '@/hooks/use-cart'
import { AuthProvider } from '@/hooks/use-auth'
import { useInitData } from '@/hooks/use-init-data'
import { useKV } from '@github/spark/hooks'
import { Header } from '@/components/Header'
import { CartSheet } from '@/components/CartSheet'
import { AuthDialog } from '@/components/AuthDialog'
import { HomePage } from '@/components/HomePage'
import { ShopPage } from '@/components/ShopPage'
import { PromotionsPage } from '@/components/PromotionsPage'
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
import { AdminNotificationTemplates } from '@/components/admin/AdminNotificationTemplates'
import { AdminCustomerPreferences } from '@/components/admin/AdminCustomerPreferences'
import { AdminEmailPreview } from '@/components/admin/AdminEmailPreview'
import { AdminMarketingCampaigns } from '@/components/admin/AdminMarketingCampaigns'
import { AdminCampaignStats } from '@/components/admin/AdminCampaignStats'
import { CampaignMonitor } from '@/components/admin/CampaignMonitor'
import { CustomerDashboard } from '@/components/CustomerDashboard'
import { NotificationPreferences } from '@/components/NotificationPreferences'
import { MobileCartButton } from '@/components/MobileCartButton'
import { Footer } from '@/components/Footer'
import { PolicyDialog } from '@/components/PolicyDialog'
import { Button } from '@/components/ui/button'
import { ShieldCheck } from '@phosphor-icons/react'
import { SeasonalTheme, ThemeColors } from '@/lib/types'
import { applyTheme } from '@/lib/themes'

type Page = 'home' | 'shop' | 'promotions' | 'checkout' | 'orders' | 'order-lookup' | 'about' | 'contact' | 'admin' | 'dashboard' | 'notifications'
type AdminSection = 'dashboard' | 'orders' | 'products' | 'stock' | 'low-stock-monitor' | 'tags' | 'banners' | 'promotions' | 'marketing-campaigns' | 'campaign-monitor' | 'campaign-stats' | 'sms-notifications' | 'notification-templates' | 'customer-preferences' | 'email-preview' | 'reports' | 'theme' | 'firestore'
type PolicyType = 'terms' | 'privacy' | 'refund' | 'allergy'

function App() {
  useInitData()
  const [activeTheme] = useKV<SeasonalTheme>('active-theme', 'default')
  const [themeCustomizations] = useKV<Partial<Record<SeasonalTheme, Partial<ThemeColors>>>>('theme-customizations', {})
  
  const [currentPage, setCurrentPage] = useState<Page>('home')
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard')
  const [cartSheetOpen, setCartSheetOpen] = useState(false)
  const [authDialogOpen, setAuthDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [policyDialogOpen, setPolicyDialogOpen] = useState(false)
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyType | null>(null)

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
    setCurrentPage('home')
  }

  const handlePolicyClick = (policy: PolicyType) => {
    setSelectedPolicy(policy)
    setPolicyDialogOpen(true)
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
      case 'marketing-campaigns':
        return <AdminMarketingCampaigns />
      case 'campaign-monitor':
        return <CampaignMonitor autoRefresh={true} />
      case 'campaign-stats':
        return <AdminCampaignStats />
      case 'sms-notifications':
        return <AdminSMSNotifications />
      case 'notification-templates':
        return <AdminNotificationTemplates />
      case 'customer-preferences':
        return <AdminCustomerPreferences />
      case 'email-preview':
        return <AdminEmailPreview />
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
            onExitAdmin={() => setCurrentPage('home')}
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
            onHomeClick={() => setCurrentPage('home')}
            onShopClick={() => setCurrentPage('shop')}
            onPromotionsClick={() => setCurrentPage('promotions')}
            onAboutClick={() => setCurrentPage('about')}
            onContactClick={() => setCurrentPage('contact')}
            onDashboardClick={() => setCurrentPage('dashboard')}
            onSearch={setSearchQuery}
            searchQuery={searchQuery}
          />

          <main>
            {currentPage === 'home' && <HomePage onShopNowClick={() => setCurrentPage('shop')} />}
            {currentPage === 'shop' && <ShopPage searchQuery={searchQuery} />}
            {currentPage === 'promotions' && <PromotionsPage onBackToShop={() => setCurrentPage('shop')} />}
            {currentPage === 'checkout' && (
              <CheckoutPage
                onComplete={handleCheckoutComplete}
                onBack={() => setCurrentPage('home')}
              />
            )}
            {currentPage === 'orders' && (
              <MyOrdersPage onBackToShop={() => setCurrentPage('home')} />
            )}
            {currentPage === 'order-lookup' && (
              <OrderStatusLookupPage onBackToShop={() => setCurrentPage('home')} />
            )}
            {currentPage === 'about' && (
              <AboutPage onBackToShop={() => setCurrentPage('home')} />
            )}
            {currentPage === 'contact' && (
              <ContactPage onBackToShop={() => setCurrentPage('home')} />
            )}
            {currentPage === 'dashboard' && (
              <CustomerDashboard 
                onBackToShop={() => setCurrentPage('home')}
                onNotificationPreferences={() => setCurrentPage('notifications')}
              />
            )}
            {currentPage === 'notifications' && (
              <NotificationPreferences onBack={() => setCurrentPage('dashboard')} />
            )}
          </main>

          <Footer onPolicyClick={handlePolicyClick} />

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

          <MobileCartButton onCartClick={() => setCartSheetOpen(true)} />

          <CartSheet
            open={cartSheetOpen}
            onClose={() => setCartSheetOpen(false)}
            onCheckout={handleCheckout}
          />

          <AuthDialog
            open={authDialogOpen}
            onClose={() => setAuthDialogOpen(false)}
          />

          <PolicyDialog
            open={policyDialogOpen}
            onClose={() => {
              setPolicyDialogOpen(false)
              setSelectedPolicy(null)
            }}
            policyType={selectedPolicy}
          />
        </div>
        <Toaster />
      </CartProvider>
    </AuthProvider>
  )
}

export default App