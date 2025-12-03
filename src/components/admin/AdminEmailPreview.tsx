import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Info } from '@phosphor-icons/react'
import { Order } from '@/lib/types'
import { OrderConfirmationEmail } from '@/components/OrderConfirmationEmail'

export function AdminEmailPreview() {
  const [orders] = useKV<Order[]>('orders', [])
  const [selectedOrderId, setSelectedOrderId] = useState<string>('')

  const recentOrders = (orders || [])
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 20)

  const selectedOrder = recentOrders.find(o => o.id === selectedOrderId)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Email Preview</h2>
        <p className="text-muted-foreground">
          Preview confirmation emails sent to customers after order placement
        </p>
      </div>

      <Alert className="bg-primary/5 border-primary/20">
        <Info size={20} className="text-primary" />
        <AlertDescription className="ml-2">
          <strong>Note:</strong> This is a preview of the confirmation email template. In a production environment, 
          these emails would be automatically sent to customers within 1 minute of order placement.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Select Order to Preview</CardTitle>
          <CardDescription>
            Choose from recent orders to see the confirmation email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">Recent Orders</label>
              <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an order to preview" />
                </SelectTrigger>
                <SelectContent>
                  {recentOrders.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No orders yet. Place an order to see preview.
                    </div>
                  ) : (
                    recentOrders.map((order) => (
                      <SelectItem key={order.id} value={order.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold">{order.orderNumber}</span>
                          <span className="text-muted-foreground">•</span>
                          <span>{order.customerName}</span>
                          <span className="text-muted-foreground">•</span>
                          <Badge variant={
                            order.status === 'pending' ? 'default' :
                            order.status === 'collected' ? 'default' :
                            'secondary'
                          } className="text-xs">
                            {order.status}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedOrder && (
            <div className="mt-4 p-3 bg-muted/50 rounded-lg">
              <p className="text-sm">
                <strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.customerEmail || 'No email'})
              </p>
              <p className="text-sm mt-1">
                <strong>Phone:</strong> {selectedOrder.customerPhone}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {!selectedOrder && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Select an order above to preview its confirmation email</p>
          </CardContent>
        </Card>
      )}

      {selectedOrder && (
        <>
          <Separator />
          
          <div>
            <div className="mb-4">
              <h3 className="text-xl font-semibold mb-2">Email Preview</h3>
              <p className="text-sm text-muted-foreground">
                This is how the confirmation email appears to customers (optimized for mobile viewing)
              </p>
            </div>

            <div className="border-2 border-dashed border-border rounded-lg p-4 bg-muted/20">
              <div className="bg-white shadow-xl rounded-lg overflow-hidden max-w-2xl mx-auto">
                <OrderConfirmationEmail order={selectedOrder} />
              </div>
            </div>
          </div>

          <Alert>
            <Info size={20} />
            <AlertDescription className="ml-2">
              <strong>Email Delivery:</strong> In production, this email would be sent to{' '}
              <strong>{selectedOrder.customerEmail || 'the customer'}</strong> within 1 minute of order placement.
              The email includes all order details, collection information, and Google Maps link for easy navigation.
            </AlertDescription>
          </Alert>
        </>
      )}
    </div>
  )
}
