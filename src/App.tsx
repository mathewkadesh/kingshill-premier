import { useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { CartProvider } from '@/hooks/use-cart'
import { AuthProvider } from '@/hooks/use-auth'
import { useInitData } from '@/hooks/use-init-data'
import { Header } from '@/components/Header'
import { CartSheet } from '@/components/CartSheet'
import { AuthDialog } from '@/components/AuthDialog'
import { ProductListingPage } from '@/components/ProductListingPage'
import { CheckoutPage } from '@/components/CheckoutPage'
import { MyOrdersPage } from '@/components/MyOrdersPage'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { AdminOrders } from '@/components/admin/AdminOrders'
import { AdminProducts } from '@/components/admin/AdminProducts'
import { AdminStock } from '@/components/admin/AdminStock'
import { Button } from '@/components/ui/button'
import { ShieldCheck } from '@phosphor-icons/react'

type Page = 'shop' | 'checkout' | 'orders' | 'admin'
type AdminSection = 'dashboard' | 'orders' | 'products' | 'stock'

function App() {
  useInitData()
  
  const [currentPage, setCurrentPage] = useState<Page>('shop')
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard')
  const [cartSheetOpen, setCartSheetOpen] = useState(false)
  const [authDialogOpen, setAuthDialogOpen] = useState(false)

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
            onOrdersClick={() => setCurrentPage('orders')}
            onShopClick={() => setCurrentPage('shop')}
          />

          <main>
            {currentPage === 'shop' && <ProductListingPage />}
            {currentPage === 'checkout' && (
              <CheckoutPage
                onComplete={handleCheckoutComplete}
                onBack={() => setCurrentPage('shop')}
              />
            )}
            {currentPage === 'orders' && (
              <MyOrdersPage onBackToShop={() => setCurrentPage('shop')} />
            )}
          </main>

          <div className="fixed bottom-6 right-6 z-50">
            <Button
              size="lg"
              onClick={() => setCurrentPage('admin')}
              className="shadow-lg"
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