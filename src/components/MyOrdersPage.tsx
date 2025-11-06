import { useMemo } from 'react'
import { format } from 'date-fns'
import { useKV } from '@github/spark/hooks'
import { Package, Clock, CheckCircle, XCircle, Calendar, Warning } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAuth } from '@/hooks/use-auth'
import { Order } from '@/lib/types'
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

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending_collection':
        return <Clock size={20} className="text-warning" />
      case 'collected':
        return <CheckCircle size={20} className="text-success" />
      case 'completed':
        return <CheckCircle size={20} className="text-success" />
      case 'cancelled':
        return <XCircle size={20} className="text-destructive" />
    }
  }

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending_collection':
        return <Badge className="bg-warning text-warning-foreground">Pending Collection</Badge>
      case 'collected':
        return <Badge className="bg-success text-success-foreground">Collected</Badge>
      case 'completed':
        return <Badge className="bg-success text-success-foreground">Completed</Badge>
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>
    }
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-12 max-w-2xl">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-lg mb-4">Please sign in to view your orders</p>
            <Button onClick={onBackToShop}>Back to Shop</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Orders</h1>
            <p className="text-muted-foreground">
              View and track your order history
            </p>
          </div>
          <Button variant="outline" onClick={onBackToShop}>
            Back to Shop
          </Button>
        </div>

        {myOrders.length === 0 ? (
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
            {myOrders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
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
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Calendar size={20} className="text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Collection Date</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(order.collectionDate), 'd MMM yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock size={20} className="text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Collection Time</p>
                        <p className="text-sm text-muted-foreground">
                          {order.collectionTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  {order.requiresIdCheck && (
                    <Alert className="border-warning bg-warning/10">
                      <Warning size={18} className="text-warning" />
                      <AlertDescription className="ml-2 text-sm">
                        ID verification required at collection
                      </AlertDescription>
                    </Alert>
                  )}

                  <Separator />

                  <div>
                    <p className="text-sm font-medium mb-3">Order Items</p>
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.product.id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {item.product.name} x {item.quantity}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(item.product.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Payment: </span>
                      <span className="font-medium">{order.paymentMethod}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Total Paid</p>
                      <p className="text-xl font-bold text-primary">
                        {formatCurrency(order.total)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
