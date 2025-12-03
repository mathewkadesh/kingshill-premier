import { format } from 'date-fns'
import { Calendar, Clock, MapPin, Warning, Phone, Envelope } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Order } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'

interface OrderConfirmationEmailProps {
  order: Order
}

export function OrderConfirmationEmail({ order }: OrderConfirmationEmailProps) {
  return (
    <div className="max-w-2xl mx-auto bg-white p-8 font-sans text-foreground">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-2xl">🛒</span>
          </div>
          <h1 className="text-2xl font-bold text-primary">Kingshill Mart</h1>
        </div>
        <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">✓</span>
        </div>
        <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
        <p className="text-muted-foreground">
          Thank you for your order. We'll have it ready for collection.
        </p>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="bg-muted p-4 rounded-lg text-center mb-6">
            <p className="text-sm text-muted-foreground mb-1">Order Number</p>
            <p className="text-2xl font-bold text-primary">{order.orderNumber}</p>
            <p className="text-xs text-muted-foreground mt-2">Keep this number for reference</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar size={24} className="text-primary mt-1" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Collection Date</p>
                <p className="font-semibold text-lg">
                  {format(new Date(order.collectionDate), 'EEEE, d MMMM yyyy')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock size={24} className="text-primary mt-1" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Collection Time</p>
                <p className="font-semibold text-lg">{order.collectionTime}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin size={24} className="text-primary mt-1" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Collection Location</p>
                <p className="font-semibold">Kingshill Mart</p>
                <p className="text-sm">123 Kingshill Avenue</p>
                <p className="text-sm">Nailsworth, Stroud</p>
                <p className="text-sm">GL6 0AA, United Kingdom</p>
                <a 
                  href="https://www.google.com/maps/search/?api=1&query=123+Kingshill+Avenue+Nailsworth+Stroud+GL6+0AA+UK"
                  className="text-primary text-sm font-medium inline-block mt-2 hover:underline"
                >
                  📍 Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {order.requiresIdCheck && (
        <Card className="mb-6 border-warning bg-warning/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Warning size={24} className="text-warning mt-1" />
              <div>
                <p className="font-bold text-foreground mb-2">ID Required at Collection</p>
                <p className="text-sm text-muted-foreground">
                  Your order contains age-restricted items. Please bring a valid photo ID 
                  (driving licence, passport, or PASS card) for age verification.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader>
          <h3 className="font-bold text-lg">What to Bring</h3>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">✓</span>
              <span>Your order number: <strong>{order.orderNumber}</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">✓</span>
              <span>This confirmation email or text message</span>
            </li>
            {order.requiresIdCheck && (
              <li className="flex items-start gap-2">
                <span className="text-warning mt-1">⚠</span>
                <span><strong>Valid photo ID</strong> (driving licence, passport, or PASS card)</span>
              </li>
            )}
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">✓</span>
              <span>Your phone in case we need to reach you</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <h3 className="font-bold text-lg">Order Summary</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold">{formatCurrency(item.product.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">VAT (included)</span>
              <span>{formatCurrency(order.vat)}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total Paid</span>
              <span className="text-primary">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6 bg-warning/10 border-warning/30">
        <CardHeader>
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Clock size={20} className="text-warning" />
            Important Collection Information
          </h3>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-2">
              <span className="text-warning">•</span>
              <span>Please arrive during your scheduled collection time</span>
            </li>
            <li className="flex gap-2">
              <span className="text-warning">•</span>
              <span>If you don't arrive within 1 hour, we'll call you at {order.customerPhone}</span>
            </li>
            <li className="flex gap-2">
              <span className="text-warning">•</span>
              <span>Late collection (2+ hours): £1.00 storage fee applies</span>
            </li>
            <li className="flex gap-2">
              <span className="text-destructive">•</span>
              <span>Not collected by closing (10 PM): £2.50 restocking fee and order may be cancelled</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card className="mb-8 bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <h3 className="font-bold mb-3">Need Help?</h3>
          <div className="space-y-2">
            <a 
              href="tel:+441453123456"
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <Phone size={18} weight="bold" />
              <span>Store: +44 1453 123 456</span>
            </a>
            <a 
              href="tel:+447700900123"
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <Phone size={18} weight="bold" />
              <span>Manager: +44 7700 900 123</span>
            </a>
            <a 
              href="mailto:hello@kingshillmart.co.uk"
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <Envelope size={18} weight="bold" />
              <span>hello@kingshillmart.co.uk</span>
            </a>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Having trouble finding us or running late? Give us a call and we'll help you out!
          </p>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground border-t pt-6">
        <p className="mb-2">Thank you for shopping with Kingshill Mart!</p>
        <p>
          You can view your order status anytime at our website by entering your order number.
        </p>
        <p className="mt-4">
          &copy; {new Date().getFullYear()} Kingshill Mart. All rights reserved.
        </p>
      </div>
    </div>
  )
}
