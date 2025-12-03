import { useState, useEffect, useMemo, useRef } from 'react'
import { format, addDays, setHours, setMinutes, isAfter, isBefore, startOfDay } from 'date-fns'
import { Calendar, Clock, CreditCard, Warning, AppleLogo, CheckCircle, Plus, CaretLeft, CaretRight, Info, Tag, X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCart } from '@/hooks/use-cart'
import { useAuth } from '@/hooks/use-auth'
import { useKV } from '@github/spark/hooks'
import { formatCurrency, generateOrderNumber, generateId, hasAgeRestrictedItems, validateCoupon } from '@/lib/cart-utils'
import { Order, Product, Coupon } from '@/lib/types'
import { useSMSNotifications } from '@/hooks/use-sms-notifications'
import { toast } from 'sonner'

interface CheckoutPageProps {
  onComplete: () => void
  onBack: () => void
}

const TIME_SLOTS = [
  '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30', '22:00'
]

const MAX_ORDERS_PER_SLOT = 10

export function CheckoutPage({ onComplete, onBack }: CheckoutPageProps) {
  const { cart, items, clearCart, addItem, appliedCoupon, setAppliedCoupon } = useCart()
  const { user, isAuthenticated } = useAuth()
  const { sendNotification } = useSMSNotifications()
  const [orders, setOrders] = useKV<Order[]>('orders', [])
  const [allProducts] = useKV<Product[]>('products', [])
  const [allCoupons, setAllCoupons] = useKV<Coupon[]>('coupons', [])

  const [step, setStep] = useState<'collection' | 'payment' | 'confirmation'>('collection')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<'apple-pay' | 'saved-card' | 'new-card'>('apple-pay')
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null)
  const [slotCounts, setSlotCounts] = useState<Record<string, number>>({})
  const [couponCode, setCouponCode] = useState('')
  const [couponError, setCouponError] = useState<string | null>(null)
  
  const [guestInfo, setGuestInfo] = useState({
    name: '',
    phone: ''
  })
  
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  })

  const requiresIdCheck = hasAgeRestrictedItems(items)

  const suggestedProducts = useMemo(() => {
    const cartProductIds = new Set(items.map(item => item.product.id))
    const cartCategories = new Set(items.map(item => item.product.category))
    
    const available = (allProducts || []).filter(p => 
      p.isActive && 
      p.stock > 0 && 
      !cartProductIds.has(p.id) &&
      (cartCategories.has(p.category) || p.category === 'soft_drinks' || p.category === 'groceries')
    )
    
    return available.sort(() => 0.5 - Math.random()).slice(0, 10)
  }, [items, allProducts])

  const chocolateProducts = useMemo(() => {
    const cartProductIds = new Set(items.map(item => item.product.id))
    
    const chocolates = (allProducts || []).filter(p => 
      p.isActive && 
      p.stock > 0 && 
      !cartProductIds.has(p.id) &&
      (p.tags?.includes('chocolate') || p.name.toLowerCase().includes('chocolate') || p.tags?.includes('sweets'))
    )
    
    return chocolates.slice(0, 5)
  }, [items, allProducts])

  const availableDates = useMemo(() => {
    const dates: Array<{ value: string; label: string }> = []
    for (let i = 0; i <= 14; i++) {
      const date = addDays(new Date(), i)
      dates.push({
        value: format(date, 'yyyy-MM-dd'),
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : format(date, 'EEE, d MMM')
      })
    }
    return dates
  }, [])

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  
  const scrollSuggestions = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    calculateSlotCounts()
  }, [orders, selectedDate])

  const calculateSlotCounts = () => {
    const targetDate = format(selectedDate, 'yyyy-MM-dd')
    const counts: Record<string, number> = {}
    
    TIME_SLOTS.forEach(slot => {
      const count = (orders || []).filter(
        order => order.collectionDate === targetDate && order.collectionTime === slot
      ).length
      counts[slot] = count
    })
    
    setSlotCounts(counts)
  }

  const isTimeSlotAvailable = (time: string) => {
    const slotCount = slotCounts[time] || 0
    if (slotCount >= MAX_ORDERS_PER_SLOT) return false
    
    const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
    if (!isToday) return true
    
    const now = new Date()
    const [hours, minutes] = time.split(':').map(Number)
    const slotTime = setMinutes(setHours(new Date(), hours), minutes)
    
    return isAfter(slotTime, now)
  }

  const availableTimeSlots = TIME_SLOTS.filter(isTimeSlotAvailable)

  const handleContinueToPayment = () => {
    if (!selectedTime) {
      toast.error('Please select a collection time')
      return
    }
    setStep('payment')
  }

  const handleApplyCoupon = () => {
    const trimmedCode = couponCode.trim().toUpperCase()
    
    if (!trimmedCode) {
      setCouponError('Please enter a coupon code')
      return
    }

    const coupon = (allCoupons || []).find(c => c.code.toUpperCase() === trimmedCode)
    
    if (!coupon) {
      setCouponError('Invalid coupon code')
      return
    }

    const validation = validateCoupon(coupon, items, cart.subtotal)
    
    if (!validation.valid) {
      setCouponError(validation.message || 'Coupon is not valid')
      return
    }

    setAppliedCoupon(coupon)
    setCouponCode('')
    setCouponError(null)
    toast.success(`Coupon "${coupon.code}" applied successfully!`)
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponError(null)
    toast.success('Coupon removed')
  }

  const handleProcessPayment = () => {
    if (!isAuthenticated && (!guestInfo.name || !guestInfo.phone)) {
      toast.error('Please provide your name and contact number')
      return
    }

    if (!isAuthenticated && guestInfo.phone) {
      const phoneRegex = /^(\+44|0)[0-9]{10}$/
      const cleanPhone = guestInfo.phone.replace(/\s/g, '')
      if (!phoneRegex.test(cleanPhone)) {
        toast.error('Please enter a valid UK phone number')
        return
      }
    }

    if (!agreedToTerms) {
      toast.error('Please agree to the collection terms and conditions')
      return
    }

    if (paymentMethod === 'new-card') {
      if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
        toast.error('Please fill in all card details')
        return
      }
      if (cardDetails.number.replace(/\s/g, '').length !== 16) {
        toast.error('Please enter a valid 16-digit card number')
        return
      }
      if (cardDetails.cvv.length !== 3) {
        toast.error('Please enter a valid 3-digit CVV')
        return
      }
    }

    const order: Order = {
      id: generateId(),
      orderNumber: generateOrderNumber(),
      customerId: user?.id,
      customerEmail: isAuthenticated && user ? user.email : '',
      customerName: isAuthenticated && user ? user.name : guestInfo.name,
      customerPhone: isAuthenticated && user?.phone ? user.phone : guestInfo.phone,
      items: items,
      subtotal: cart.subtotal,
      vat: cart.vat,
      total: cart.total,
      status: 'pending',
      collectionDate: format(selectedDate, 'yyyy-MM-dd'),
      collectionTime: selectedTime,
      paymentMethod: paymentMethod === 'apple-pay' ? 'Apple Pay' : `Card ending ${cardDetails.number.slice(-4) || '****'}`,
      hasAgeRestricted: requiresIdCheck,
      requiresIdCheck: requiresIdCheck,
      createdAt: new Date().toISOString()
    }

    if (appliedCoupon) {
      setAllCoupons((current = []) => 
        current.map(c => 
          c.id === appliedCoupon.id 
            ? { ...c, timesUsed: c.timesUsed + 1 } 
            : c
        )
      )
    }

    setOrders((currentOrders = []) => [...currentOrders, order])
    setCompletedOrder(order)
    clearCart()
    setStep('confirmation')
    
    if (order.customerPhone) {
      sendNotification(order, 'order_placed')
    }
    
    toast.success('Order placed successfully!')
  }

  const handleFinish = () => {
    onComplete()
  }

  if (items.length === 0 && step !== 'confirmation') {
    return (
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-lg mb-4">Your basket is empty</p>
            <Button onClick={onBack}>Continue Shopping</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === 'confirmation' && completedOrder) {
    return (
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-12 max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center">
                <CheckCircle size={40} weight="fill" className="text-success" />
              </div>
            </div>
            <CardTitle className="text-2xl">Order Confirmed!</CardTitle>
            <CardDescription>
              Your order is confirmed and will be ready for collection. We'll call you if there are any issues.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-4 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Order Number</p>
              <p className="text-2xl font-bold text-primary">{completedOrder.orderNumber}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar size={24} className="text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Collection Date</p>
                  <p className="font-medium">{format(new Date(completedOrder.collectionDate), 'EEEE, d MMMM yyyy')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={24} className="text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Collection Time</p>
                  <p className="font-medium">{completedOrder.collectionTime}</p>
                </div>
              </div>
            </div>

            <Alert className="bg-primary/10 border-primary/30">
              <Info size={20} className="text-primary" />
              <AlertDescription className="ml-2">
                <strong>Important:</strong> Please arrive during your collection time slot. 
                If you don't arrive within 1 hour, we'll call you at {completedOrder.customerPhone || 'your registered number'}.
              </AlertDescription>
            </Alert>

            {requiresIdCheck && (
              <Alert className="border-warning bg-warning/10">
                <Warning size={20} className="text-warning" />
                <AlertDescription className="ml-2">
                  <strong>ID Required:</strong> Your order contains age-restricted items. 
                  Please bring a valid photo ID (driving licence, passport, or PASS card) for verification at collection.
                </AlertDescription>
              </Alert>
            )}

            <Separator />

            <div className="space-y-2">
              <h3 className="font-semibold">Order Summary</h3>
              {completedOrder.items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span>{item.product.name} x {item.quantity}</span>
                  <span>{formatCurrency(item.product.price * item.quantity)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total Paid</span>
                <span className="text-primary">{formatCurrency(completedOrder.total)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                VAT included in prices
              </p>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg text-sm space-y-2">
              <p className="font-medium">Collection Address:</p>
              <p>Kingshill Mart</p>
              <p>123 Kingshill Avenue</p>
              <p>London, UK</p>
            </div>

            <div className="bg-warning/10 border border-warning/30 p-4 rounded-lg text-sm space-y-2">
              <p className="font-semibold text-foreground flex items-center gap-2">
                <Clock size={16} className="text-warning" />
                Collection Reminders:
              </p>
              <ul className="space-y-1 text-muted-foreground ml-6">
                <li>• Late collection (2+ hours): £1.00 storage fee</li>
                <li>• Not collected by closing: £2.50 restocking fee</li>
                {requiresIdCheck && <li>• Valid photo ID required for age-restricted items</li>}
              </ul>
            </div>

            <Button onClick={handleFinish} className="w-full" size="lg">
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-muted-foreground">
            {step === 'collection' ? 'Choose your collection time' : 'Complete your payment'}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {step === 'collection' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar size={24} />
                      Collection Time
                    </CardTitle>
                    <CardDescription>
                      Choose when you'd like to collect your order (4:00 PM - 10:00 PM daily)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label className="mb-2 block">Select Date</Label>
                      <Select 
                        value={format(selectedDate, 'yyyy-MM-dd')} 
                        onValueChange={(value) => setSelectedDate(new Date(value))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose a date" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableDates.map((date) => (
                            <SelectItem key={date.value} value={date.value}>
                              {date.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-3 block">
                        Select Time Slot (4PM - 10PM)
                      </Label>
                      <p className="text-sm text-muted-foreground mb-3">
                        Maximum 10 orders per time slot. Slots remaining shown below.
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {TIME_SLOTS.map((time) => {
                          const slotCount = slotCounts[time] || 0
                          const remaining = MAX_ORDERS_PER_SLOT - slotCount
                          const isAvailable = isTimeSlotAvailable(time)
                          const isFull = slotCount >= MAX_ORDERS_PER_SLOT
                          
                          return (
                            <div key={time} className="relative">
                              <Button
                                variant={selectedTime === time ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => isAvailable && setSelectedTime(time)}
                                disabled={!isAvailable}
                                className="font-mono w-full"
                              >
                                {time}
                              </Button>
                              {isAvailable && remaining <= 3 && (
                                <Badge 
                                  variant={remaining === 0 ? 'destructive' : 'secondary'} 
                                  className="absolute -top-2 -right-2 text-xs px-1 py-0"
                                >
                                  {remaining}
                                </Badge>
                              )}
                              {isFull && (
                                <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-muted-foreground bg-muted/50 rounded">
                                  Full
                                </span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {selectedTime && (
                      <Card className="bg-primary/5 border-primary/20">
                        <CardContent className="pt-6">
                          <div className="text-center space-y-2">
                            <p className="text-sm text-muted-foreground font-medium">Your Collection Time</p>
                            <div className="space-y-1">
                              <p className="text-3xl font-bold text-primary">
                                {format(selectedDate, 'EEEE, d MMMM')}
                              </p>
                              <p className="text-4xl font-bold text-foreground">
                                {selectedTime}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {requiresIdCheck && (
                      <Alert className="border-warning bg-warning/10">
                        <Warning size={20} className="text-warning" />
                        <AlertDescription className="ml-2">
                          Your basket contains age-restricted items. 
                          Valid photo ID will be required at collection.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button variant="outline" onClick={onBack}>
                    Back to Basket
                  </Button>
                  <Button onClick={handleContinueToPayment} className="flex-1">
                    Continue to Payment
                  </Button>
                </div>
              </>
            )}

            {step === 'payment' && (
              <>
                {suggestedProducts.length > 0 && (
                  <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                      <CardTitle className="text-lg">Frequently Bought Together</CardTitle>
                      <CardDescription>
                        Complete your order with these popular additions
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="relative">
                        <div 
                          ref={scrollContainerRef}
                          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory"
                          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                        >
                          {suggestedProducts.map((product) => (
                            <div 
                              key={product.id} 
                              className="bg-card rounded-lg border p-3 space-y-2 flex-shrink-0 snap-start"
                              style={{ width: 'calc(20% - 12px)', minWidth: '140px' }}
                            >
                              <div className="aspect-square bg-muted rounded-md flex items-center justify-center overflow-hidden">
                                {product.imageUrl ? (
                                  <img 
                                    src={product.imageUrl} 
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-3xl">🛒</span>
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium text-sm leading-tight mb-1 line-clamp-2">
                                  {product.name}
                                </h4>
                                <p className="text-sm font-bold text-primary">
                                  {formatCurrency(product.price)}
                                </p>
                              </div>
                              <Button 
                                size="sm" 
                                className="w-full"
                                onClick={() => {
                                  addItem(product, 1)
                                  toast.success(`Added ${product.name} to basket`)
                                }}
                              >
                                <Plus size={16} className="mr-1" />
                                Add
                              </Button>
                            </div>
                          ))}
                        </div>
                        
                        {suggestedProducts.length > 5 && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 h-10 w-10 rounded-full shadow-lg bg-background border-2 z-10"
                              onClick={() => scrollSuggestions('left')}
                            >
                              <CaretLeft size={20} weight="bold" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 h-10 w-10 rounded-full shadow-lg bg-background border-2 z-10"
                              onClick={() => scrollSuggestions('right')}
                            >
                              <CaretRight size={20} weight="bold" />
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {chocolateProducts.length > 0 && (
                  <Card className="border-accent/20 bg-accent/5">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        🍫 Sweet Treats
                      </CardTitle>
                      <CardDescription>
                        Add some chocolates to satisfy your cravings
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-3 overflow-x-auto scrollbar-hide">
                        {chocolateProducts.map((product) => (
                          <div 
                            key={product.id} 
                            className="bg-card rounded-lg border p-3 space-y-2 flex-shrink-0"
                            style={{ width: 'calc(20% - 12px)', minWidth: '140px' }}
                          >
                            <div className="aspect-square bg-muted rounded-md flex items-center justify-center overflow-hidden">
                              {product.imageUrl ? (
                                <img 
                                  src={product.imageUrl} 
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-3xl">🍫</span>
                              )}
                            </div>
                            <div>
                              <h4 className="font-medium text-sm leading-tight mb-1 line-clamp-2">
                                {product.name}
                              </h4>
                              <p className="text-sm font-bold text-primary">
                                {formatCurrency(product.price)}
                              </p>
                            </div>
                            <Button 
                              size="sm" 
                              className="w-full"
                              onClick={() => {
                                addItem(product, 1)
                                toast.success(`Added ${product.name} to basket`)
                              }}
                            >
                              <Plus size={16} className="mr-1" />
                              Add
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Tag size={24} />
                      Promo Code
                    </CardTitle>
                    <CardDescription>
                      Have a coupon code? Apply it here for discounts
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {appliedCoupon ? (
                      <div className="p-4 bg-success/10 border border-success/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Tag size={20} className="text-success" weight="fill" />
                            <span className="font-semibold text-success">Coupon Applied</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleRemoveCoupon}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          >
                            <X size={18} />
                          </Button>
                        </div>
                        <div className="space-y-1">
                          <p className="font-mono font-bold text-lg">{appliedCoupon.code}</p>
                          <p className="text-sm text-muted-foreground">{appliedCoupon.description}</p>
                          <p className="text-sm font-semibold text-success">
                            Saving: {formatCurrency(cart.discounts?.find(d => d.type === 'coupon')?.discountAmount || 0)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChange={(e) => {
                              setCouponCode(e.target.value.toUpperCase())
                              setCouponError(null)
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                handleApplyCoupon()
                              }
                            }}
                            className="uppercase font-mono"
                          />
                          <Button onClick={handleApplyCoupon} variant="secondary">
                            Apply
                          </Button>
                        </div>
                        {couponError && (
                          <Alert variant="destructive" className="py-2">
                            <AlertDescription className="text-sm">
                              {couponError}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard size={24} />
                      Payment Method
                    </CardTitle>
                    <CardDescription>
                      Select how you'd like to pay
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!isAuthenticated && (
                      <div className="space-y-3 p-4 bg-muted rounded-lg">
                        <Label>Guest Checkout - Contact Information</Label>
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={guestInfo.name}
                            onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-md border"
                            required
                          />
                          <input
                            type="tel"
                            placeholder="Contact Number (e.g., 07123456789)"
                            value={guestInfo.phone}
                            onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })}
                            className="w-full px-3 py-2 rounded-md border"
                            required
                          />
                          <p className="text-xs text-muted-foreground">
                            We'll call you if there are any issues with your order or if you don't arrive within the pickup window.
                          </p>
                        </div>
                      </div>
                    )}

                    <RadioGroup value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
                      <Card className={paymentMethod === 'apple-pay' ? 'border-primary' : ''}>
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="apple-pay" id="apple-pay" />
                            <Label htmlFor="apple-pay" className="flex items-center gap-2 cursor-pointer flex-1">
                              <AppleLogo size={24} weight="fill" />
                              <span>Apple Pay</span>
                            </Label>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className={paymentMethod === 'new-card' ? 'border-primary' : ''}>
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="new-card" id="new-card" />
                            <Label htmlFor="new-card" className="flex items-center gap-2 cursor-pointer flex-1">
                              <CreditCard size={24} />
                              <span>Debit/Credit Card</span>
                            </Label>
                          </div>
                        </CardContent>
                      </Card>
                    </RadioGroup>

                    {paymentMethod === 'new-card' && (
                      <div className="space-y-4 p-6 border rounded-lg bg-card">
                        <div className="space-y-2">
                          <Label htmlFor="card-number">Card Number</Label>
                          <Input
                            id="card-number"
                            placeholder="1234 5678 9012 3456"
                            value={cardDetails.number}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\s/g, '').replace(/\D/g, '')
                              const formatted = value.match(/.{1,4}/g)?.join(' ') || value
                              setCardDetails({ ...cardDetails, number: formatted })
                            }}
                            maxLength={19}
                            className="font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="card-name">Cardholder Name</Label>
                          <Input
                            id="card-name"
                            placeholder="JOHN SMITH"
                            value={cardDetails.name}
                            onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value.toUpperCase() })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="card-expiry">Expiry Date</Label>
                            <Input
                              id="card-expiry"
                              placeholder="MM/YY"
                              value={cardDetails.expiry}
                              onChange={(e) => {
                                let value = e.target.value.replace(/\D/g, '')
                                if (value.length >= 2) {
                                  value = value.slice(0, 2) + '/' + value.slice(2, 4)
                                }
                                setCardDetails({ ...cardDetails, expiry: value })
                              }}
                              maxLength={5}
                              className="font-mono"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="card-cvv">CVV</Label>
                            <Input
                              id="card-cvv"
                              placeholder="123"
                              type="password"
                              value={cardDetails.cvv}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '')
                                setCardDetails({ ...cardDetails, cvv: value })
                              }}
                              maxLength={3}
                              className="font-mono"
                            />
                          </div>
                        </div>
                        <Alert className="bg-muted/50">
                          <AlertDescription className="text-sm">
                            <strong>Demo Mode:</strong> This is a demonstration. No real payment will be processed.
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Info size={20} />
                      Click & Collect Terms
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3 text-sm">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-foreground">Collection Requirements:</h4>
                        <ul className="space-y-1 text-muted-foreground ml-4">
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>You must collect your order within your selected 30-minute time slot</span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>Valid photo ID is <strong className="text-foreground">required</strong> for all orders containing age-restricted items (alcohol, cigarettes, vapes)</span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>Accepted ID: UK driving licence, passport, or PASS-accredited ID card</span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>Please bring your order number for quick collection</span>
                          </li>
                        </ul>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <h4 className="font-semibold text-foreground">Late Collection Policy:</h4>
                        <ul className="space-y-1 text-muted-foreground ml-4">
                          <li className="flex gap-2">
                            <span className="text-warning">•</span>
                            <span>If you don't arrive within 1 hour of your collection time, we will call you to confirm</span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-warning">•</span>
                            <span>Orders not collected within 2 hours will incur a <strong className="text-foreground">£1.00 storage fee</strong></span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-destructive">•</span>
                            <span>Orders not collected by store closing (10:00 PM) will be cancelled with a <strong className="text-foreground">£2.50 restocking fee</strong> deducted from your refund</span>
                          </li>
                        </ul>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <h4 className="font-semibold text-foreground">Important Notes:</h4>
                        <ul className="space-y-1 text-muted-foreground ml-4">
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>We reserve the right to refuse age-restricted sales if adequate ID is not provided</span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>Chilled and frozen items must be collected within the designated time slot to ensure quality</span>
                          </li>
                          <li className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>If an item is unavailable, we'll contact you for a suitable substitution or refund</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                      <Checkbox 
                        id="terms" 
                        checked={agreedToTerms}
                        onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                      />
                      <Label 
                        htmlFor="terms" 
                        className="text-sm font-normal cursor-pointer leading-relaxed"
                      >
                        I have read and agree to the Click & Collect terms and conditions, including ID requirements for age-restricted items and late collection fees
                      </Label>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button variant="outline" onClick={() => setStep('collection')}>
                    Back
                  </Button>
                  <Button onClick={handleProcessPayment} className="flex-1" size="lg" disabled={!agreedToTerms}>
                    Complete Order - {formatCurrency(cart.total)}
                  </Button>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription className="text-xs">
                  All prices include VAT • No hidden fees
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex justify-between text-sm group">
                      <span className="flex-1 text-muted-foreground group-hover:text-foreground transition-colors">
                        {item.product.name} <span className="font-semibold">×{item.quantity}</span>
                      </span>
                      <span className="font-medium">{formatCurrency(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <Separator />
                {cart.discounts && cart.discounts.length > 0 ? (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                      </div>
                      {cart.discounts.map((discount) => (
                        <div key={discount.id} className="flex justify-between text-sm">
                          <span className="flex items-center gap-1.5 text-success">
                            <Tag size={14} weight="fill" />
                            <span className="font-medium">{discount.name}</span>
                          </span>
                          <span className="font-semibold text-success">-{formatCurrency(discount.discountAmount)}</span>
                        </div>
                      ))}
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-primary">{formatCurrency(cart.total)}</span>
                    </div>
                    <div className="bg-success/10 border border-success/30 px-3 py-2 rounded-md">
                      <p className="text-xs font-bold text-success">
                        💰 You're saving {formatCurrency(cart.discounts.reduce((sum, d) => sum + d.discountAmount, 0))}!
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(cart.total)}</span>
                  </div>
                )}
                <div className="bg-muted/50 px-3 py-2 rounded-md">
                  <p className="text-xs text-muted-foreground">
                    ✓ VAT included • ✓ No service fees • ✓ No hidden charges
                  </p>
                </div>

                {selectedTime && (
                  <>
                    <Separator />
                    <div className="text-sm space-y-1">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock size={16} />
                        <span>Collection: {format(selectedDate, 'd MMM yyyy')} at {selectedTime}</span>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
