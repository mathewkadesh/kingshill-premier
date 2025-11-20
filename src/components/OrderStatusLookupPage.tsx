import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Package, MagnifyingGlass, Clock, CheckCircle, XCircle, Calendar, Warning, Phone, MapPin, Info } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { Order } from '@/lib/types'
import { formatCurrency, formatDateTime } from '@/lib/cart-utils'
import { format, differenceInMinutes } from 'date-fns'

interface OrderStatusLookupPageProps {
  onBackToShop: () => void
}

export function OrderStatusLookupPage({ onBackToShop }: OrderStatusLookupPageProps) {
  const [orders] = useKV<Order[]>('orders', [])
  const [orderNumber, setOrderNumber] = useState('')
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null)
  const [notFound, setNotFound] = useState(false)

  const handleSearch = () => {
    if (!orderNumber.trim()) return

    const found = orders?.find(
      order => order.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase()
    )

    if (found) {
      setSearchedOrder(found)
      setNotFound(false)
    } else {
      setSearchedOrder(null)
      setNotFound(true)
    }
  }

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <Clock size={20} className="text-blue-500" weight="fill" />
      case 'preparing':
        return <Package size={20} className="text-yellow-500" weight="fill" />
      case 'ready_to_collect':
        return <CheckCircle size={20} className="text-green-500" weight="fill" />
      case 'collected':
        return <CheckCircle size={20} className="text-purple-500" weight="fill" />
      case 'completed':
        return <CheckCircle size={20} className="text-success" weight="fill" />
      case 'cancelled':
        return <XCircle size={20} className="text-destructive" weight="fill" />
    }
  }

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-blue-500 text-white">Order Placed</Badge>
      case 'preparing':
        return <Badge className="bg-yellow-500 text-white">Preparing</Badge>
      case 'ready_to_collect':
        return <Badge className="bg-green-500 text-white">Ready for Collection</Badge>
      case 'collected':
        return <Badge className="bg-purple-500 text-white">Collected</Badge>
      case 'completed':
        return <Badge className="bg-success text-success-foreground">Completed</Badge>
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>
    }
  }

  const getStatusDescription = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'Your order has been received and is being processed'
      case 'preparing':
        return 'We are currently preparing your order'
      case 'ready_to_collect':
        return 'Your order is ready and waiting for you to collect'
      case 'collected':
        return 'Order has been picked up'
      case 'completed':
        return 'Order has been completed'
      case 'cancelled':
        return 'This order has been cancelled'
    }
  }

  const getOrderProgress = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 25
      case 'preparing':
        return 50
      case 'ready_to_collect':
        return 75
      case 'collected':
      case 'completed':
        return 100
      case 'cancelled':
        return 0
    }
  }

  const getTimeUntilCollection = (order: Order) => {
    const collectionDateTime = new Date(`${order.collectionDate} ${order.collectionTime}`)
    const now = new Date()
    const minutesDiff = differenceInMinutes(collectionDateTime, now)
    
    if (minutesDiff < 0) {
      return { text: 'Collection time passed', isOverdue: true }
    } else if (minutesDiff < 60) {
      return { text: `Collection in ${minutesDiff} minutes`, isOverdue: false, isSoon: true }
    } else if (minutesDiff < 1440) {
      const hours = Math.floor(minutesDiff / 60)
      return { text: `Collection in ${hours} hour${hours > 1 ? 's' : ''}`, isOverdue: false, isSoon: hours < 3 }
    } else {
      const days = Math.floor(minutesDiff / 1440)
      return { text: `Collection in ${days} day${days > 1 ? 's' : ''}`, isOverdue: false, isSoon: false }
    }
  }

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Package size={32} weight="bold" className="text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Track Your Order</h1>
          <p className="text-muted-foreground text-lg">
            Enter your order number to view real-time status and collection details
          </p>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="order-number" className="text-base mb-2 block">
                  Order Number
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="order-number"
                      placeholder="e.g., ORD-20240315-001"
                      value={orderNumber}
                      onChange={(e) => {
                        setOrderNumber(e.target.value)
                        setNotFound(false)
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="h-12 text-base pr-10"
                    />
                    <MagnifyingGlass 
                      size={20} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" 
                    />
                  </div>
                  <Button 
                    onClick={handleSearch} 
                    size="lg"
                    className="px-8"
                  >
                    Search
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  You received your order number via text message when your order was placed
                </p>
              </div>

              {notFound && (
                <Alert className="border-destructive bg-destructive/10">
                  <XCircle size={18} className="text-destructive" />
                  <AlertDescription className="ml-2">
                    <strong>Order not found.</strong> Please check your order number and try again. Make sure you've entered it exactly as shown in your confirmation text.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>

        {searchedOrder && (
          <Card className={searchedOrder.status === 'ready_to_collect' || searchedOrder.status === 'preparing' ? 'border-primary/30' : ''}>
            <CardHeader>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2 mb-2">
                    {getStatusIcon(searchedOrder.status)}
                    Order #{searchedOrder.orderNumber}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Placed {formatDateTime(searchedOrder.createdAt)}
                  </p>
                </div>
                {getStatusBadge(searchedOrder.status)}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{getStatusDescription(searchedOrder.status)}</span>
                  <span className="font-medium">{getOrderProgress(searchedOrder.status)}%</span>
                </div>
                <Progress value={getOrderProgress(searchedOrder.status)} className="h-2" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {searchedOrder.status === 'ready_to_collect' && (() => {
                const timeInfo = getTimeUntilCollection(searchedOrder)
                return (
                  <Alert className={timeInfo.isOverdue ? 'border-destructive bg-destructive/10' : timeInfo.isSoon ? 'border-warning bg-warning/10' : 'border-primary bg-primary/5'}>
                    <Clock size={18} className={timeInfo.isOverdue ? 'text-destructive' : timeInfo.isSoon ? 'text-warning' : 'text-primary'} />
                    <AlertDescription className="ml-2 text-sm font-medium">
                      {timeInfo.text}
                      {timeInfo.isOverdue && ' - Please collect as soon as possible to avoid fees'}
                    </AlertDescription>
                  </Alert>
                )
              })()}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <Calendar size={20} className="text-primary mt-0.5" weight="bold" />
                  <div>
                    <p className="text-sm font-medium mb-0.5">Collection Date</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(searchedOrder.collectionDate), 'EEEE, d MMM yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <Clock size={20} className="text-primary mt-0.5" weight="bold" />
                  <div>
                    <p className="text-sm font-medium mb-0.5">Collection Time</p>
                    <p className="text-sm text-muted-foreground">
                      {searchedOrder.collectionTime}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-card border rounded-lg">
                <MapPin size={20} className="text-primary mt-0.5" weight="bold" />
                <div>
                  <p className="text-sm font-medium mb-1">Collection Location</p>
                  <p className="text-sm text-muted-foreground">
                    Kingshill Premier Store<br />
                    123 High Street, Kingshill<br />
                    Dursley, GL11 2AA<br />
                    United Kingdom
                  </p>
                </div>
              </div>

              {searchedOrder.customerPhone && (
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <Phone size={20} className="text-primary mt-0.5" weight="bold" />
                  <div>
                    <p className="text-sm font-medium mb-0.5">Contact Number</p>
                    <p className="text-sm text-muted-foreground">
                      {searchedOrder.customerPhone}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      We'll call if you don't arrive within 1 hour
                    </p>
                  </div>
                </div>
              )}

              {searchedOrder.requiresIdCheck && (
                <Alert className="border-warning bg-warning/10">
                  <Warning size={18} className="text-warning" />
                  <AlertDescription className="ml-2 text-sm">
                    <strong>ID Required:</strong> Please bring valid photo ID (driving licence, passport, or PASS card) for age-restricted items at collection.
                  </AlertDescription>
                </Alert>
              )}

              <Separator />

              <div>
                <p className="text-sm font-medium mb-3">Order Items ({searchedOrder.items.length})</p>
                <div className="space-y-2">
                  {searchedOrder.items.map((item) => (
                    <div key={item.product.id} className="flex justify-between text-sm py-2 border-b last:border-0">
                      <div className="flex-1">
                        <span className="font-medium">{item.product.name}</span>
                        <span className="text-muted-foreground"> × {item.quantity}</span>
                      </div>
                      <span className="font-medium">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="text-sm">
                  <span className="text-muted-foreground">Payment Method: </span>
                  <span className="font-medium">{searchedOrder.paymentMethod}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(searchedOrder.total)}
                  </p>
                </div>
              </div>

              {(searchedOrder.status === 'ready_to_collect' || searchedOrder.status === 'preparing' || searchedOrder.status === 'pending') && (
                <Alert className="border-primary/30 bg-primary/5">
                  <Info size={18} className="text-primary" />
                  <AlertDescription className="ml-2 text-sm">
                    <strong>Collection Reminder:</strong> Late collection (2+ hours) incurs a £1.00 storage fee. Orders not collected by 10:00 PM are cancelled with a £2.50 restocking fee.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center">
          <Button variant="outline" onClick={onBackToShop} size="lg">
            Back to Shop
          </Button>
        </div>
      </div>
    </div>
  )
}
