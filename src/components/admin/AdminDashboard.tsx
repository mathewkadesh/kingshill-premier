import { useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { ShoppingCart, Package, TrendUp, Clock, ChartLine, Users, CalendarBlank, Warning, CurrencyDollar, Star, Fire, EnvelopeSimple, Phone } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Order, Product } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { LowStockAlerts } from './LowStockAlerts'

export function AdminDashboard() {
  const [orders] = useKV<Order[]>('orders', [])
  const [products] = useKV<Product[]>('products', [])

  const stats = useMemo(() => {
    const allOrders = orders || []
    const allProducts = products || []
    const today = new Date().toISOString().split('T')[0]
    
    const todayOrders = allOrders.filter(o => o.createdAt.startsWith(today))
    const pendingOrders = allOrders.filter(o => o.status === 'pending' || o.status === 'preparing' || o.status === 'ready_to_collect')
    const completedOrders = allOrders.filter(o => o.status === 'completed' || o.status === 'collected')
    const cancelledOrders = allOrders.filter(o => o.status === 'cancelled')
    
    const totalRevenue = allOrders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0)
    
    const todayRevenue = todayOrders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0)
    
    const lowStockCount = allProducts.filter(p => p.stock <= 10 && p.stock > 0 && p.isActive).length
    const outOfStockCount = allProducts.filter(p => p.stock === 0 && p.isActive).length
    const totalStockValue = allProducts.reduce((sum, p) => sum + (p.stock * p.price), 0)
    
    const last7Days = new Date()
    last7Days.setDate(last7Days.getDate() - 7)
    const weekOrders = allOrders.filter(o => new Date(o.createdAt) >= last7Days)
    const weekRevenue = weekOrders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0)

    const last30Days = new Date()
    last30Days.setDate(last30Days.getDate() - 30)
    const monthOrders = allOrders.filter(o => new Date(o.createdAt) >= last30Days && o.status !== 'cancelled')
    const monthRevenue = monthOrders.reduce((sum, o) => sum + o.total, 0)

    const uniqueCustomers = new Set(allOrders.map(o => o.customerEmail)).size
    const returningCustomers = new Set(
      allOrders.map(o => o.customerEmail)
        .filter((email, _, arr) => arr.filter(e => e === email).length > 1)
    ).size

    const avgOrderValue = completedOrders.length > 0 
      ? completedOrders.reduce((sum, o) => sum + o.total, 0) / completedOrders.length 
      : 0

    const ageRestrictedOrders = allOrders.filter(o => o.requiresIdCheck).length
    const ageRestrictedPercentage = allOrders.length > 0 ? (ageRestrictedOrders / allOrders.length) * 100 : 0

    const cancelRate = allOrders.length > 0 ? (cancelledOrders.length / allOrders.length) * 100 : 0
    const completionRate = allOrders.length > 0 ? (completedOrders.length / allOrders.length) * 100 : 0

    const activeProducts = allProducts.filter(p => p.isActive).length
    const inactiveProducts = allProducts.filter(p => !p.isActive).length
    
    return {
      totalOrders: allOrders.length,
      todayOrders: todayOrders.length,
      pendingOrders: pendingOrders.length,
      completedOrders: completedOrders.length,
      cancelledOrders: cancelledOrders.length,
      totalRevenue,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      lowStockCount,
      outOfStockCount,
      totalStockValue,
      uniqueCustomers,
      returningCustomers,
      avgOrderValue,
      ageRestrictedOrders,
      ageRestrictedPercentage,
      cancelRate,
      completionRate,
      activeProducts,
      inactiveProducts
    }
  }, [orders, products])

  const last7DaysData = useMemo(() => {
    const data: Record<string, { date: string; orders: number; revenue: number }> = {}
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      data[dateStr] = {
        date: date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
        orders: 0,
        revenue: 0
      }
    }
    
    (orders || []).forEach(order => {
      const dateStr = order.createdAt.split('T')[0]
      if (data[dateStr] && order.status !== 'cancelled') {
        data[dateStr].orders += 1
        data[dateStr].revenue += order.total
      }
    })
    
    return Object.values(data).map(d => ({
      ...d,
      revenue: Number(d.revenue.toFixed(2))
    }))
  }, [orders])

  const topProducts = useMemo(() => {
    const allOrders = orders || []
    const productSales: Record<string, { product: Product | null; quantity: number; revenue: number }> = {}
    
    allOrders.forEach(order => {
      if (order.status !== 'cancelled') {
        order.items.forEach(item => {
          if (!productSales[item.product.id]) {
            productSales[item.product.id] = {
              product: item.product,
              quantity: 0,
              revenue: 0
            }
          }
          productSales[item.product.id].quantity += item.quantity
          productSales[item.product.id].revenue += item.product.price * item.quantity
        })
      }
    })
    
    return Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
  }, [orders])

  const categoryBreakdown = useMemo(() => {
    const categoryMap: Record<string, number> = {}
    
    const allOrders = orders || []
    allOrders.forEach(order => {
      if (order.status !== 'cancelled') {
        order.items.forEach(item => {
          const category = item.product.category
          categoryMap[category] = (categoryMap[category] || 0) + (item.product.price * item.quantity)
        })
      }
    })

    return Object.entries(categoryMap)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: Number(value.toFixed(2))
      }))
      .sort((a, b) => b.value - a.value)
  }, [orders])

  const recentCustomers = useMemo(() => {
    const allOrders = orders || []
    const customerMap: Record<string, { name: string; email: string; phone?: string; orderCount: number; totalSpent: number; lastOrder: string }> = {}
    
    allOrders.forEach(order => {
      if (!customerMap[order.customerEmail]) {
        customerMap[order.customerEmail] = {
          name: order.customerName,
          email: order.customerEmail,
          phone: order.customerPhone,
          orderCount: 0,
          totalSpent: 0,
          lastOrder: order.createdAt
        }
      }
      customerMap[order.customerEmail].orderCount += 1
      if (order.status !== 'cancelled') {
        customerMap[order.customerEmail].totalSpent += order.total
      }
      if (new Date(order.createdAt) > new Date(customerMap[order.customerEmail].lastOrder)) {
        customerMap[order.customerEmail].lastOrder = order.createdAt
      }
    })

    return Object.values(customerMap)
      .sort((a, b) => new Date(b.lastOrder).getTime() - new Date(a.lastOrder).getTime())
      .slice(0, 5)
  }, [orders])

  const peakHours = useMemo(() => {
    const allOrders = orders || []
    const hourMap: Record<number, number> = {}
    
    allOrders.forEach(order => {
      const hour = new Date(order.createdAt).getHours()
      hourMap[hour] = (hourMap[hour] || 0) + 1
    })

    return Object.entries(hourMap)
      .map(([hour, count]) => ({
        hour: `${hour.padStart(2, '0')}:00`,
        orders: count
      }))
      .sort((a, b) => parseInt(a.hour) - parseInt(b.hour))
  }, [orders])

  const paymentMethodsBreakdown = useMemo(() => {
    const allOrders = orders || []
    const methodMap: Record<string, number> = {}
    
    allOrders
      .filter(o => o.status !== 'cancelled')
      .forEach(order => {
        methodMap[order.paymentMethod] = (methodMap[order.paymentMethod] || 0) + 1
      })

    return Object.entries(methodMap).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    }))
  }, [orders])

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-2">Dashboard Overview</h2>
        <p className="text-muted-foreground">
          Complete real-time insights into your store's performance
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <ChartLine size={20} className="text-primary" />
          Key Metrics
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart size={20} className="text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-primary font-semibold">{stats.todayOrders}</span> today
              </p>
              <div className="mt-2">
                <Progress value={(stats.completedOrders / Math.max(stats.totalOrders, 1)) * 100} className="h-1" />
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.completionRate.toFixed(1)}% completion rate
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Collection</CardTitle>
              <Clock size={20} className="text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">{stats.pendingOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Awaiting pickup
              </p>
              {stats.ageRestrictedOrders > 0 && (
                <div className="mt-2 flex items-center gap-1 text-xs">
                  <Warning size={14} className="text-warning" />
                  <span className="text-warning font-medium">{stats.ageRestrictedOrders}</span> require ID check
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <TrendUp size={20} className="text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                {formatCurrency(stats.totalRevenue)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-primary font-semibold">{formatCurrency(stats.todayRevenue)}</span> today
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="font-medium">{formatCurrency(stats.monthRevenue)}</span> this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
              <CurrencyDollar size={20} className="text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">
                {formatCurrency(stats.avgOrderValue)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Per completed order
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Package size={20} className="text-primary" />
          Inventory Health
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Products</CardTitle>
              <Package size={20} className="text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">{stats.activeProducts}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.inactiveProducts} inactive
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
              <Warning size={20} className="text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">{stats.outOfStockCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Requires immediate attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <Package size={20} className="text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">{stats.lowStockCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                ≤10 units remaining
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Stock Value</CardTitle>
              <CurrencyDollar size={20} className="text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {formatCurrency(stats.totalStockValue)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Total inventory worth
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {(stats.outOfStockCount > 0 || stats.lowStockCount > 0) && (
        <div>
          <LowStockAlerts threshold={10} />
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Users size={20} className="text-primary" />
          Customer Insights
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users size={20} className="text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{stats.uniqueCustomers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Unique shoppers
              </p>
              <div className="mt-2">
                <Progress 
                  value={(stats.returningCustomers / Math.max(stats.uniqueCustomers, 1)) * 100} 
                  className="h-1" 
                />
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="font-medium text-primary">{stats.returningCustomers}</span> returning customers
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Weekly Revenue</CardTitle>
              <ChartLine size={20} className="text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {formatCurrency(stats.weekRevenue)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Last 7 days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cancel Rate</CardTitle>
              <Warning size={20} className={stats.cancelRate > 10 ? "text-destructive" : "text-muted-foreground"} />
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${stats.cancelRate > 10 ? 'text-destructive' : ''}`}>
                {stats.cancelRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.cancelledOrders} cancelled orders
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarBlank size={20} className="text-primary" />
              Last 7 Days Revenue
            </CardTitle>
            <CardDescription>Daily revenue trend analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {last7DaysData.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={last7DaysData}>
                  <defs>
                    <linearGradient id="colorRevenueDash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorRevenueDash)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart size={20} className="text-primary" />
              Daily Order Volume
            </CardTitle>
            <CardDescription>Number of orders per day</CardDescription>
          </CardHeader>
          <CardContent>
            {last7DaysData.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={last7DaysData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Bar dataKey="orders" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fire size={20} className="text-primary" />
              Top Selling Products
            </CardTitle>
            <CardDescription>Best performers by quantity sold</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sales data yet</p>
            ) : (
              <div className="space-y-4">
                {topProducts.map((item, index) => (
                  <div key={item.product?.id} className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.product?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} units sold • {formatCurrency(item.revenue)} revenue
                      </p>
                    </div>
                    <Badge className="bg-success text-success-foreground">
                      <Star size={12} className="mr-1" weight="fill" />
                      Top {index + 1}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package size={20} className="text-primary" />
              Category Revenue Distribution
            </CardTitle>
            <CardDescription>Sales breakdown by product category</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryBreakdown.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {categoryBreakdown.slice(0, 5).map((cat, index) => (
                    <div key={cat.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ background: COLORS[index % COLORS.length] }}
                        />
                        <span>{cat.name}</span>
                      </div>
                      <span className="font-semibold">{formatCurrency(cat.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users size={20} className="text-primary" />
              Recent Customers
            </CardTitle>
            <CardDescription>Latest customer activity</CardDescription>
          </CardHeader>
          <CardContent>
            {recentCustomers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No customers yet</p>
            ) : (
              <div className="space-y-4">
                {recentCustomers.map((customer) => (
                  <div key={customer.email} className="flex items-start gap-3 pb-3 border-b last:border-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-accent/10 text-accent font-semibold">
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{customer.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <EnvelopeSimple size={12} />
                        <span className="truncate">{customer.email}</span>
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone size={12} />
                          <span>{customer.phone}</span>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(customer.totalSpent)}</p>
                      <p className="text-xs text-muted-foreground">{customer.orderCount} order{customer.orderCount > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CurrencyDollar size={20} className="text-primary" />
              Payment Methods
            </CardTitle>
            <CardDescription>Customer payment preferences</CardDescription>
          </CardHeader>
          <CardContent>
            {paymentMethodsBreakdown.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={paymentMethodsBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {paymentMethodsBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {paymentMethodsBreakdown.map((method, index) => (
                    <div key={method.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ background: COLORS[index % COLORS.length] }}
                        />
                        <span>{method.name}</span>
                      </div>
                      <span className="font-semibold">{method.value} orders</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {peakHours.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock size={20} className="text-primary" />
              Peak Order Hours
            </CardTitle>
            <CardDescription>When customers place orders most frequently</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={peakHours}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Bar dataKey="orders" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
