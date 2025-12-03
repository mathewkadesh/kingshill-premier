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

  const [step, setStep] = useState<'collection' | 'review' | 'payment' | 'confirmation'>('collection')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<'apple-pay' | 'saved-card' | 'new-card'>('apple-pay')
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null)
  const [slotCounts, setSlotCounts] = useState<Record<string, number>>({})
  const [couponCode, setCouponCode] = useState('')
  const [couponError, setCouponError] = useState<string | null>(null)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  
  const [guestInfo, setGuestInfo] = useState({
    name: '',
    phone: '',
    email: ''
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

  const validateCollectionStep = () => {
    const errors: Record<string, string> = {}
    
    if (!selectedTime) {
      errors.time = 'Please select a collection time slot'
      toast.error('Please select a collection time slot')
    }
    
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleContinueToReview = () => {
    if (!validateCollectionStep()) {
      return
    }
    setStep('review')
  }

  const validateGuestInfo = () => {
    const errors: Record<string, string> = {}
    
    if (!guestInfo.name.trim()) {
      errors.name = 'Please enter your full name'
    }
    
    if (!guestInfo.phone.trim()) {
      errors.phone = 'Please enter your contact number'
    } else {
      const phoneRegex = /^(\+44|0)[0-9]{10}$/
      const cleanPhone = guestInfo.phone.replace(/\s/g, '')
      if (!phoneRegex.test(cleanPhone)) {
        errors.phone = 'Please enter a valid UK phone number (e.g., 07123456789)'
      }
    }
    
    if (guestInfo.email && guestInfo.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(guestInfo.email)) {
        errors.email = 'Please enter a valid email address'
      }
    }
    
    setValidationErrors(errors)
    return errors
  }

  const validateCardDetails = () => {
    const errors: Record<string, string> = {}
    
    if (!cardDetails.number) {
      errors.cardNumber = 'Please enter your card number'
    } else if (cardDetails.number.replace(/\s/g, '').length !== 16) {
      errors.cardNumber = 'Please enter a valid 16-digit card number'
    }
    
    if (!cardDetails.name.trim()) {
      errors.cardName = 'Please enter the cardholder name'
    }
    
    if (!cardDetails.expiry) {
      errors.cardExpiry = 'Please enter the expiry date'
    } else if (!/^\d{2}\/\d{2}$/.test(cardDetails.expiry)) {
      errors.cardExpiry = 'Please use MM/YY format'
    }
    
    if (!cardDetails.cvv) {
      errors.cardCVV = 'Please enter the CVV'
    } else if (cardDetails.cvv.length !== 3) {
      errors.cardCVV = 'CVV must be 3 digits'
    }
    
    setValidationErrors(errors)
    return errors
  }

  const handleContinueToPayment = () => {
    if (!agreedToTerms) {
      toast.error('Please agree to the collection terms and conditions')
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

  const handleProcessPayment = async () => {
    if (!isAuthenticated) {
      const guestErrors = validateGuestInfo()
      if (Object.keys(guestErrors).length > 0) {
        toast.error('Please fill in all required contact information')
        return
      }
    }

    if (paymentMethod === 'new-card') {
      const cardErrors = validateCardDetails()
      if (Object.keys(cardErrors).length > 0) {
        toast.error('Please check your card details and try again')
        return
      }
    }

    setIsProcessingPayment(true)
    setPaymentError(null)

    try {
      await new Promise(resolve => setTimeout(resolve, 1500))

      const simulatePaymentFailure = Math.random() < 0.05

      if (simulatePaymentFailure) {
        throw new Error('PAYMENT_DECLINED')
      }

      const order: Order = {
        id: generateId(),
        orderNumber: generateOrderNumber(),
        customerId: user?.id,
        customerEmail: isAuthenticated && user ? user.email : guestInfo.email,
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
    } catch (error: any) {
      let errorMessage = 'Payment failed. Please try again.'

      if (error.message === 'PAYMENT_DECLINED') {
        errorMessage = 'Your payment was declined. Please check your card details or try a different payment method.'
      } else if (error.message === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'Insufficient funds. Please use a different payment method.'
      } else if (error.message === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your connection and try again.'
      }

      setPaymentError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsProcessingPayment(false)
    }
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
              Your order is confirmed and will be ready for collection. We've sent you a confirmation text message.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-4 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Order Number</p>
              <p className="text-2xl font-bold text-primary">{completedOrder.orderNumber}</p>
              <p className="text-xs text-muted-foreground mt-2">Keep this number for order lookup</p>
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

            <Separator />

            <div className="bg-muted/50 p-4 rounded-lg text-sm space-y-3">
              <p className="font-semibold text-base">📍 Collection Location</p>
              <div>
                <p className="font-medium">Kingshill Mart</p>
                <p>123 Kingshill Avenue</p>
                <p>Nailsworth, Stroud</p>
                <p>GL6 0AA, United Kingdom</p>
              </div>
              <a 
                href="https://www.google.com/maps/search/?api=1&query=123+Kingshill+Avenue+Nailsworth+Stroud+GL6+0AA+UK" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block text-primary hover:underline font-medium"
              >
                📱 Open in Google Maps →
              </a>
            </div>

            <div className="bg-accent/50 p-4 rounded-lg text-sm space-y-3">
              <p className="font-semibold text-base flex items-center gap-2">
                🎒 What to Bring
              </p>
              <ul className="space-y-1.5 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Your order number: <strong className="text-foreground">{completedOrder.orderNumber}</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>This confirmation (email or text message)</span>
                </li>
                {requiresIdCheck && (
                  <li className="flex items-start gap-2">
                    <span className="text-warning mt-0.5">⚠</span>
                    <span><strong className="text-foreground">Valid photo ID</strong> (driving licence, passport, or PASS card) - required for age-restricted items</span>
                  </li>
                )}
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Your phone (in case we need to call you)</span>
                </li>
              </ul>
            </div>

            <div className="bg-warning/10 border border-warning/30 p-4 rounded-lg text-sm space-y-2">
              <p className="font-semibold text-foreground flex items-center gap-2">
                <Clock size={16} className="text-warning" />
                Collection Reminders:
              </p>
              <ul className="space-y-1 text-muted-foreground ml-6">
                <li>• Late collection (2+ hours): £1.00 storage fee</li>
                <li>• Not collected by closing (10 PM): £2.50 restocking fee</li>
                {requiresIdCheck && <li>• Valid photo ID required for age-restricted items</li>}
              </ul>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p>Need help? Call us at <a href="tel:+441453123456" className="text-primary hover:underline font-medium">+44 1453 123 456</a></p>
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
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
              <CaretLeft size={24} />
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-1">Checkout</h1>
              <div className="flex items-center gap-2">
                <Badge variant={step === 'collection' ? 'default' : 'secondary'} className="text-xs">
                  1. Collection Time
                </Badge>
                <Badge variant={step === 'review' ? 'default' : 'secondary'} className="text-xs">
                  2. Review Order
                </Badge>
                <Badge variant={step === 'payment' ? 'default' : 'secondary'} className="text-xs">
                  3. Payment
                </Badge>
              </div>
            </div>
          </div>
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
                    <Alert className="bg-primary/5 border-primary/20">
                      <Info size={20} className="text-primary" />
                      <AlertDescription className="ml-2">
                        <strong>Collection Hours:</strong> 4:00 PM - 10:00 PM daily. 
                        Select a convenient 30-minute time slot for your order pickup.
                      </AlertDescription>
                    </Alert>

                    <div>
                      <Label className="mb-2 block font-semibold">Select Date</Label>
                      <p className="text-sm text-muted-foreground mb-3">
                        Choose when you'd like to collect your order (up to 14 days in advance)
                      </p>
                      <Select 
                        value={format(selectedDate, 'yyyy-MM-dd')} 
                        onValueChange={(value) => {
                          setSelectedDate(new Date(value))
                          setSelectedTime('')
                        }}
                      >
                        <SelectTrigger className="w-full h-12 text-base">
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
                        Select Time Slot
                      </Label>
                      <p className="text-sm text-muted-foreground mb-4">
                        Choose your preferred collection time. Each slot can accommodate up to 10 orders.
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {TIME_SLOTS.map((time) => {
                          const slotCount = slotCounts[time] || 0
                          const remaining = MAX_ORDERS_PER_SLOT - slotCount
                          const isAvailable = isTimeSlotAvailable(time)
                          const isFull = slotCount >= MAX_ORDERS_PER_SLOT
                          
                          const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
                          const isPast = isToday && (() => {
                            const now = new Date()
                            const [hours, minutes] = time.split(':').map(Number)
                            const slotTime = setMinutes(setHours(new Date(), hours), minutes)
                            return isBefore(slotTime, now)
                          })()
                          
                          return (
                            <div key={time} className="relative">
                              <Button
                                variant={selectedTime === time ? 'default' : 'outline'}
                                size="lg"
                                onClick={() => isAvailable && setSelectedTime(time)}
                                disabled={!isAvailable}
                                className={`font-mono w-full h-14 text-base ${
                                  selectedTime === time ? 'ring-2 ring-primary ring-offset-2' : ''
                                } ${
                                  !isAvailable ? 'opacity-40' : ''
                                }`}
                              >
                                <div className="flex flex-col items-center">
                                  <span className="font-semibold">{time}</span>
                                  {isAvailable && remaining <= 3 && (
                                    <span className="text-xs mt-0.5 opacity-80">
                                      {remaining} left
                                    </span>
                                  )}
                                  {isFull && (
                                    <span className="text-xs mt-0.5">Full</span>
                                  )}
                                  {isPast && !isFull && (
                                    <span className="text-xs mt-0.5">Past</span>
                                  )}
                                </div>
                              </Button>
                            </div>
                          )
                        })}
                      </div>
                      {!selectedTime && validationErrors.time && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-3">
                          <Warning size={14} />
                          {validationErrors.time}
                        </p>
                      )}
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
                  <Button variant="outline" onClick={onBack} className="w-32">
                    <CaretLeft size={16} className="mr-2" />
                    Back
                  </Button>
                  <Button onClick={handleContinueToReview} className="flex-1" size="lg">
                    Continue to Review
                  </Button>
                </div>
              </>
            )}

            {step === 'review' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle size={24} className="text-primary" />
                      Review Your Order
                    </CardTitle>
                    <CardDescription>
                      Please check all details before proceeding to payment
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Clock size={20} className="text-primary" />
                          Collection Details
                        </h3>
                        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <p className="text-sm text-muted-foreground">Collection Date</p>
                              <p className="text-lg font-semibold">
                                {format(selectedDate, 'EEEE, d MMMM yyyy')}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setStep('collection')}
                            >
                              Edit
                            </Button>
                          </div>
                          <Separator />
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <p className="text-sm text-muted-foreground">Collection Time</p>
                              <p className="text-2xl font-bold text-primary">{selectedTime}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h3 className="font-semibold mb-3">Order Items</h3>
                        <div className="space-y-3">
                          {items.map((item) => (
                            <div
                              key={item.product.id}
                              className="flex items-center gap-4 p-3 border rounded-lg bg-card"
                            >
                              <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center flex-shrink-0 overflow-hidden">
                                {item.product.imageUrl ? (
                                  <img
                                    src={item.product.imageUrl}
                                    alt={item.product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-2xl">🛒</span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium truncate">{item.product.name}</h4>
                                <p className="text-sm text-muted-foreground">
                                  Quantity: {item.quantity}
                                </p>
                                {item.product.isAgeRestricted && (
                                  <Badge variant="secondary" className="mt-1 text-xs">
                                    <Warning size={12} className="mr-1" />
                                    18+ ID Required
                                  </Badge>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">
                                  {formatCurrency(item.product.price * item.quantity)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {formatCurrency(item.product.price)} each
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h3 className="font-semibold mb-3">Order Total</h3>
                        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                          </div>
                          {cart.discounts && cart.discounts.length > 0 && (
                            <>
                              {cart.discounts.map((discount) => (
                                <div key={discount.id} className="flex justify-between text-sm">
                                  <span className="flex items-center gap-1.5 text-success">
                                    <Tag size={14} weight="fill" />
                                    <span>{discount.name}</span>
                                  </span>
                                  <span className="font-semibold text-success">
                                    -{formatCurrency(discount.discountAmount)}
                                  </span>
                                </div>
                              ))}
                            </>
                          )}
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">VAT (included)</span>
                            <span className="font-medium">{formatCurrency(cart.vat)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between text-xl font-bold">
                            <span>Total</span>
                            <span className="text-primary">{formatCurrency(cart.total)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {requiresIdCheck && (
                      <Alert className="border-warning bg-warning/10">
                        <Warning size={20} className="text-warning" />
                        <AlertDescription className="ml-2">
                          <strong>ID Required:</strong> Your order contains age-restricted items. 
                          Valid photo ID will be required at collection.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Info size={20} />
                      Collection Terms & Conditions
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

                    <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg border-2 border-primary/20">
                      <Checkbox 
                        id="terms" 
                        checked={agreedToTerms}
                        onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                        className="mt-1"
                      />
                      <Label 
                        htmlFor="terms" 
                        className="text-sm font-medium cursor-pointer leading-relaxed"
                      >
                        I have read and agree to the Click & Collect terms and conditions, including ID requirements for age-restricted items and late collection fees
                      </Label>
                    </div>

                    {!agreedToTerms && (
                      <Alert variant="destructive" className="py-2">
                        <AlertDescription className="text-sm">
                          You must agree to the terms and conditions to proceed
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button variant="outline" onClick={() => setStep('collection')} className="w-32">
                    <CaretLeft size={16} className="mr-2" />
                    Back
                  </Button>
                  <Button 
                    onClick={handleContinueToPayment} 
                    className="flex-1" 
                    size="lg"
                    disabled={!agreedToTerms}
                  >
                    Continue to Payment
                  </Button>
                </div>
              </>
            )}

            {step === 'payment' && (
              <>
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Order Ready for Payment</CardTitle>
                    <CardDescription>
                      Collecting on {format(selectedDate, 'EEEE, d MMMM')} at {selectedTime}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                        <p className="text-3xl font-bold text-primary">{formatCurrency(cart.total)}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {items.length} {items.length === 1 ? 'item' : 'items'} • VAT included
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setStep('review')}
                      >
                        Review Order
                      </Button>
                    </div>
                  </CardContent>
                </Card>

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
                      Select how you'd like to pay - your payment is secure
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert className="bg-success/5 border-success/20">
                      <CheckCircle size={18} className="text-success" />
                      <AlertDescription className="ml-2 text-sm">
                        <strong>Secure Payment:</strong> Your card details are encrypted and never stored on our servers
                      </AlertDescription>
                    </Alert>
                    {!isAuthenticated && (
                      <div className="space-y-3 p-4 bg-muted rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          <Info size={18} className="text-primary" />
                          <Label className="font-semibold">Guest Checkout - Contact Information</Label>
                        </div>
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <Label htmlFor="guest-name">
                              Full Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="guest-name"
                              type="text"
                              placeholder="John Smith"
                              value={guestInfo.name}
                              onChange={(e) => {
                                setGuestInfo({ ...guestInfo, name: e.target.value })
                                setValidationErrors({ ...validationErrors, name: '' })
                              }}
                              className={validationErrors.name ? 'border-destructive' : ''}
                            />
                            {validationErrors.name && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <Warning size={12} />
                                {validationErrors.name}
                              </p>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="guest-phone">
                              Contact Number <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="guest-phone"
                              type="tel"
                              placeholder="07123 456789"
                              value={guestInfo.phone}
                              onChange={(e) => {
                                setGuestInfo({ ...guestInfo, phone: e.target.value })
                                setValidationErrors({ ...validationErrors, phone: '' })
                              }}
                              className={validationErrors.phone ? 'border-destructive' : ''}
                            />
                            {validationErrors.phone && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <Warning size={12} />
                                {validationErrors.phone}
                              </p>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="guest-email">
                              Email (optional)
                            </Label>
                            <Input
                              id="guest-email"
                              type="email"
                              placeholder="john@example.com"
                              value={guestInfo.email}
                              onChange={(e) => {
                                setGuestInfo({ ...guestInfo, email: e.target.value })
                                setValidationErrors({ ...validationErrors, email: '' })
                              }}
                              className={validationErrors.email ? 'border-destructive' : ''}
                            />
                            {validationErrors.email && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <Warning size={12} />
                                {validationErrors.email}
                              </p>
                            )}
                          </div>
                          <Alert className="py-2">
                            <AlertDescription className="text-xs">
                              We'll call you if there are any issues with your order or if you don't arrive within the pickup window.
                            </AlertDescription>
                          </Alert>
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
                      <div className="space-y-4 p-6 border-2 rounded-lg bg-card">
                        <div className="space-y-2">
                          <Label htmlFor="card-number">
                            Card Number <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="card-number"
                            placeholder="1234 5678 9012 3456"
                            value={cardDetails.number}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\s/g, '').replace(/\D/g, '')
                              const formatted = value.match(/.{1,4}/g)?.join(' ') || value
                              setCardDetails({ ...cardDetails, number: formatted })
                              setValidationErrors({ ...validationErrors, cardNumber: '' })
                            }}
                            maxLength={19}
                            className={`font-mono ${validationErrors.cardNumber ? 'border-destructive' : ''}`}
                          />
                          {validationErrors.cardNumber && (
                            <p className="text-xs text-destructive flex items-center gap-1">
                              <Warning size={12} />
                              {validationErrors.cardNumber}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="card-name">
                            Cardholder Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="card-name"
                            placeholder="JOHN SMITH"
                            value={cardDetails.name}
                            onChange={(e) => {
                              setCardDetails({ ...cardDetails, name: e.target.value.toUpperCase() })
                              setValidationErrors({ ...validationErrors, cardName: '' })
                            }}
                            className={validationErrors.cardName ? 'border-destructive' : ''}
                          />
                          {validationErrors.cardName && (
                            <p className="text-xs text-destructive flex items-center gap-1">
                              <Warning size={12} />
                              {validationErrors.cardName}
                            </p>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="card-expiry">
                              Expiry Date <span className="text-destructive">*</span>
                            </Label>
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
                                setValidationErrors({ ...validationErrors, cardExpiry: '' })
                              }}
                              maxLength={5}
                              className={`font-mono ${validationErrors.cardExpiry ? 'border-destructive' : ''}`}
                            />
                            {validationErrors.cardExpiry && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <Warning size={12} />
                                {validationErrors.cardExpiry}
                              </p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="card-cvv">
                              CVV <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="card-cvv"
                              placeholder="123"
                              type="password"
                              value={cardDetails.cvv}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '')
                                setCardDetails({ ...cardDetails, cvv: value })
                                setValidationErrors({ ...validationErrors, cardCVV: '' })
                              }}
                              maxLength={3}
                              className={`font-mono ${validationErrors.cardCVV ? 'border-destructive' : ''}`}
                            />
                            {validationErrors.cardCVV && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <Warning size={12} />
                                {validationErrors.cardCVV}
                              </p>
                            )}
                          </div>
                        </div>
                        <Alert className="bg-muted/50">
                          <AlertDescription className="text-sm flex items-center gap-2">
                            <Info size={16} className="flex-shrink-0" />
                            <span><strong>Demo Mode:</strong> This is a demonstration. No real payment will be processed.</span>
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {paymentError && (
                  <Alert variant="destructive">
                    <Warning size={20} />
                    <AlertDescription className="ml-2">
                      <strong>Payment Failed:</strong> {paymentError}
                      <p className="mt-2 text-sm">
                        Please try again or use a different payment method. Your order has not been placed.
                      </p>
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setStep('review')
                      setPaymentError(null)
                    }} 
                    className="w-32"
                    disabled={isProcessingPayment}
                  >
                    <CaretLeft size={16} className="mr-2" />
                    Back
                  </Button>
                  <Button 
                    onClick={handleProcessPayment} 
                    className="flex-1" 
                    size="lg"
                    disabled={isProcessingPayment}
                  >
                    {isProcessingPayment ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard size={20} className="mr-2" />
                        Complete Order - {formatCurrency(cart.total)}
                      </>
                    )}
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
