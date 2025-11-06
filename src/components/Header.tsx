import { ShoppingCart, User, SignOut, Storefront } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCart } from '@/hooks/use-cart'
import { useAuth } from '@/hooks/use-auth'

interface HeaderProps {
  onCartClick: () => void
  onAuthClick: () => void
  onOrdersClick: () => void
  onShopClick: () => void
}

export function Header({ onCartClick, onAuthClick, onOrdersClick, onShopClick }: HeaderProps) {
  const { itemCount } = useCart()
  const { user, logout, isAuthenticated } = useAuth()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 shadow-sm">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <button 
            onClick={onShopClick}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Storefront size={24} weight="fill" className="text-primary-foreground" />
            </div>
            <div className="flex flex-col items-start">
              <h1 className="text-lg md:text-xl font-bold leading-tight text-foreground">Kingshill Premier</h1>
              <span className="text-xs text-muted-foreground">Click & Collect</span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={onShopClick}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Shop
            </button>
            {isAuthenticated && (
              <button 
                onClick={onOrdersClick}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                My Orders
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-muted"
              onClick={onCartClick}
            >
              <ShoppingCart size={22} />
              {itemCount > 0 && (
                <Badge 
                  className="absolute -right-1 -top-1 h-5 w-5 flex items-center justify-center p-0 bg-primary text-primary-foreground"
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
                    className="hover:bg-muted"
                  >
                    <User size={22} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onOrdersClick}>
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
                className="font-medium"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
