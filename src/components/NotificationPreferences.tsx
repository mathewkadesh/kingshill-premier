import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { useAuth } from '@/hooks/use-auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Bell, 
  ChatCircleDots, 
  EnvelopeSimple, 
  Tag,
  Moon,
  CheckCircle,
  Warning,
  ArrowLeft
} from '@phosphor-icons/react'
import { CustomerNotificationPreferences, DEFAULT_NOTIFICATION_PREFERENCES } from '@/lib/types'
import { toast } from 'sonner'

interface NotificationPreferencesProps {
  onBack: () => void
}

export function NotificationPreferences({ onBack }: NotificationPreferencesProps) {
  const { user } = useAuth()
  const [allPreferences] = useKV<Record<string, CustomerNotificationPreferences>>('customer-notification-preferences', {})
  
  const [preferences, setPreferences] = useState<CustomerNotificationPreferences>(() => {
    if (user && allPreferences && allPreferences[user.id]) {
      return allPreferences[user.id]
    }
    return {
      userId: user?.id || '',
      ...DEFAULT_NOTIFICATION_PREFERENCES
    }
  })
  
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (user && allPreferences && allPreferences[user.id]) {
      setPreferences(allPreferences[user.id])
      setHasChanges(false)
    }
  }, [user, allPreferences])

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Warning size={48} className="text-warning mb-4" />
            <h3 className="text-xl font-semibold mb-2">Sign In Required</h3>
            <p className="text-muted-foreground text-center mb-6">
              Please sign in to manage your notification preferences
            </p>
            <Button onClick={onBack}>Back to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const updatePreferences = (updates: Partial<CustomerNotificationPreferences>) => {
    setPreferences(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }))
    setHasChanges(true)
  }

  const savePreferences = async () => {
    try {
      const updatedPreferences = {
        ...(allPreferences || {}),
        [user.id]: preferences
      }
      
      await window.spark.kv.set('customer-notification-preferences', updatedPreferences)

      setHasChanges(false)
      toast.success('Notification preferences saved successfully!')
    } catch (error) {
      toast.error('Failed to save preferences. Please try again.')
      console.error('Save preferences error:', error)
    }
  }

  const resetToDefaults = () => {
    setPreferences({
      userId: user.id,
      ...DEFAULT_NOTIFICATION_PREFERENCES
    })
    setHasChanges(true)
    toast.info('Preferences reset to defaults')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Notification Preferences</h1>
            <p className="text-muted-foreground mt-1">
              Customize how and when you receive updates
            </p>
          </div>
        </div>
        
        {hasChanges && (
          <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning">
            Unsaved Changes
          </Badge>
        )}
      </div>

      <Tabs defaultValue="order-updates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="order-updates">
            <Bell size={18} className="mr-2" />
            Order Updates
          </TabsTrigger>
          <TabsTrigger value="marketing">
            <Tag size={18} className="mr-2" />
            Marketing
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Moon size={18} className="mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="order-updates" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ChatCircleDots size={24} className="text-primary" />
                <div>
                  <CardTitle>SMS Notifications</CardTitle>
                  <CardDescription>
                    Receive text messages for order updates
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sms-order-placed">Order Placed</Label>
                  <p className="text-sm text-muted-foreground">
                    Confirmation when order is successfully placed
                  </p>
                </div>
                <Switch
                  id="sms-order-placed"
                  checked={preferences.smsNotifications.orderPlaced}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      smsNotifications: {
                        ...preferences.smsNotifications,
                        orderPlaced: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sms-order-preparing">Order Being Prepared</Label>
                  <p className="text-sm text-muted-foreground">
                    Alert when your order is being prepared
                  </p>
                </div>
                <Switch
                  id="sms-order-preparing"
                  checked={preferences.smsNotifications.orderPreparing}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      smsNotifications: {
                        ...preferences.smsNotifications,
                        orderPreparing: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sms-order-ready">Order Ready to Collect</Label>
                  <p className="text-sm text-muted-foreground">
                    Notification when order is ready for pickup
                  </p>
                </div>
                <Switch
                  id="sms-order-ready"
                  checked={preferences.smsNotifications.orderReady}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      smsNotifications: {
                        ...preferences.smsNotifications,
                        orderReady: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sms-order-collected">Order Collected</Label>
                  <p className="text-sm text-muted-foreground">
                    Thank you message after collection
                  </p>
                </div>
                <Switch
                  id="sms-order-collected"
                  checked={preferences.smsNotifications.orderCollected}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      smsNotifications: {
                        ...preferences.smsNotifications,
                        orderCollected: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sms-order-cancelled">Order Cancelled</Label>
                  <p className="text-sm text-muted-foreground">
                    Alert when an order is cancelled
                  </p>
                </div>
                <Switch
                  id="sms-order-cancelled"
                  checked={preferences.smsNotifications.orderCancelled}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      smsNotifications: {
                        ...preferences.smsNotifications,
                        orderCancelled: checked
                      }
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <EnvelopeSimple size={24} className="text-primary" />
                <div>
                  <CardTitle>Email Notifications</CardTitle>
                  <CardDescription>
                    Receive detailed emails for order updates
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-order-placed">Order Placed</Label>
                  <p className="text-sm text-muted-foreground">
                    Detailed confirmation email with order summary
                  </p>
                </div>
                <Switch
                  id="email-order-placed"
                  checked={preferences.emailNotifications.orderPlaced}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      emailNotifications: {
                        ...preferences.emailNotifications,
                        orderPlaced: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-order-preparing">Order Being Prepared</Label>
                  <p className="text-sm text-muted-foreground">
                    Update email when preparation starts
                  </p>
                </div>
                <Switch
                  id="email-order-preparing"
                  checked={preferences.emailNotifications.orderPreparing}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      emailNotifications: {
                        ...preferences.emailNotifications,
                        orderPreparing: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-order-ready">Order Ready to Collect</Label>
                  <p className="text-sm text-muted-foreground">
                    Email with collection details and instructions
                  </p>
                </div>
                <Switch
                  id="email-order-ready"
                  checked={preferences.emailNotifications.orderReady}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      emailNotifications: {
                        ...preferences.emailNotifications,
                        orderReady: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-order-collected">Order Collected</Label>
                  <p className="text-sm text-muted-foreground">
                    Thank you email after successful collection
                  </p>
                </div>
                <Switch
                  id="email-order-collected"
                  checked={preferences.emailNotifications.orderCollected}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      emailNotifications: {
                        ...preferences.emailNotifications,
                        orderCollected: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-order-cancelled">Order Cancelled</Label>
                  <p className="text-sm text-muted-foreground">
                    Detailed cancellation email with reason
                  </p>
                </div>
                <Switch
                  id="email-order-cancelled"
                  checked={preferences.emailNotifications.orderCancelled}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      emailNotifications: {
                        ...preferences.emailNotifications,
                        orderCancelled: checked
                      }
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Marketing & Promotions</CardTitle>
              <CardDescription>
                Stay updated with special offers, new products, and exclusive deals
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-sms-promotions">SMS Promotions</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive promotional offers via text message
                  </p>
                </div>
                <Switch
                  id="marketing-sms-promotions"
                  checked={preferences.marketing.smsPromotions}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      marketing: {
                        ...preferences.marketing,
                        smsPromotions: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-email-promotions">Email Promotions</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive promotional offers via email
                  </p>
                </div>
                <Switch
                  id="marketing-email-promotions"
                  checked={preferences.marketing.emailPromotions}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      marketing: {
                        ...preferences.marketing,
                        emailPromotions: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-new-products">New Product Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Be the first to know about new arrivals
                  </p>
                </div>
                <Switch
                  id="marketing-new-products"
                  checked={preferences.marketing.newProducts}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      marketing: {
                        ...preferences.marketing,
                        newProducts: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-special-offers">Special Offers</Label>
                  <p className="text-sm text-muted-foreground">
                    Exclusive deals and limited-time offers
                  </p>
                </div>
                <Switch
                  id="marketing-special-offers"
                  checked={preferences.marketing.specialOffers}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      marketing: {
                        ...preferences.marketing,
                        specialOffers: checked
                      }
                    })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-weekly-deals">Weekly Deals Digest</Label>
                  <p className="text-sm text-muted-foreground">
                    Curated selection of weekly discounts
                  </p>
                </div>
                <Switch
                  id="marketing-weekly-deals"
                  checked={preferences.marketing.weeklyDeals}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      marketing: {
                        ...preferences.marketing,
                        weeklyDeals: checked
                      }
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Contact Preferences</CardTitle>
              <CardDescription>
                Choose your preferred method of communication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="preferred-contact">Preferred Contact Method</Label>
                <Select
                  value={preferences.preferences.preferredContactMethod}
                  onValueChange={(value: 'sms' | 'email' | 'both') =>
                    updatePreferences({
                      preferences: {
                        ...preferences.preferences,
                        preferredContactMethod: value
                      }
                    })
                  }
                >
                  <SelectTrigger id="preferred-contact">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sms">SMS Only</SelectItem>
                    <SelectItem value="email">Email Only</SelectItem>
                    <SelectItem value="both">Both SMS & Email</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  This preference helps us prioritize how we reach you
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Moon size={24} className="text-primary" />
                <div>
                  <CardTitle>Quiet Hours</CardTitle>
                  <CardDescription>
                    Limit notifications during specific hours
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="quiet-hours-enabled">Enable Quiet Hours</Label>
                  <p className="text-sm text-muted-foreground">
                    No non-urgent notifications during set hours
                  </p>
                </div>
                <Switch
                  id="quiet-hours-enabled"
                  checked={preferences.preferences.quietHoursEnabled}
                  onCheckedChange={(checked) =>
                    updatePreferences({
                      preferences: {
                        ...preferences.preferences,
                        quietHoursEnabled: checked
                      }
                    })
                  }
                />
              </div>

              {preferences.preferences.quietHoursEnabled && (
                <>
                  <Separator />
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="quiet-start">Start Time</Label>
                      <Select
                        value={preferences.preferences.quietHoursStart}
                        onValueChange={(value) =>
                          updatePreferences({
                            preferences: {
                              ...preferences.preferences,
                              quietHoursStart: value
                            }
                          })
                        }
                      >
                        <SelectTrigger id="quiet-start">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 24 }, (_, i) => {
                            const hour = i.toString().padStart(2, '0')
                            return <SelectItem key={hour} value={`${hour}:00`}>{`${hour}:00`}</SelectItem>
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="quiet-end">End Time</Label>
                      <Select
                        value={preferences.preferences.quietHoursEnd}
                        onValueChange={(value) =>
                          updatePreferences({
                            preferences: {
                              ...preferences.preferences,
                              quietHoursEnd: value
                            }
                          })
                        }
                      >
                        <SelectTrigger id="quiet-end">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 24 }, (_, i) => {
                            const hour = i.toString().padStart(2, '0')
                            return <SelectItem key={hour} value={`${hour}:00`}>{`${hour}:00`}</SelectItem>
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="rounded-lg bg-muted p-4">
                    <p className="text-sm text-muted-foreground">
                      <strong>Note:</strong> Urgent notifications like order cancellations will still be delivered during quiet hours.
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center justify-between gap-4 mt-8">
        <Button
          variant="outline"
          onClick={resetToDefaults}
        >
          Reset to Defaults
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={onBack}
          >
            Cancel
          </Button>
          <Button
            onClick={savePreferences}
            disabled={!hasChanges}
            className="min-w-[120px]"
          >
            {hasChanges ? (
              <>
                <CheckCircle size={18} className="mr-2" />
                Save Changes
              </>
            ) : (
              'No Changes'
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
