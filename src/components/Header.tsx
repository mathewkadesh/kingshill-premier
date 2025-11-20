import { ShoppingCart, User, SignOut, Storefront, Package, ChartLine, Tag } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCart } from '@/hooks/use-cart'
import { useAuth } from '@/hooks/use-auth'
import { MagnifyingGlass } from '@phosphor-icons/react'

interface HeaderProps {
  onCartClick: () => void
  onAuthClick: () => void
  onOrdersClick: () => void
  onMyOrdersClick: () => void
  onHomeClick: () => void
  onShopClick: () => void
  onPromotionsClick: () => void
  onAboutClick: () => void
  onContactClick: () => void
  onDashboardClick?: () => void
  onSearch?: (query: string) => void
  searchQuery?: string
}

export function Header({ onCartClick, onAuthClick, onOrdersClick, onMyOrdersClick, onHomeClick, onShopClick, onPromotionsClick, onAboutClick, onContactClick, onDashboardClick, onSearch, searchQuery }: HeaderProps) {
  const { itemCount } = useCart()
  const { user, logout, isAuthenticated } = useAuth()

  return (
    <header className="sticky top-0 z-50 w-full bg-card border-b border-border shadow-sm">
      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex h-10 items-center justify-between text-xs md:text-sm">
            <span>Welcome to Kingshill Premier - Your Local Click & Collect Store</span>
            <div className="flex items-center gap-4">
              <button onClick={onAboutClick} className="hover:underline hidden md:inline">About Us</button>
              <button onClick={onContactClick} className="hover:underline hidden md:inline">Contact</button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <button 
            onClick={onHomeClick}
            className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity flex-shrink-0"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary flex items-center justify-center shadow-md">
              <Storefront size={24} weight="bold" className="text-primary-foreground" />
            </div>
            <div className="flex flex-col items-start">
              <h1 className="text-base md:text-xl font-bold leading-tight text-primary">Kingshill Mart</h1>
              <span className="text-xs text-muted-foreground hidden sm:block">Click & Collect</span>
            </div>
          </button>

          <div className="hidden lg:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <MagnifyingGlass 
                size={20} 
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" 
              />
              <Input
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => onSearch?.(e.target.value)}
                className="pl-12 h-12 text-base border-2 rounded-xl"
              />
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 flex-shrink-0">
            <button 
              onClick={onHomeClick}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Home
            </button>
            <button 
              onClick={onShopClick}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Shop
            </button>
            <button 
              onClick={onPromotionsClick}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1.5"
            >
              <Tag size={18} weight="fill" />
              Promotions
            </button>
            <button 
              onClick={onOrdersClick}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1.5"
            >
              <Package size={18} weight="bold" />
              Order Status
            </button>
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-muted rounded-xl"
              onClick={onCartClick}
            >
              <ShoppingCart size={24} weight="bold" />
              {itemCount > 0 && (
                <Badge 
                  className="absolute -right-1 -top-1 h-5 min-w-5 flex items-center justify-center px-1 bg-primary text-primary-foreground rounded-full text-xs font-bold"
                >
                  {itemCount}
                </Badge>
              )}
            </Button>

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="hover:bg-muted rounded-xl"
                  >
                    <User size={24} weight="bold" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  {onDashboardClick && (
                    <DropdownMenuItem onClick={onDashboardClick}>
                      <ChartLine size={16} className="mr-2" />
                      My Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={onMyOrdersClick}>
                    <Package size={16} className="mr-2" />
                    My Orders
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive">
                    <SignOut size={16} className="mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={onAuthClick} 
                size="sm"
                className="font-semibold rounded-xl hidden sm:flex"
              >
                Account
              </Button>
            )}
          </div>
        </div>
      </div>
      
      <div className="lg:hidden border-t border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="relative w-full">
            <MagnifyingGlass 
              size={18} 
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" 
            />
            <Input
              placeholder="Search anything"
              value={searchQuery}
              onChange={(e) => onSearch?.(e.target.value)}
              className="pl-10 h-10 text-sm rounded-lg"
            />
          </div>
        </div>
      </div>
    </header>
  )
}
