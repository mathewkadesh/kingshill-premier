import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { useKV } from '@github/spark/hooks'
import { 
  Clock, 
  CheckCircle, 
  Warning, 
  Calendar,
  CookingPot,
  Package,
  X as XIcon,
  ArrowRight
} from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Order, NotificationTemplate, DEFAULT_NOTIFICATION_TEMPLATES, NotificationEventType, CancellationReason, UnavailableItem } from '@/lib/types'
import { formatCurrency, formatDateTime } from '@/lib/cart-utils'
import { toast } from 'sonner'
import { OrderCancellationDialog } from '@/components/admin/OrderCancellationDialog'

export function AdminOrders() {
  const [orders, setOrders] = useKV<Order[]>('orders', [])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [cancellationDialogOpen, setCancellationDialogOpen] = useState(false)
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null)
  const [templates] = useKV<Record<NotificationEventType, NotificationTemplate>>(
    'notification-templates',
    DEFAULT_NOTIFICATION_TEMPLATES
  )

  const sortedOrders = useMemo(() => {
    return (orders || []).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [orders])

  const pendingOrders = useMemo(() => 
    sortedOrders.filter(o => o.status === 'pending'),
    [sortedOrders]
  )

  const preparingOrders = useMemo(() => 
    sortedOrders.filter(o => o.status === 'preparing'),
    [sortedOrders]
  )

  const readyOrders = useMemo(() => 
    sortedOrders.filter(o => o.status === 'ready_to_collect'),
    [sortedOrders]
  )

  const completedOrders = useMemo(() =>
    sortedOrders.filter(o => o.status === 'collected' || o.status === 'completed'),
    [sortedOrders]
  )

  const sendNotification = (order: Order, eventType: NotificationEventType) => {
    if (!order.customerPhone) {
      toast.error('No phone number available for this customer')
      return
    }

    const template = templates?.[eventType] || DEFAULT_NOTIFICATION_TEMPLATES[eventType]
    
    let message = template.smsTemplate
      .replace(/\{\{customerName\}\}/g, order.customerName)
      .replace(/\{\{orderNumber\}\}/g, order.orderNumber)
      .replace(/\{\{collectionDate\}\}/g, format(new Date(order.collectionDate), 'd MMMM yyyy'))
      .replace(/\{\{collectionTime\}\}/g, order.collectionTime)
      .replace(/\{\{total\}\}/g, order.total.toFixed(2))

    if (eventType === 'order_cancelled' && order.cancellationReason) {
      const reasonText = getCancellationReasonText(order.cancellationReason)
      message = message.replace(/\{\{cancellationReason\}\}/g, `Reason: ${reasonText}. `)
      
      if (order.unavailableItems && order.unavailableItems.length > 0) {
        const itemsList = order.unavailableItems
          .map(item => `${item.productName} (${item.quantity})`)
          .join(', ')
        message = message.replace(/\{\{unavailableProducts\}\}/g, `Unavailable items: ${itemsList}. `)
      } else {
        message = message.replace(/\{\{unavailableProducts\}\}/g, '')
      }
      
      if (order.cancellationDetails) {
        message += ` ${order.cancellationDetails}`
      }
    } else {
      message = message.replace(/\{\{cancellationReason\}\}/g, '')
      message = message.replace(/\{\{unavailableProducts\}\}/g, '')
    }

    toast.success(`SMS sent to ${order.customerPhone}`, {
      description: message.substring(0, 100) + '...'
    })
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

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    if (newStatus === 'cancelled') {
      const order = orders?.find(o => o.id === orderId)
      if (order) {
        setOrderToCancel(order)
        setCancellationDialogOpen(true)
      }
      return
    }

    const order = orders?.find(o => o.id === orderId)
    
    setOrders((currentOrders = []) => 
      currentOrders.map(o =>
        o.id === orderId
          ? { 
              ...o, 
              status: newStatus,
              ...(newStatus === 'collected' ? { collectedAt: new Date().toISOString() } : {})
            }
          : o
      )
    )

    if (order) {
      let eventType: NotificationEventType | null = null
      let successMessage = ''

      switch (newStatus) {
        case 'preparing':
          eventType = 'order_preparing'
          successMessage = 'Order marked as preparing'
          break
        case 'ready_to_collect':
          eventType = 'order_ready'
          successMessage = 'Order marked as ready to collect'
          break
        case 'collected':
          eventType = 'order_collected'
          successMessage = 'Order marked as collected'
          break
      }

      if (eventType) {
        sendNotification(order, eventType)
      }
      
      toast.success(successMessage)
    }
    
    setSelectedOrder(null)
  }

  const handleCancelOrder = (
    orderId: string,
    reason: CancellationReason,
    details: string,
    unavailableItems: UnavailableItem[]
  ) => {
    const order = orders?.find(o => o.id === orderId)

    setOrders((currentOrders = []) =>
      currentOrders.map(o =>
        o.id === orderId
          ? {
              ...o,
              status: 'cancelled' as const,
              cancellationReason: reason,
              cancellationDetails: details,
              unavailableItems: unavailableItems.length > 0 ? unavailableItems : undefined
            }
          : o
      )
    )

    if (order) {
      const updatedOrder = {
        ...order,
        cancellationReason: reason,
        cancellationDetails: details,
        unavailableItems: unavailableItems.length > 0 ? unavailableItems : undefined
      }
      sendNotification(updatedOrder, 'order_cancelled')
      toast.success('Order cancelled and customer notified')
    }

    setSelectedOrder(null)
    setCancellationDialogOpen(false)
    setOrderToCancel(null)
  }

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-blue-500 text-white">New Order</Badge>
      case 'preparing':
        return <Badge className="bg-yellow-500 text-white">Preparing</Badge>
      case 'ready_to_collect':
        return <Badge className="bg-green-500 text-white">Ready</Badge>
      case 'collected':
        return <Badge className="bg-purple-500 text-white">Collected</Badge>
      case 'completed':
        return <Badge className="bg-success text-success-foreground">Completed</Badge>
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>
    }
  }

  const getNextActions = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return [
          { status: 'preparing' as const, label: 'Start Preparing', icon: CookingPot, variant: 'default' as const },
          { status: 'cancelled' as const, label: 'Cancel', icon: XIcon, variant: 'destructive' as const }
        ]
      case 'preparing':
        return [
          { status: 'ready_to_collect' as const, label: 'Mark as Ready', icon: Package, variant: 'default' as const },
          { status: 'cancelled' as const, label: 'Cancel', icon: XIcon, variant: 'destructive' as const }
        ]
      case 'ready_to_collect':
        return [
          { status: 'collected' as const, label: 'Mark as Collected', icon: CheckCircle, variant: 'default' as const },
          { status: 'cancelled' as const, label: 'Cancel', icon: XIcon, variant: 'destructive' as const }
        ]
      default:
        return []
    }
  }

  const OrderDetailsView = ({ order }: { order: Order }) => {
    const nextActions = getNextActions(order.status)

    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Order #{order.orderNumber}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Placed {formatDateTime(order.createdAt)}
              </p>
            </div>
            {getStatusBadge(order.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {(order.status === 'pending' || order.status === 'preparing' || order.status === 'ready_to_collect') && (
            <Card className="bg-muted border-2 border-primary">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-3">Order Progress</p>
                <div className="flex items-center gap-2 text-sm">
                  <div className={`flex items-center gap-2 ${order.status === 'pending' ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                    <Clock size={16} />
                    <span>Pending</span>
                  </div>
                  <ArrowRight size={16} className="text-muted-foreground" />
                  <div className={`flex items-center gap-2 ${order.status === 'preparing' ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                    <CookingPot size={16} />
                    <span>Preparing</span>
                  </div>
                  <ArrowRight size={16} className="text-muted-foreground" />
                  <div className={`flex items-center gap-2 ${order.status === 'ready_to_collect' ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                    <Package size={16} />
                    <span>Ready</span>
                  </div>
                  <ArrowRight size={16} className="text-muted-foreground" />
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle size={16} />
                    <span>Collected</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium mb-1">Customer</p>
              <p className="text-sm text-muted-foreground">{order.customerName}</p>
              <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
              {order.customerPhone && (
                <p className="text-sm text-muted-foreground">📞 {order.customerPhone}</p>
              )}
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Payment</p>
              <p className="text-sm text-muted-foreground">{order.paymentMethod}</p>
              <p className="text-sm font-semibold text-primary mt-1">
                {formatCurrency(order.total)}
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Calendar size={20} className="text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">Collection Date</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(order.collectionDate), 'd MMMM yyyy')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock size={20} className="text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">Collection Time</p>
                <p className="text-sm text-muted-foreground">{order.collectionTime}</p>
              </div>
            </div>
          </div>

          {order.requiresIdCheck && (
            <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning rounded-lg">
              <Warning size={20} className="text-warning flex-shrink-0" />
              <p className="text-sm font-medium text-warning-foreground">
                ID CHECK REQUIRED - Contains age-restricted items
              </p>
            </div>
          )}

          {order.status === 'cancelled' && (
            <div className="p-4 bg-destructive/10 border border-destructive rounded-lg space-y-2">
              <div className="flex items-start gap-2">
                <XIcon size={20} className="text-destructive flex-shrink-0 mt-0.5" />
                <div className="flex-1">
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
                </div>
              </div>
            </div>
          )}

          <Separator />

          <div>
            <p className="text-sm font-medium mb-3">Order Items</p>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="flex-1">
                    {item.product.name} 
                    {item.product.isAgeRestricted && (
                      <Badge className="ml-2 text-xs bg-warning text-warning-foreground">18+</Badge>
                    )}
                    <span className="text-muted-foreground"> x {item.quantity}</span>
                  </span>
                  <span className="font-medium">
                    {formatCurrency(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <Separator className="my-2" />
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">VAT</span>
                <span>{formatCurrency(order.vat)}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {nextActions.length > 0 && (
            <>
              <Separator />
              <div className="flex flex-wrap gap-2">
                {nextActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <Button 
                      key={action.status}
                      onClick={() => handleStatusChange(order.id, action.status)}
                      variant={action.variant}
                      className="flex-1 min-w-[140px]"
                    >
                      <Icon size={20} className="mr-2" />
                      {action.label}
                    </Button>
                  )
                })}
              </div>
            </>
          )}

          <Button variant="outline" onClick={() => setSelectedOrder(null)} className="w-full">
            Close
          </Button>
        </CardContent>
      </Card>
    )
  }

  const OrdersTable = ({ ordersList, emptyMessage }: { ordersList: Order[]; emptyMessage: string }) => {
    if (ordersList.length === 0) {
      return (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <p className="text-muted-foreground">{emptyMessage}</p>
          </CardContent>
        </Card>
      )
    }

    return (
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Collection</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ordersList.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.orderNumber}</TableCell>
                <TableCell>
                  <div>
                    <p className="text-sm font-medium">{order.customerName}</p>
                    <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p>{format(new Date(order.collectionDate), 'd MMM')}</p>
                    <p className="text-muted-foreground">{order.collectionTime}</p>
                  </div>
                </TableCell>
                <TableCell>
                  {order.items.length} item{order.items.length > 1 ? 's' : ''}
                  {order.requiresIdCheck && (
                    <Warning size={16} className="inline ml-2 text-warning" />
                  )}
                </TableCell>
                <TableCell className="font-semibold">
                  {formatCurrency(order.total)}
                </TableCell>
                <TableCell>{getStatusBadge(order.status)}</TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedOrder(order)}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    )
  }

  if (selectedOrder) {
    return <OrderDetailsView order={selectedOrder} />
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Orders Management</h2>
        <p className="text-muted-foreground">
          View and manage customer orders through their lifecycle
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="pending">
            Pending ({pendingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="preparing">
            Preparing ({preparingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="ready">
            Ready ({readyOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedOrders.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All ({sortedOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          <OrdersTable 
            ordersList={pendingOrders}
            emptyMessage="No pending orders"
          />
        </TabsContent>

        <TabsContent value="preparing" className="mt-6">
          <OrdersTable 
            ordersList={preparingOrders}
            emptyMessage="No orders being prepared"
          />
        </TabsContent>

        <TabsContent value="ready" className="mt-6">
          <OrdersTable 
            ordersList={readyOrders}
            emptyMessage="No orders ready for collection"
          />
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <OrdersTable
            ordersList={completedOrders}
            emptyMessage="No completed orders yet"
          />
        </TabsContent>

        <TabsContent value="all" className="mt-6">
          <OrdersTable
            ordersList={sortedOrders}
            emptyMessage="No orders yet"
          />
        </TabsContent>
      </Tabs>

      <OrderCancellationDialog
        open={cancellationDialogOpen}
        order={orderToCancel}
        onClose={() => {
          setCancellationDialogOpen(false)
          setOrderToCancel(null)
        }}
        onConfirm={handleCancelOrder}
      />
    </div>
  )
}
