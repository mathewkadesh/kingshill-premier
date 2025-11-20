import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Order, Product } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CalendarBlank, TrendUp, Package, ChartBar, Download, Eye, FileText, Users, ShoppingCart } from '@phosphor-icons/react'
import { formatCurrency } from '@/lib/cart-utils'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { ReportPreview } from './ReportPreview'

type DateRange = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom'
type ReportType = 'sales' | 'customers' | 'products' | 'profit' | 'categories'

export function AdminReports() {
  const [orders] = useKV<Order[]>('orders', [])
  const [products] = useKV<Product[]>('products', [])
  const [dateRange, setDateRange] = useState<DateRange>('week')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [selectedReportType, setSelectedReportType] = useState<ReportType>('sales')

  const getDateRangeFilter = () => {
    const now = new Date()
    let startDate = new Date()

    switch (dateRange) {
      case 'today':
        startDate.setHours(0, 0, 0, 0)
        break
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      case 'custom':
        if (customStartDate && customEndDate) {
          return {
            start: new Date(customStartDate),
            end: new Date(customEndDate)
          }
        }
        return { start: new Date(0), end: now }
    }

    return { start: startDate, end: now }
  }

  const filteredOrders = useMemo(() => {
    const { start, end } = getDateRangeFilter()
    return (orders || []).filter(order => {
      const orderDate = new Date(order.createdAt)
      return orderDate >= start && orderDate <= end && order.status !== 'cancelled'
    })
  }, [orders, dateRange, customStartDate, customEndDate])

  const revenueByDate = useMemo(() => {
    const revenueMap: Record<string, number> = {}
    
    filteredOrders.forEach(order => {
      const date = order.createdAt.split('T')[0]
      revenueMap[date] = (revenueMap[date] || 0) + order.total
    })

    return Object.entries(revenueMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({
        date: new Date(date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
        revenue: Number(revenue.toFixed(2))
      }))
  }, [filteredOrders])

  const ordersByStatus = useMemo(() => {
    const statusMap: Record<string, number> = {}
    
    filteredOrders.forEach(order => {
      statusMap[order.status] = (statusMap[order.status] || 0) + 1
    })

    const statusLabels: Record<string, string> = {
      pending_collection: 'Pending',
      collected: 'Collected',
      completed: 'Completed',
      cancelled: 'Cancelled'
    }

    return Object.entries(statusMap).map(([status, count]) => ({
      name: statusLabels[status] || status,
      value: count
    }))
  }, [filteredOrders])

  const topProducts = useMemo(() => {
    const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {}
    
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.product.id]) {
          productSales[item.product.id] = {
            name: item.product.name,
            quantity: 0,
            revenue: 0
          }
        }
        productSales[item.product.id].quantity += item.quantity
        productSales[item.product.id].revenue += item.product.price * item.quantity
      })
    })

    return Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
      .map(p => ({
        name: p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name,
        revenue: Number(p.revenue.toFixed(2)),
        quantity: p.quantity
      }))
  }, [filteredOrders])

  const categoryPerformance = useMemo(() => {
    const categoryMap: Record<string, { revenue: number; orders: number }> = {}
    
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        const category = item.product.category
        if (!categoryMap[category]) {
          categoryMap[category] = { revenue: 0, orders: 0 }
        }
        categoryMap[category].revenue += item.product.price * item.quantity
        categoryMap[category].orders += 1
      })
    })

    return Object.entries(categoryMap).map(([category, data]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      revenue: Number(data.revenue.toFixed(2)),
      orders: data.orders
    }))
  }, [filteredOrders])

  const forecast = useMemo(() => {
    if (revenueByDate.length < 7) {
      return []
    }

    const lastWeekRevenues = revenueByDate.slice(-7).map(d => d.revenue)
    const avgDailyRevenue = lastWeekRevenues.reduce((a, b) => a + b, 0) / lastWeekRevenues.length
    const trend = (lastWeekRevenues[lastWeekRevenues.length - 1] - lastWeekRevenues[0]) / lastWeekRevenues[0]

    const forecastData: Array<{ date: string; revenue: number; type: string }> = []
    for (let i = 1; i <= 7; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      const predictedRevenue = avgDailyRevenue * (1 + trend * 0.5)
      
      forecastData.push({
        date: date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
        revenue: Number(predictedRevenue.toFixed(2)),
        type: 'forecast'
      })
    }

    return [
      ...revenueByDate.slice(-7).map(d => ({ ...d, type: 'actual' })),
      ...forecastData
    ]
  }, [revenueByDate])

  const stats = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0)
    const totalOrders = filteredOrders.length
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    const completedOrders = filteredOrders.filter(o => o.status === 'completed').length
    const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      completionRate
    }
  }, [filteredOrders])

  const handleExport = () => {
    const csvContent = [
      ['Date', 'Order Number', 'Customer', 'Total', 'Status'],
      ...filteredOrders.map(order => [
        new Date(order.createdAt).toLocaleDateString(),
        order.orderNumber,
        order.customerName,
        order.total.toFixed(2),
        order.status
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orders-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success('Report exported successfully!')
  }

  const handlePreviewReport = (reportType: ReportType) => {
    setSelectedReportType(reportType)
    setPreviewDialogOpen(true)
  }

  const customerData = useMemo(() => {
    const customerMap: Record<string, { orders: number; spent: number; email: string }> = {}
    
    filteredOrders.forEach(order => {
      const key = order.customerEmail
      if (!customerMap[key]) {
        customerMap[key] = { orders: 0, spent: 0, email: order.customerEmail }
      }
      customerMap[key].orders += 1
      customerMap[key].spent += order.total
    })

    return Object.values(customerMap).sort((a, b) => b.spent - a.spent)
  }, [filteredOrders])

  const profitData = useMemo(() => {
    return filteredOrders.map(order => ({
      orderNumber: order.orderNumber,
      revenue: order.total,
      cost: order.total * 0.6,
      profit: order.total * 0.4
    }))
  }, [filteredOrders])

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6']

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">Analytics & Reports</h2>
          <p className="text-muted-foreground">
            Detailed insights and forecasting for your business
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="date-range" className="text-sm whitespace-nowrap">Date Range:</Label>
            <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)}>
              <SelectTrigger id="date-range" className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last Month</SelectItem>
                <SelectItem value="quarter">Last Quarter</SelectItem>
                <SelectItem value="year">Last Year</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleExport} variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {dateRange === 'custom' && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handlePreviewReport('sales')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ShoppingCart size={18} className="text-success" />
              Sales Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Revenue, orders, trends</p>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <Eye size={14} className="mr-2" />
              Preview
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handlePreviewReport('customers')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users size={18} className="text-primary" />
              Customer Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Top customers, spending</p>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <Eye size={14} className="mr-2" />
              Preview
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handlePreviewReport('products')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Package size={18} className="text-accent" />
              Product Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Best sellers, stock levels</p>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <Eye size={14} className="mr-2" />
              Preview
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handlePreviewReport('profit')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendUp size={18} className="text-warning" />
              Profit Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Margins, profitability</p>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <Eye size={14} className="mr-2" />
              Preview
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handlePreviewReport('categories')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ChartBar size={18} className="text-destructive" />
              Category Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Performance by category</p>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <Eye size={14} className="mr-2" />
              Preview
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From {stats.totalOrders} orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {formatCurrency(stats.avgOrderValue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Per transaction
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">
              {stats.completionRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Orders completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.totalOrders}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              In selected period
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendUp size={20} className="text-primary" />
              Revenue Trend
            </CardTitle>
            <CardDescription>Daily revenue over selected period</CardDescription>
          </CardHeader>
          <CardContent>
            {revenueByDate.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={revenueByDate}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChartBar size={20} className="text-primary" />
              Order Status Distribution
            </CardTitle>
            <CardDescription>Breakdown by order status</CardDescription>
          </CardHeader>
          <CardContent>
            {ordersByStatus.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={ordersByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {ordersByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package size={20} className="text-primary" />
            Top Selling Products
          </CardTitle>
          <CardDescription>By revenue in selected period</CardDescription>
        </CardHeader>
        <CardContent>
          {topProducts.length === 0 ? (
            <div className="h-[350px] flex items-center justify-center text-muted-foreground">
              No data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" stroke="#6b7280" fontSize={12} />
                <YAxis dataKey="name" type="category" width={150} stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'revenue' ? formatCurrency(Number(value)) : value,
                    name === 'revenue' ? 'Revenue' : 'Quantity'
                  ]}
                  contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                <Bar dataKey="quantity" fill="#3b82f6" name="Quantity Sold" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChartBar size={20} className="text-primary" />
              Category Performance
            </CardTitle>
            <CardDescription>Revenue by product category</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryPerformance.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="category" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Bar dataKey="revenue" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarBlank size={20} className="text-primary" />
              7-Day Revenue Forecast
            </CardTitle>
            <CardDescription>Predicted revenue based on recent trends</CardDescription>
          </CardHeader>
          <CardContent>
            {forecast.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Insufficient data for forecasting (need at least 7 days)
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={(props) => {
                      const { cx, cy, payload } = props
                      return (
                        <circle 
                          cx={cx} 
                          cy={cy} 
                          r={4} 
                          fill={payload.type === 'forecast' ? '#f59e0b' : '#10b981'}
                          stroke="#fff"
                          strokeWidth={2}
                        />
                      )
                    }}
                    name="Revenue"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Report Preview</DialogTitle>
          </DialogHeader>
          <ReportPreview
            reportType={selectedReportType}
            dateRange={getDateRangeFilter()}
            data={{
              orders: filteredOrders,
              products: products || [],
              stats,
              charts: { revenueByDate, topProducts, categoryPerformance }
            }}
            onClose={() => setPreviewDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
