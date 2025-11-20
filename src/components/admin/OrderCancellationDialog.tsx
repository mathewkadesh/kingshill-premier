import { useState, useMemo } from 'react'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Warning, X as XIcon } from '@phosphor-icons/react'
import { Order, CancellationReason, UnavailableItem } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'

interface OrderCancellationDialogProps {
  open: boolean
  order: Order | null
  onClose: () => void
  onConfirm: (
    orderId: string, 
    reason: CancellationReason, 
    details: string,
    unavailableItems: UnavailableItem[]
  ) => void
}

const CANCELLATION_REASONS: Array<{ value: CancellationReason; label: string; description: string }> = [
  {
    value: 'customer_request',
    label: 'Customer Request',
    description: 'Customer asked to cancel the order'
  },
  {
    value: 'products_unavailable',
    label: 'Products Not Available',
    description: 'One or more items are out of stock or unavailable'
  },
  {
    value: 'payment_issue',
    label: 'Payment Issue',
    description: 'Problem with payment processing or verification'
  },
  {
    value: 'collection_time_unavailable',
    label: 'Collection Time Unavailable',
    description: 'Selected collection time is no longer available'
  },
  {
    value: 'duplicate_order',
    label: 'Duplicate Order',
    description: 'Customer placed multiple orders by mistake'
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Other reason not listed above'
  }
]

export function OrderCancellationDialog({ 
  open, 
  order, 
  onClose, 
  onConfirm 
}: OrderCancellationDialogProps) {
  const [reason, setReason] = useState<CancellationReason>('customer_request')
  const [details, setDetails] = useState('')
  const [selectedUnavailableItems, setSelectedUnavailableItems] = useState<Set<string>>(new Set())
  const [itemReasons, setItemReasons] = useState<Record<string, string>>({})

  const handleClose = () => {
    setReason('customer_request')
    setDetails('')
    setSelectedUnavailableItems(new Set())
    setItemReasons({})
    onClose()
  }

  const handleConfirm = () => {
    if (!order) return

    const unavailableItems: UnavailableItem[] = []

    if (reason === 'products_unavailable') {
      selectedUnavailableItems.forEach(productId => {
        const item = order.items.find(i => i.product.id === productId)
        if (item) {
          unavailableItems.push({
            productId: item.product.id,
            productName: item.product.name,
            quantity: item.quantity,
            reason: itemReasons[productId] || 'Out of stock'
          })
        }
      })
    }

    onConfirm(order.id, reason, details, unavailableItems)
    handleClose()
  }

  const toggleItemSelection = (productId: string) => {
    const newSet = new Set(selectedUnavailableItems)
    if (newSet.has(productId)) {
      newSet.delete(productId)
      const newReasons = { ...itemReasons }
      delete newReasons[productId]
      setItemReasons(newReasons)
    } else {
      newSet.add(productId)
    }
    setSelectedUnavailableItems(newSet)
  }

  const updateItemReason = (productId: string, itemReason: string) => {
    setItemReasons(prev => ({
      ...prev,
      [productId]: itemReason
    }))
  }

  const recalculatedTotal = useMemo(() => {
    if (!order || reason !== 'products_unavailable') return null

    const remainingItems = order.items.filter(
      item => !selectedUnavailableItems.has(item.product.id)
    )

    if (remainingItems.length === 0) return null

    const subtotal = remainingItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )
    const vat = subtotal * 0.2
    const total = subtotal + vat

    return {
      subtotal,
      vat,
      total,
      itemCount: remainingItems.length
    }
  }, [order, reason, selectedUnavailableItems])

  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Warning size={24} className="text-destructive" />
            Cancel Order #{order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            Select a cancellation reason and provide any additional details. The customer will be notified.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-3">
            <Label>Cancellation Reason</Label>
            <RadioGroup value={reason} onValueChange={(val) => setReason(val as CancellationReason)}>
              {CANCELLATION_REASONS.map((r) => (
                <div key={r.value} className="flex items-start space-x-3 space-y-0">
                  <RadioGroupItem value={r.value} id={r.value} />
                  <div className="flex-1">
                    <Label htmlFor={r.value} className="font-medium cursor-pointer">
                      {r.label}
                    </Label>
                    <p className="text-sm text-muted-foreground">{r.description}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {reason === 'products_unavailable' && (
            <div className="space-y-3">
              <Label>Select Unavailable Products</Label>
              <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
                {order.items.map((item) => (
                  <div key={item.product.id} className="space-y-2">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id={`item-${item.product.id}`}
                        checked={selectedUnavailableItems.has(item.product.id)}
                        onCheckedChange={() => toggleItemSelection(item.product.id)}
                      />
                      <div className="flex-1">
                        <Label 
                          htmlFor={`item-${item.product.id}`} 
                          className="font-medium cursor-pointer"
                        >
                          {item.product.name}
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {item.quantity} × {formatCurrency(item.product.price)} = {formatCurrency(item.product.price * item.quantity)}
                        </p>
                        {selectedUnavailableItems.has(item.product.id) && (
                          <div className="mt-2">
                            <Textarea
                              placeholder="Why is this item unavailable? (e.g., Out of stock, Discontinued, Supplier issue)"
                              value={itemReasons[item.product.id] || ''}
                              onChange={(e) => updateItemReason(item.product.id, e.target.value)}
                              className="text-sm"
                              rows={2}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                    <Separator className="last:hidden" />
                  </div>
                ))}
              </div>

              {selectedUnavailableItems.size > 0 && (
                <>
                  {selectedUnavailableItems.size === order.items.length ? (
                    <div className="p-4 bg-destructive/10 border border-destructive rounded-lg">
                      <p className="text-sm font-medium text-destructive">
                        All items are unavailable. This order will be fully cancelled.
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
                      <p className="text-sm font-medium text-blue-900">
                        Order will be adjusted with {recalculatedTotal?.itemCount} remaining item(s)
                      </p>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Original Total:</span>
                          <span className="line-through">{formatCurrency(order.total)}</span>
                        </div>
                        <div className="flex justify-between font-semibold text-blue-900">
                          <span>New Total:</span>
                          <span>{formatCurrency(recalculatedTotal?.total || 0)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-blue-800 mt-2">
                        Note: Customer should be contacted to confirm if they want to proceed with the adjusted order or cancel completely.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <div className="space-y-3">
            <Label htmlFor="details">Additional Details (Optional)</Label>
            <Textarea
              id="details"
              placeholder="Add any additional information about the cancellation..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
            />
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-2">Customer Information</p>
            <div className="space-y-1 text-sm">
              <p><span className="text-muted-foreground">Name:</span> {order.customerName}</p>
              <p><span className="text-muted-foreground">Email:</span> {order.customerEmail}</p>
              {order.customerPhone && (
                <p><span className="text-muted-foreground">Phone:</span> {order.customerPhone}</p>
              )}
              <p><span className="text-muted-foreground">Order Total:</span> {formatCurrency(order.total)}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleClose} className="flex-1">
            Go Back
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirm}
            disabled={reason === 'products_unavailable' && selectedUnavailableItems.size === 0}
            className="flex-1"
          >
            <XIcon size={20} className="mr-2" />
            Confirm Cancellation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
