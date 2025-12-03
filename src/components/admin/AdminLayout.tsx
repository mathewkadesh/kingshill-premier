import { useState } from 'react'
import { 
  ChartBar, 
  Package, 
  ShoppingCart, 
  Cube, 
  List,
  X,
  Palette,
  ChartLine,
  Tag,
  ImageSquare,
  TagSimple,
  Database,
  Warning,
  ChatCircleDots,
  EnvelopeSimple,
  Bell,
  MegaphoneSimple,
  ChartLineUp,
  Broadcast
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { StockNotificationBadge } from './StockNotificationBadge'

interface AdminLayoutProps {
  children: React.ReactNode
  activeSection: string
  onSectionChange: (section: string) => void
  onExitAdmin: () => void
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: ChartBar },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'stock', label: 'Stock Management', icon: Cube },
  { id: 'low-stock-monitor', label: 'Low Stock Monitor', icon: Warning },
  { id: 'tags', label: 'Product Tags', icon: TagSimple },
  { id: 'banners', label: 'Banner Management', icon: ImageSquare },
  { id: 'promotions', label: 'Promotions & Discounts', icon: Tag },
  { id: 'marketing-campaigns', label: 'Marketing Campaigns', icon: MegaphoneSimple },
  { id: 'campaign-monitor', label: 'Campaign Monitor', icon: Broadcast },
  { id: 'campaign-stats', label: 'Campaign Analytics', icon: ChartLineUp },
  { id: 'sms-notifications', label: 'SMS Notifications', icon: ChatCircleDots },
  { id: 'notification-templates', label: 'Notification Templates', icon: EnvelopeSimple },
  { id: 'customer-preferences', label: 'Customer Preferences', icon: Bell },
  { id: 'email-preview', label: 'Email Preview', icon: EnvelopeSimple },
  { id: 'reports', label: 'Analytics & Reports', icon: ChartLine },
  { id: 'theme', label: 'Theme Settings', icon: Palette },
  { id: 'firestore', label: 'Firestore Sync', icon: Database },
]

export function AdminLayout({ children, activeSection, onSectionChange, onExitAdmin }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-background">
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r bg-card transition-transform duration-200 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b">
          <h2 className="text-lg font-bold text-primary">Admin Dashboard</h2>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </Button>
        </div>
        
        <ScrollArea className="h-[calc(100vh-4rem)]">
          <div className="p-4 space-y-2">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon
              const isStockSection = item.id === 'stock' || item.id === 'low-stock-monitor'
              return (
                <Button
                  key={item.id}
                  variant={activeSection === item.id ? 'default' : 'ghost'}
                  className="w-full justify-start relative"
                  onClick={() => {
                    onSectionChange(item.id)
                    setSidebarOpen(false)
                  }}
                >
                  <Icon size={20} className="mr-3" />
                  {item.label}
                  {isStockSection && (
                    <div className="ml-auto">
                      <StockNotificationBadge threshold={10} />
                    </div>
                  )}
                </Button>
              )
            })}
            
            <Separator className="my-4" />
            
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onExitAdmin}
            >
              Exit Admin
            </Button>
          </div>
        </ScrollArea>
      </aside>

      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center px-4 md:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden mr-4"
              onClick={() => setSidebarOpen(true)}
            >
              <List size={24} />
            </Button>
            <h1 className="text-xl font-semibold">
              {MENU_ITEMS.find(item => item.id === activeSection)?.label || 'Dashboard'}
            </h1>
          </div>
        </header>

        <main className="p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
