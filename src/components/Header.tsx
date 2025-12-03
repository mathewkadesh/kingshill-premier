import { useState, useEffect } from 'react'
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
  const [prevItemCount, setPrevItemCount] = useState(itemCount)
  const [isPulsing, setIsPulsing] = useState(false)

  useEffect(() => {
    if (itemCount > prevItemCount) {
      setIsPulsing(true)
      setTimeout(() => setIsPulsing(false), 600)
    }
    setPrevItemCount(itemCount)
  }, [itemCount])

  return (
    <header className="sticky top-0 z-50 w-full bg-card border-b border-border shadow-sm">
      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex h-9 md:h-10 items-center justify-between text-xs md:text-sm overflow-hidden">
            <span className="truncate">Welcome to Kingshill Premier - Your Local Click & Collect Store</span>
            <div className="flex items-center gap-3 md:gap-4 flex-shrink-0">
              <button onClick={onAboutClick} className="hover:underline hidden md:inline whitespace-nowrap">About Us</button>
              <button onClick={onContactClick} className="hover:underline hidden md:inline whitespace-nowrap">Contact</button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex h-16 md:h-20 items-center justify-between gap-2 md:gap-4">
          <button 
            onClick={onHomeClick}
            className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity flex-shrink-0"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary flex items-center justify-center shadow-md">
              <Storefront size={20} weight="bold" className="text-primary-foreground md:w-6 md:h-6" />
            </div>
            <div className="flex flex-col items-start">
              <h1 className="text-sm md:text-base lg:text-xl font-bold leading-tight text-primary">Kingshill Mart</h1>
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

          <nav className="hidden md:flex items-center gap-4 lg:gap-6 flex-shrink-0">
            <button 
              onClick={onHomeClick}
              className="text-xs lg:text-sm font-medium text-foreground hover:text-primary transition-colors whitespace-nowrap"
            >
              Home
            </button>
            <button 
              onClick={onShopClick}
              className="text-xs lg:text-sm font-medium text-foreground hover:text-primary transition-colors whitespace-nowrap"
            >
              Shop
            </button>
            <button 
              onClick={onPromotionsClick}
              className="text-xs lg:text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1 lg:gap-1.5 whitespace-nowrap"
            >
              <Tag size={16} weight="fill" className="lg:w-[18px] lg:h-[18px]" />
              Promotions
            </button>
            <button 
              onClick={onOrdersClick}
              className="text-xs lg:text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1 lg:gap-1.5 whitespace-nowrap"
            >
              <Package size={16} weight="bold" className="lg:w-[18px] lg:h-[18px]" />
              Order Status
            </button>
          </nav>

          <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className={`relative hover:bg-muted rounded-xl h-10 w-10 md:h-11 md:w-11 transition-all ${isPulsing ? 'animate-pulse' : ''}`}
              onClick={onCartClick}
            >
              <ShoppingCart 
                size={20} 
                weight="bold" 
                className={`md:w-6 md:h-6 transition-all ${isPulsing ? 'scale-110' : ''}`}
              />
              {itemCount > 0 && (
                <Badge 
                  className={`absolute -right-1 -top-1 h-5 min-w-5 flex items-center justify-center px-1 bg-primary text-primary-foreground rounded-full text-xs font-bold transition-all ${
                    isPulsing ? 'animate-in zoom-in-50 duration-300' : ''
                  }`}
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
                    className="hover:bg-muted rounded-xl h-10 w-10 md:h-11 md:w-11"
                  >
                    <User size={20} weight="bold" className="md:w-6 md:h-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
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
                className="font-semibold rounded-xl hidden sm:flex h-10 px-4"
              >
                Account
              </Button>
            )}
          </div>
        </div>
      </div>
      
      <div className="lg:hidden border-t border-border">
        <div className="container mx-auto px-4 py-2.5 md:py-3">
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
