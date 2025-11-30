import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Bell, 
  ChatCircleDots, 
  EnvelopeSimple,
  MagnifyingGlass,
  Moon,
  Tag,
  User,
  Phone,
  CheckCircle,
  XCircle
} from '@phosphor-icons/react'
import { CustomerNotificationPreferences, User as UserType } from '@/lib/types'

export function AdminCustomerPreferences() {
  const [allPreferences] = useKV<Record<string, CustomerNotificationPreferences>>('customer-notification-preferences', {})
  const [users] = useKV<UserType[]>('users', [])
  const [searchQuery, setSearchQuery] = useState('')

  const customers = useMemo(() => {
    return (users || []).filter(user => user.role === 'customer')
  }, [users])

  const filteredCustomers = useMemo(() => {
    if (!searchQuery) return customers
    
    const query = searchQuery.toLowerCase()
    return customers.filter(customer => 
      customer.name.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query) ||
      customer.phone?.toLowerCase().includes(query)
    )
  }, [customers, searchQuery])

  const stats = useMemo(() => {
    const preferencesArray = Object.values(allPreferences || {})
    
    const smsEnabled = preferencesArray.filter(p => 
      Object.values(p.smsNotifications).some(v => v)
    ).length
    
    const emailEnabled = preferencesArray.filter(p => 
      Object.values(p.emailNotifications).some(v => v)
    ).length
    
    const marketingOptIn = preferencesArray.filter(p => 
      p.marketing.smsPromotions || p.marketing.emailPromotions
    ).length
    
    const quietHoursActive = preferencesArray.filter(p => 
      p.preferences.quietHoursEnabled
    ).length

    return {
      totalCustomers: customers.length,
      withPreferences: preferencesArray.length,
      smsEnabled,
      emailEnabled,
      marketingOptIn,
      quietHoursActive
    }
  }, [allPreferences, customers])

  const getCustomerPreferences = (userId: string): CustomerNotificationPreferences | null => {
    return allPreferences?.[userId] || null
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Customer Notification Preferences</h2>
        <p className="text-muted-foreground mt-2">
          View and manage customer notification settings
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.withPreferences} with custom preferences
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SMS Notifications</CardTitle>
            <ChatCircleDots className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.smsEnabled}</div>
            <p className="text-xs text-muted-foreground">
              Customers with SMS enabled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Email Notifications</CardTitle>
            <EnvelopeSimple className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.emailEnabled}</div>
            <p className="text-xs text-muted-foreground">
              Customers with email enabled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marketing Opt-ins</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.marketingOptIn}</div>
            <p className="text-xs text-muted-foreground">
              Opted in to promotions
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Preferences Overview</CardTitle>
          <CardDescription>
            Search and view individual customer notification settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {filteredCustomers.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchQuery ? 'No customers found matching your search' : 'No customers registered yet'}
              </div>
            ) : (
              filteredCustomers.map(customer => {
                const preferences = getCustomerPreferences(customer.id)
                
                return (
                  <Card key={customer.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{customer.name}</h4>
                              {!preferences && (
                                <Badge variant="outline" className="text-xs">
                                  Default Settings
                                </Badge>
                              )}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <EnvelopeSimple size={14} />
                                {customer.email}
                              </div>
                              {customer.phone && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Phone size={14} />
                                  {customer.phone}
                                </div>
                              )}
                            </div>
                          </div>

                          {preferences && (
                            <div className="space-y-2">
                              <Tabs defaultValue="order-notifications" className="w-full">
                                <TabsList className="grid w-full grid-cols-3">
                                  <TabsTrigger value="order-notifications">Orders</TabsTrigger>
                                  <TabsTrigger value="marketing">Marketing</TabsTrigger>
                                  <TabsTrigger value="settings">Settings</TabsTrigger>
                                </TabsList>

                                <TabsContent value="order-notifications" className="space-y-3 mt-3">
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                                        <ChatCircleDots size={16} />
                                        SMS Notifications
                                      </div>
                                      <div className="space-y-1 text-xs">
                                        <PreferenceItem 
                                          label="Order Placed" 
                                          enabled={preferences.smsNotifications.orderPlaced} 
                                        />
                                        <PreferenceItem 
                                          label="Preparing" 
                                          enabled={preferences.smsNotifications.orderPreparing} 
                                        />
                                        <PreferenceItem 
                                          label="Ready to Collect" 
                                          enabled={preferences.smsNotifications.orderReady} 
                                        />
                                        <PreferenceItem 
                                          label="Collected" 
                                          enabled={preferences.smsNotifications.orderCollected} 
                                        />
                                        <PreferenceItem 
                                          label="Cancelled" 
                                          enabled={preferences.smsNotifications.orderCancelled} 
                                        />
                                      </div>
                                    </div>

                                    <div>
                                      <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                                        <EnvelopeSimple size={16} />
                                        Email Notifications
                                      </div>
                                      <div className="space-y-1 text-xs">
                                        <PreferenceItem 
                                          label="Order Placed" 
                                          enabled={preferences.emailNotifications.orderPlaced} 
                                        />
                                        <PreferenceItem 
                                          label="Preparing" 
                                          enabled={preferences.emailNotifications.orderPreparing} 
                                        />
                                        <PreferenceItem 
                                          label="Ready to Collect" 
                                          enabled={preferences.emailNotifications.orderReady} 
                                        />
                                        <PreferenceItem 
                                          label="Collected" 
                                          enabled={preferences.emailNotifications.orderCollected} 
                                        />
                                        <PreferenceItem 
                                          label="Cancelled" 
                                          enabled={preferences.emailNotifications.orderCancelled} 
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </TabsContent>

                                <TabsContent value="marketing" className="space-y-2 mt-3">
                                  <div className="text-xs space-y-1">
                                    <PreferenceItem 
                                      label="SMS Promotions" 
                                      enabled={preferences.marketing.smsPromotions} 
                                    />
                                    <PreferenceItem 
                                      label="Email Promotions" 
                                      enabled={preferences.marketing.emailPromotions} 
                                    />
                                    <PreferenceItem 
                                      label="New Products" 
                                      enabled={preferences.marketing.newProducts} 
                                    />
                                    <PreferenceItem 
                                      label="Special Offers" 
                                      enabled={preferences.marketing.specialOffers} 
                                    />
                                    <PreferenceItem 
                                      label="Weekly Deals" 
                                      enabled={preferences.marketing.weeklyDeals} 
                                    />
                                  </div>
                                </TabsContent>

                                <TabsContent value="settings" className="space-y-2 mt-3">
                                  <div className="text-xs space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Preferred Method:</span>
                                      <Badge variant="outline" className="capitalize">
                                        {preferences.preferences.preferredContactMethod}
                                      </Badge>
                                    </div>
                                    
                                    {preferences.preferences.quietHoursEnabled && (
                                      <div className="flex items-start gap-2 p-2 bg-muted rounded-md">
                                        <Moon size={14} className="mt-0.5" />
                                        <div className="flex-1">
                                          <div className="font-medium">Quiet Hours Active</div>
                                          <div className="text-muted-foreground">
                                            {preferences.preferences.quietHoursStart} - {preferences.preferences.quietHoursEnd}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                    
                                    <div className="text-muted-foreground text-xs">
                                      Last updated: {new Date(preferences.updatedAt).toLocaleDateString()}
                                    </div>
                                  </div>
                                </TabsContent>
                              </Tabs>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function PreferenceItem({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-muted-foreground">{label}</span>
      {enabled ? (
        <CheckCircle size={14} className="text-success" weight="fill" />
      ) : (
        <XCircle size={14} className="text-muted-foreground" />
      )}
    </div>
  )
}
