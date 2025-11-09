import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { useKV } from '@github/spark/hooks'
import { Clock, CheckCircle, Warning, Calendar } from '@phosphor-icons/react'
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
import { Order } from '@/lib/types'
import { formatCurrency, formatDateTime } from '@/lib/cart-utils'
import { useSMSNotifications } from '@/hooks/use-sms-notifications'
import { toast } from 'sonner'

export function AdminOrders() {
  const [orders, setOrders] = useKV<Order[]>('orders', [])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const { sendNotification } = useSMSNotifications()

  const sortedOrders = useMemo(() => {
    return (orders || []).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [orders])

  const pendingOrders = useMemo(() => 
    sortedOrders.filter(o => o.status === 'pending_collection'),
    [sortedOrders]
  )

  const completedOrders = useMemo(() =>
    sortedOrders.filter(o => o.status === 'collected' || o.status === 'completed'),
    [sortedOrders]
  )

  const handleMarkCollected = (orderId: string) => {
    const order = orders?.find(o => o.id === orderId)
    
    setOrders((currentOrders = []) => 
      currentOrders.map(o =>
        o.id === orderId
          ? { ...o, status: 'collected', collectedAt: new Date().toISOString() }
          : o
      )
    )
    
    if (order && order.customerPhone) {
      sendNotification(
        { ...order, status: 'collected', collectedAt: new Date().toISOString() },
        'order_collected'
      )
    }
    
    toast.success('Order marked as collected')
    setSelectedOrder(null)
  }

  const handleCancelOrder = (orderId: string) => {
    const order = orders?.find(o => o.id === orderId)
    
    setOrders((currentOrders = []) =>
      currentOrders.map(o =>
        o.id === orderId
          ? { ...o, status: 'cancelled' }
          : o
      )
    )
    
    if (order && order.customerPhone) {
      sendNotification(
        { ...order, status: 'cancelled' },
        'order_cancelled'
      )
    }
    
    toast.success('Order cancelled')
    setSelectedOrder(null)
  }

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending_collection':
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>
      case 'collected':
        return <Badge className="bg-success text-success-foreground">Collected</Badge>
      case 'completed':
        return <Badge className="bg-success text-success-foreground">Completed</Badge>
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>
    }
  }

  const OrderDetailsView = ({ order }: { order: Order }) => (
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
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium mb-1">Customer</p>
            <p className="text-sm text-muted-foreground">{order.customerName}</p>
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

        {order.status === 'pending_collection' && (
          <>
            <Separator />
            <div className="flex gap-2">
              <Button 
                onClick={() => handleMarkCollected(order.id)}
                className="flex-1"
              >
                <CheckCircle size={20} className="mr-2" />
                Mark as Collected
              </Button>
              <Button 
                variant="destructive"
                onClick={() => handleCancelOrder(order.id)}
              >
                Cancel
              </Button>
            </div>
          </>
        )}

        <Button variant="outline" onClick={() => setSelectedOrder(null)} className="w-full">
          Close
        </Button>
      </CardContent>
    </Card>
  )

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
          View and manage customer orders
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending Collection ({pendingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedOrders.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All Orders ({sortedOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          <OrdersTable 
            ordersList={pendingOrders}
            emptyMessage="No pending orders"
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
    </div>
  )
}
