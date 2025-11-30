import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Order } from '@/lib/types'
import { 
  ShoppingBag, 
  Package, 
  CreditCard, 
  User, 
  Phone, 
  EnvelopeSimple,
  Calendar,
  ArrowLeft,
  TrendUp,
  Receipt,
  Clock,
  Bell
} from '@phosphor-icons/react'
import { formatCurrency } from '@/lib/cart-utils'

interface CustomerDashboardProps {
  onBackToShop: () => void
  onNotificationPreferences?: () => void
}

export function CustomerDashboard({ onBackToShop, onNotificationPreferences }: CustomerDashboardProps) {
  const { user, logout } = useAuth()
  const [orders] = useKV<Order[]>('orders', [])
  const [activeTab, setActiveTab] = useState('overview')

  const userOrders = useMemo(() => {
    if (!user) return []
    return (orders || [])
      .filter(order => order.customerId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [orders, user])

  const dashboardStats = useMemo(() => {
    const totalOrders = userOrders.length
    const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0)
    const pendingOrders = userOrders.filter(o => o.status === 'pending' || o.status === 'preparing' || o.status === 'ready_to_collect').length
    const completedOrders = userOrders.filter(o => o.status === 'completed' || o.status === 'collected').length
    
    const itemsPurchased = userOrders.reduce((sum, order) => 
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    )
    
    const recentOrders = userOrders.slice(0, 5)
    
    const categoryBreakdown = userOrders.reduce((acc, order) => {
      order.items.forEach(item => {
        const category = item.product.category
        if (!acc[category]) {
          acc[category] = { count: 0, spent: 0 }
        }
        acc[category].count += item.quantity
        acc[category].spent += item.product.price * item.quantity
      })
      return acc
    }, {} as Record<string, { count: number; spent: number }>)
    
    const topCategories = Object.entries(categoryBreakdown)
      .sort((a, b) => b[1].spent - a[1].spent)
      .slice(0, 5)
    
    return {
      totalOrders,
      totalSpent,
      pendingOrders,
      completedOrders,
      itemsPurchased,
      recentOrders,
      topCategories,
      averageOrderValue: totalOrders > 0 ? totalSpent / totalOrders : 0
    }
  }, [userOrders])

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-500 text-white'
      case 'preparing':
        return 'bg-yellow-500 text-white'
      case 'ready_to_collect':
        return 'bg-green-500 text-white'
      case 'collected':
        return 'bg-purple-500 text-white'
      case 'completed':
        return 'bg-primary text-primary-foreground'
      case 'cancelled':
        return 'bg-destructive text-destructive-foreground'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  const getStatusLabel = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'Order Placed'
      case 'preparing':
        return 'Preparing'
      case 'ready_to_collect':
        return 'Ready for Collection'
      case 'collected':
        return 'Collected'
      case 'completed':
        return 'Completed'
      case 'cancelled':
        return 'Cancelled'
      default:
        return status
    }
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto text-center">
          <p className="text-muted-foreground">Please sign in to view your dashboard</p>
          <Button onClick={onBackToShop} className="mt-4">
            Back to Shop
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Button
            variant="ghost"
            onClick={onBackToShop}
            className="mb-4"
          >
            <ArrowLeft className="mr-2" />
            Back to Shop
          </Button>
          <h1 className="text-4xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground mt-2">Welcome back, {user.name}!</p>
        </div>
        <Button variant="outline" onClick={logout}>
          Sign Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.totalOrders}</div>
                <p className="text-xs text-muted-foreground">
                  {dashboardStats.completedOrders} completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(dashboardStats.totalSpent)}</div>
                <p className="text-xs text-muted-foreground">
                  Avg: {formatCurrency(dashboardStats.averageOrderValue)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Collection</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.pendingOrders}</div>
                <p className="text-xs text-muted-foreground">
                  Ready to collect
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Items Purchased</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.itemsPurchased}</div>
                <p className="text-xs text-muted-foreground">
                  Across all orders
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendUp />
                  Top Categories
                </CardTitle>
                <CardDescription>Your most purchased categories</CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardStats.topCategories.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardStats.topCategories.map(([category, stats]) => (
                      <div key={category} className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-medium capitalize">{category}</span>
                          <span className="text-sm text-muted-foreground">
                            {stats.count} items
                          </span>
                        </div>
                        <span className="font-bold">{formatCurrency(stats.spent)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No purchase history yet</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt />
                  Recent Orders
                </CardTitle>
                <CardDescription>Your latest 5 orders</CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardStats.recentOrders.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardStats.recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-medium">#{order.orderNumber}</span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{formatCurrency(order.total)}</span>
                          <Badge className={getStatusColor(order.status)}>
                            {getStatusLabel(order.status)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No orders yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Order History</CardTitle>
              <CardDescription>
                View all your orders and their current status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userOrders.length > 0 ? (
                <div className="space-y-4">
                  {userOrders.map((order) => (
                    <Card key={order.id}>
                      <CardContent className="pt-6">
                        <div className="flex flex-col gap-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-lg font-bold">#{order.orderNumber}</span>
                                <Badge className={getStatusColor(order.status)}>
                                  {getStatusLabel(order.status)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar size={14} />
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </span>
                                <span>
                                  Collection: {order.collectionDate} at {order.collectionTime}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold">{formatCurrency(order.total)}</div>
                              <div className="text-sm text-muted-foreground">
                                {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                              </div>
                            </div>
                          </div>

                          <Separator />

                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm">
                                <span>
                                  {item.quantity}x {item.product.name}
                                </span>
                                <span className="font-medium">
                                  {formatCurrency(item.product.price * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <Separator />

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Payment Method:</span>
                            <span className="font-medium">{order.paymentMethod}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No orders yet</p>
                  <Button onClick={onBackToShop} className="mt-4">
                    Start Shopping
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User size={16} />
                    <span>Full Name</span>
                  </div>
                  <p className="text-lg font-medium">{user.name}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <EnvelopeSimple size={16} />
                    <span>Email</span>
                  </div>
                  <p className="text-lg font-medium">{user.email}</p>
                </div>

                {user.phone && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone size={16} />
                      <span>Mobile Number</span>
                    </div>
                    <p className="text-lg font-medium">{user.phone}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar size={16} />
                    <span>Member Since</span>
                  </div>
                  <p className="text-lg font-medium">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Account Type</h3>
                <Badge variant="outline" className="capitalize">
                  {user.role}
                </Badge>
              </div>

              {onNotificationPreferences && (
                <>
                  <Separator />

                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-muted-foreground">Settings</h3>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={onNotificationPreferences}
                    >
                      <Bell size={18} className="mr-2" />
                      Notification Preferences
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
