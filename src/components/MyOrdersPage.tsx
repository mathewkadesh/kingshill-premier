import { useMemo } from 'react'
import { format, differenceInMinutes, parseISO } from 'date-fns'
import { useKV } from '@github/spark/hooks'
import { Package, Clock, CheckCircle, XCircle, Calendar, Warning, Phone, MapPin, Info, X as XIcon } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/hooks/use-auth'
import { Order, CancellationReason } from '@/lib/types'
import { formatCurrency, formatDateTime } from '@/lib/cart-utils'

interface MyOrdersPageProps {
  onBackToShop: () => void
}

export function MyOrdersPage({ onBackToShop }: MyOrdersPageProps) {
  const { user } = useAuth()
  const [orders] = useKV<Order[]>('orders', [])

  const myOrders = useMemo(() => {
    if (!user) return []
    return (orders || [])
      .filter(order => order.customerId === user.id || order.customerEmail === user.email)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [orders, user])

  const guestOrders = useMemo(() => {
    if (user) return []
    return (orders || [])
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  }, [orders, user])

  const displayOrders = user ? myOrders : guestOrders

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

  const getCancellationReasonText = (reason: CancellationReason): string => {
    const reasonMap: Record<CancellationReason, string> = {
      customer_request: 'Customer requested cancellation',
      products_unavailable: 'Some products are not available',
      payment_issue: 'Payment issue',
      collection_time_unavailable: 'Collection time no longer available',
      duplicate_order: 'Duplicate order',
      other: 'Other reason'
    }
    return reasonMap[reason] || 'Order cancelled'
  }

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Package size={32} weight="bold" className="text-primary" />
              Order Status
            </h1>
            <p className="text-muted-foreground">
              {user ? 'Track your orders and view collection details' : 'View recent orders (sign in to see all your orders)'}
            </p>
          </div>
          <Button variant="outline" onClick={onBackToShop}>
            Back to Shop
          </Button>
        </div>

        {!user && (
          <Alert className="mb-6 border-primary/30 bg-primary/5">
            <Info size={20} className="text-primary" />
            <AlertDescription className="ml-2">
              <strong>Guest Mode:</strong> Sign in to view your complete order history and track all your orders.
            </AlertDescription>
          </Alert>
        )}

        {displayOrders.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Package size={64} className="mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">No orders yet</p>
              <p className="text-sm text-muted-foreground mb-6">
                Start shopping to place your first order
              </p>
              <Button onClick={onBackToShop}>Start Shopping</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {displayOrders.map((order) => {
              const timeInfo = order.status === 'ready_to_collect' ? getTimeUntilCollection(order) : null
              
              return (
                <Card key={order.id} className={order.status === 'ready_to_collect' || order.status === 'preparing' ? 'border-primary/30' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 mb-2">
                          {getStatusIcon(order.status)}
                          Order #{order.orderNumber}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Placed {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      {getStatusBadge(order.status)}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{getStatusDescription(order.status)}</span>
                        <span className="font-medium">{getOrderProgress(order.status)}%</span>
                      </div>
                      <Progress value={getOrderProgress(order.status)} className="h-2" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {order.status === 'cancelled' && (
                      <Alert className="border-destructive bg-destructive/10">
                        <XIcon size={18} className="text-destructive" />
                        <AlertDescription className="ml-2">
                          <p className="text-sm font-semibold text-destructive mb-1">Order Cancelled</p>
                          {order.cancellationReason && (
                            <p className="text-sm text-muted-foreground">
                              <strong>Reason:</strong> {getCancellationReasonText(order.cancellationReason)}
                            </p>
                          )}
                          {order.cancellationDetails && (
                            <p className="text-sm text-muted-foreground mt-1">
                              <strong>Details:</strong> {order.cancellationDetails}
                            </p>
                          )}
                          {order.unavailableItems && order.unavailableItems.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm font-medium text-destructive">Unavailable Items:</p>
                              <ul className="text-sm text-muted-foreground list-disc list-inside mt-1">
                                {order.unavailableItems.map((item, idx) => (
                                  <li key={idx}>
                                    {item.productName} (Qty: {item.quantity}) - {item.reason}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </AlertDescription>
                      </Alert>
                    )}

                    {timeInfo && order.status === 'ready_to_collect' && (
                      <Alert className={timeInfo.isOverdue ? 'border-destructive bg-destructive/10' : timeInfo.isSoon ? 'border-warning bg-warning/10' : 'border-primary bg-primary/5'}>
                        <Clock size={18} className={timeInfo.isOverdue ? 'text-destructive' : timeInfo.isSoon ? 'text-warning' : 'text-primary'} />
                        <AlertDescription className="ml-2 text-sm font-medium">
                          {timeInfo.text}
                          {timeInfo.isOverdue && ' - Please collect as soon as possible to avoid fees'}
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                        <Calendar size={20} className="text-primary mt-0.5" weight="bold" />
                        <div>
                          <p className="text-sm font-medium mb-0.5">Collection Date</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(order.collectionDate), 'EEEE, d MMM yyyy')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                        <Clock size={20} className="text-primary mt-0.5" weight="bold" />
                        <div>
                          <p className="text-sm font-medium mb-0.5">Collection Time</p>
                          <p className="text-sm text-muted-foreground">
                            {order.collectionTime}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 bg-card border rounded-lg">
                      <MapPin size={20} className="text-primary mt-0.5" weight="bold" />
                      <div>
                        <p className="text-sm font-medium mb-1">Collection Location</p>
                        <p className="text-sm text-muted-foreground">
                          Kingshill Mart<br />
                          123 Kingshill Avenue<br />
                          London, UK
                        </p>
                      </div>
                    </div>

                    {order.customerPhone && (
                      <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                        <Phone size={20} className="text-primary mt-0.5" weight="bold" />
                        <div>
                          <p className="text-sm font-medium mb-0.5">Contact Number</p>
                          <p className="text-sm text-muted-foreground">
                            {order.customerPhone}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            We'll call if you don't arrive within 1 hour
                          </p>
                        </div>
                      </div>
                    )}

                    {order.requiresIdCheck && (
                      <Alert className="border-warning bg-warning/10">
                        <Warning size={18} className="text-warning" />
                        <AlertDescription className="ml-2 text-sm">
                          <strong>ID Required:</strong> Please bring valid photo ID (driving licence, passport, or PASS card) for age-restricted items at collection.
                        </AlertDescription>
                      </Alert>
                    )}

                    <Separator />

                    <div>
                      <p className="text-sm font-medium mb-3">Order Items ({order.items.length})</p>
                      <div className="space-y-2">
                        {order.items.map((item) => (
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
                        <span className="font-medium">{order.paymentMethod}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                        <p className="text-2xl font-bold text-primary">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>

                    {(order.status === 'ready_to_collect' || order.status === 'preparing' || order.status === 'pending') && (
                      <Alert className="border-primary/30 bg-primary/5">
                        <Info size={18} className="text-primary" />
                        <AlertDescription className="ml-2 text-sm">
                          <strong>Collection Reminder:</strong> Late collection (2+ hours) incurs a £1.00 storage fee. Orders not collected by 10:00 PM are cancelled with a £2.50 restocking fee.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
