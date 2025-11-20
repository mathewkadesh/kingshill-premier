import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  Plus, 
  Pencil, 
  Trash, 
  Tag, 
  Megaphone,
  TrendUp,
  Percent,
  CurrencyGbp,
  Gift,
  Calendar,
  Users,
  ChartLineUp,
  Copy,
  Check,
  X,
  Image as ImageIcon
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Coupon, SalesCampaign, DiscountType, ProductCategory, PromotionStatus } from '@/lib/types'

const DISCOUNT_TYPES: Array<{ value: DiscountType; label: string; icon: typeof Percent }> = [
  { value: 'percentage', label: 'Percentage Off', icon: Percent },
  { value: 'fixed_amount', label: 'Fixed Amount Off', icon: CurrencyGbp },
  { value: 'buy_x_get_y', label: 'Buy X Get Y', icon: Gift },
]

const CATEGORIES: Array<{ value: ProductCategory; label: string }> = [
  { value: 'news', label: 'News' },
  { value: 'tobacco', label: 'Tobacco' },
  { value: 'confectionery', label: 'Confectionery' },
  { value: 'crisps_snacks', label: 'Crisps & Snacks' },
  { value: 'soft_drinks', label: 'Soft Drinks' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'household_sundries', label: 'Household Sundries' },
  { value: 'health_beauty', label: 'Health & Beauty' },
  { value: 'chilled_foods', label: 'Chilled Foods' },
  { value: 'frozen_foods', label: 'Frozen Foods' },
  { value: 'alcohol', label: 'Alcohol' },
  { value: 'stationary', label: 'Stationary' },
  { value: 'greeting_cards', label: 'Greeting Cards' },
  { value: 'fruit_veg', label: 'Fruit & Veg' },
  { value: 'food_to_go', label: 'Food To Go' },
  { value: 'seasonal', label: 'Seasonal' },
  { value: 'cakes', label: 'Cakes' },
  { value: 'stamps', label: 'Stamps' },
  { value: 'disposable_electric', label: 'Disposable Electric' },
  { value: 'beer', label: 'Beer' },
]

export function AdminPromotions() {
  const [coupons, setCoupons] = useKV<Coupon[]>('coupons', [])
  const [campaigns, setCampaigns] = useKV<SalesCampaign[]>('sales-campaigns', [])
  const [activeTab, setActiveTab] = useState<'coupons' | 'campaigns' | 'templates' | 'analytics'>('coupons')
  
  const [couponDialogOpen, setCouponDialogOpen] = useState(false)
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
  const [editingCampaign, setEditingCampaign] = useState<SalesCampaign | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const departmentTemplates = [
    {
      id: 'confectionery-sale',
      name: '🍬 Confectionery Sale - 15% Off',
      description: 'Special discount on all confectionery items',
      department: 'confectionery' as ProductCategory,
      discountType: 'percentage' as DiscountType,
      discountValue: 15,
      icon: '🍬'
    },
    {
      id: 'frozen-foods-deal',
      name: '🧊 Frozen Foods Deal - 20% Off',
      description: 'Save on all frozen food products',
      department: 'frozen_foods' as ProductCategory,
      discountType: 'percentage' as DiscountType,
      discountValue: 20,
      icon: '🧊'
    },
    {
      id: 'soft-drinks-bogo',
      name: '🥤 Soft Drinks - Buy 2 Get 1 Free',
      description: 'Buy any 2 soft drinks and get 1 free',
      department: 'soft_drinks' as ProductCategory,
      discountType: 'buy_x_get_y' as DiscountType,
      buyQuantity: 2,
      getQuantity: 1,
      icon: '🥤'
    },
    {
      id: 'crisps-snacks-deal',
      name: '🥨 Crisps & Snacks - 3 for £2',
      description: 'Multi-buy offer on crisps and snacks',
      department: 'crisps_snacks' as ProductCategory,
      discountType: 'fixed_amount' as DiscountType,
      discountValue: 1,
      icon: '🥨'
    },
    {
      id: 'chilled-foods-offer',
      name: '🥛 Chilled Foods - 10% Off',
      description: 'Fresh savings on chilled items',
      department: 'chilled_foods' as ProductCategory,
      discountType: 'percentage' as DiscountType,
      discountValue: 10,
      icon: '🥛'
    },
    {
      id: 'health-beauty-sale',
      name: '💄 Health & Beauty - 25% Off',
      description: 'Save big on health and beauty products',
      department: 'health_beauty' as ProductCategory,
      discountType: 'percentage' as DiscountType,
      discountValue: 25,
      icon: '💄'
    }
  ]

  const handleCreateFromTemplate = (template: typeof departmentTemplates[0]) => {
    const newCampaign: SalesCampaign = {
      id: `campaign-${Date.now()}`,
      name: template.name,
      description: template.description,
      discountType: template.discountType,
      discountValue: template.discountValue || 0,
      buyQuantity: template.buyQuantity,
      getQuantity: template.getQuantity,
      applicableCategories: [template.department],
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'active',
      isActive: true,
      priority: 5,
      bannerText: template.name,
      bannerColor: '#f0f9ff',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    setCampaigns((current = []) => [...current, newCampaign])
    toast.success(`${template.name} promotion created!`)
  }

  const promotionStats = useMemo(() => {
    const now = new Date()
    const couponList = coupons || []
    const campaignList = campaigns || []
    const activeCoupons = couponList.filter(c => c.isActive && new Date(c.endDate) > now && new Date(c.startDate) <= now)
    const activeCampaigns = campaignList.filter(c => c.isActive && new Date(c.endDate) > now && new Date(c.startDate) <= now)
    const totalDiscountGiven = couponList.reduce((sum, c) => sum + (c.timesUsed * (c.discountType === 'percentage' ? c.discountValue : c.discountValue)), 0)
    const couponsUsedCount = couponList.reduce((sum, c) => sum + c.timesUsed, 0)

    return {
      totalCoupons: couponList.length,
      activeCoupons: activeCoupons.length,
      totalCampaigns: campaignList.length,
      activeCampaigns: activeCampaigns.length,
      totalDiscountGiven,
      couponsUsedCount
    }
  }, [coupons, campaigns])

  const handleDeleteCoupon = (id: string) => {
    setCoupons((current = []) => current.filter(c => c.id !== id))
    toast.success('Coupon deleted successfully')
  }

  const handleDeleteCampaign = (id: string) => {
    setCampaigns((current = []) => current.filter(c => c.id !== id))
    toast.success('Campaign deleted successfully')
  }

  const handleToggleCouponStatus = (id: string) => {
    setCoupons((current = []) => current.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c))
    toast.success('Coupon status updated')
  }

  const handleToggleCampaignStatus = (id: string) => {
    setCampaigns((current = []) => current.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c))
    toast.success('Campaign status updated')
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    toast.success('Code copied to clipboard')
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const getStatusBadge = (startDate: string, endDate: string, isActive: boolean): { status: PromotionStatus; variant: 'default' | 'secondary' | 'destructive' | 'outline' } => {
    const now = new Date()
    const start = new Date(startDate)
    const end = new Date(endDate)

    if (!isActive) return { status: 'disabled', variant: 'secondary' }
    if (end < now) return { status: 'expired', variant: 'destructive' }
    if (start > now) return { status: 'scheduled', variant: 'outline' }
    return { status: 'active', variant: 'default' }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Promotions & Discounts</h2>
          <p className="text-muted-foreground">Manage coupon codes and sales campaigns</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Coupons</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{promotionStats.activeCoupons}</div>
            <p className="text-xs text-muted-foreground">
              {promotionStats.totalCoupons} total coupons
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{promotionStats.activeCampaigns}</div>
            <p className="text-xs text-muted-foreground">
              {promotionStats.totalCampaigns} total campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coupons Used</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{promotionStats.couponsUsedCount}</div>
            <p className="text-xs text-muted-foreground">
              Times redeemed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Discounts Given</CardTitle>
            <ChartLineUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">£{promotionStats.totalDiscountGiven.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Est. discount value
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full md:w-[500px] grid-cols-4">
          <TabsTrigger value="coupons">
            <Tag className="mr-2 h-4 w-4" />
            Coupons
          </TabsTrigger>
          <TabsTrigger value="campaigns">
            <Megaphone className="mr-2 h-4 w-4" />
            Campaigns
          </TabsTrigger>
          <TabsTrigger value="templates">
            <Gift className="mr-2 h-4 w-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <TrendUp className="mr-2 h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Start Templates</CardTitle>
              <CardDescription>
                Use these templates as a starting point - they'll create campaigns you can customize in the Campaigns tab
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {departmentTemplates.map((template) => (
                  <Card key={template.id} className="border-2 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">{template.icon}</div>
                          <div>
                            <CardTitle className="text-base">{template.name}</CardTitle>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {CATEGORIES.find(c => c.value === template.department)?.label}
                        </Badge>
                        <Badge variant="outline">
                          {template.discountType === 'percentage' && `${template.discountValue}% off`}
                          {template.discountType === 'fixed_amount' && `£${template.discountValue} off`}
                          {template.discountType === 'buy_x_get_y' && `Buy ${template.buyQuantity} Get ${template.getQuantity}`}
                        </Badge>
                      </div>
                      <Button 
                        onClick={() => handleCreateFromTemplate(template)}
                        className="w-full"
                        size="sm"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Create Campaign
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <div className="mt-6 p-4 bg-primary/10 border-2 border-primary/20 rounded-lg">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  How Templates Work
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Templates are quick-start options that create ready-to-use campaigns. After creating from a template:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Go to the <strong>Campaigns tab</strong> to see your new campaign</li>
                  <li>• Click <strong>Edit</strong> to customize dates, discounts, and departments</li>
                  <li>• Click <strong>Delete</strong> to remove campaigns you don't need</li>
                </ul>
                <div className="mt-3 pt-3 border-t">
                  <p className="text-sm font-medium">Want completely custom promotions?</p>
                  <p className="text-sm text-muted-foreground">
                    Use the "Create Coupon" or "Create Campaign" buttons in the respective tabs instead!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="coupons" className="space-y-4">
          <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Tag className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">Create Custom Coupon Codes</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Coupons are discount codes that customers enter at checkout. You can create fully customized coupons with:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• Custom code names (e.g., SUMMER20, WELCOME10)</li>
                    <li>• Percentage or fixed amount discounts</li>
                    <li>• Specific department restrictions</li>
                    <li>• Minimum purchase requirements</li>
                    <li>• Usage limits and validity periods</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              {(coupons || []).length} coupon{(coupons || []).length !== 1 ? 's' : ''} created
            </p>
            <Dialog open={couponDialogOpen} onOpenChange={setCouponDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingCoupon(null)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Custom Coupon
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>{editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}</DialogTitle>
                  <DialogDescription>
                    Set up discount codes that customers can apply at checkout
                  </DialogDescription>
                </DialogHeader>
                <CouponForm
                  coupon={editingCoupon}
                  onSave={(coupon) => {
                    if (editingCoupon) {
                      setCoupons((current = []) => current.map(c => c.id === coupon.id ? coupon : c))
                      toast.success('Coupon updated successfully')
                    } else {
                      setCoupons((current = []) => [...current, coupon])
                      toast.success('Coupon created successfully')
                    }
                    setCouponDialogOpen(false)
                    setEditingCoupon(null)
                  }}
                  onCancel={() => {
                    setCouponDialogOpen(false)
                    setEditingCoupon(null)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {(coupons || []).length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Tag className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No coupons yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">Create your first coupon to start offering discounts</p>
                  <Button onClick={() => setCouponDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Coupon
                  </Button>
                </CardContent>
              </Card>
            ) : (
              (coupons || []).map((coupon) => {
                const statusInfo = getStatusBadge(coupon.startDate, coupon.endDate, coupon.isActive)
                return (
                  <Card key={coupon.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <code className="relative rounded bg-muted px-3 py-1.5 font-mono text-sm font-semibold">
                              {coupon.code}
                            </code>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleCopyCode(coupon.code)}
                            >
                              {copiedCode === coupon.code ? (
                                <Check className="h-4 w-4 text-success" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                            <Badge variant={statusInfo.variant}>{statusInfo.status}</Badge>
                          </div>
                          <CardDescription>{coupon.description}</CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingCoupon(coupon)
                              setCouponDialogOpen(true)
                            }}
                          >
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this coupon? This action cannot be undone.')) {
                                handleDeleteCoupon(coupon.id)
                              }
                            }}
                          >
                            <Trash className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="text-sm font-medium mb-1">Discount</p>
                          <p className="text-2xl font-bold text-primary">
                            {coupon.discountType === 'percentage' 
                              ? `${coupon.discountValue}%` 
                              : `£${coupon.discountValue}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-1">Usage</p>
                          <p className="text-sm text-muted-foreground">
                            {coupon.timesUsed} / {coupon.usageLimit === 'unlimited' ? '∞' : coupon.totalUsageLimit || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-1">Valid Period</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(coupon.startDate).toLocaleDateString()} - {new Date(coupon.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium mb-1">Status</p>
                            <Switch
                              checked={coupon.isActive}
                              onCheckedChange={() => handleToggleCouponStatus(coupon.id)}
                            />
                          </div>
                        </div>
                      </div>
                      
                      {coupon.applicableCategories && coupon.applicableCategories.length > 0 && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-2">Applies to Departments:</p>
                          <div className="flex flex-wrap gap-2">
                            {coupon.applicableCategories.map((catValue) => {
                              const cat = CATEGORIES.find(c => c.value === catValue)
                              return (
                                <Badge key={catValue} variant="outline">
                                  {cat?.label || catValue}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>
                      )}
                      
                      {!coupon.applicableCategories || coupon.applicableCategories.length === 0 ? (
                        <div className="mt-4 p-3 bg-primary/5 rounded-lg">
                          <p className="text-sm text-primary font-medium">
                            ✓ Applies to all departments
                          </p>
                        </div>
                      ) : null}
                      
                      {coupon.minPurchaseAmount && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm">
                            Min. purchase: <span className="font-semibold">£{coupon.minPurchaseAmount}</span>
                          </p>
                        </div>
                      )}
                      
                      {coupon.images && coupon.images.length > 0 && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-2">Promotion Images:</p>
                          <div className="flex flex-wrap gap-2">
                            {coupon.images.map((imageUrl, idx) => (
                              <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-border">
                                <img 
                                  src={imageUrl} 
                                  alt={`Coupon image ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <Card className="bg-gradient-to-r from-accent/5 to-primary/5 border-accent/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <Megaphone className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">Create Custom Sales Campaigns</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Campaigns are automatic sales that apply to products without needing a code. You can create:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• Percentage off sales (e.g., 20% off all confectionery)</li>
                    <li>• Multi-buy deals (e.g., Buy 2 Get 1 Free)</li>
                    <li>• Department-specific promotions</li>
                    <li>• Scheduled campaigns with custom banners</li>
                    <li>• Priority levels for stacking multiple offers</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              {(campaigns || []).length} campaign{(campaigns || []).length !== 1 ? 's' : ''} created
            </p>
            <Dialog open={campaignDialogOpen} onOpenChange={setCampaignDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingCampaign(null)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Custom Campaign
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>{editingCampaign ? 'Edit Campaign' : 'Create New Campaign'}</DialogTitle>
                  <DialogDescription>
                    Set up automatic sales and promotional offers for your store
                  </DialogDescription>
                </DialogHeader>
                <CampaignForm
                  campaign={editingCampaign}
                  onSave={(campaign) => {
                    if (editingCampaign) {
                      setCampaigns((current = []) => current.map(c => c.id === campaign.id ? campaign : c))
                      toast.success('Campaign updated successfully')
                    } else {
                      setCampaigns((current = []) => [...current, campaign])
                      toast.success('Campaign created successfully')
                    }
                    setCampaignDialogOpen(false)
                    setEditingCampaign(null)
                  }}
                  onCancel={() => {
                    setCampaignDialogOpen(false)
                    setEditingCampaign(null)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {(campaigns || []).length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No campaigns yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">Create your first sales campaign to boost revenue</p>
                  <Button onClick={() => setCampaignDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Campaign
                  </Button>
                </CardContent>
              </Card>
            ) : (
              (campaigns || []).map((campaign) => {
                const statusInfo = getStatusBadge(campaign.startDate, campaign.endDate, campaign.isActive)
                return (
                  <Card key={campaign.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <CardTitle>{campaign.name}</CardTitle>
                            <Badge variant={statusInfo.variant}>{statusInfo.status}</Badge>
                          </div>
                          <CardDescription>{campaign.description}</CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingCampaign(campaign)
                              setCampaignDialogOpen(true)
                            }}
                          >
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
                                handleDeleteCampaign(campaign.id)
                              }
                            }}
                          >
                            <Trash className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="text-sm font-medium mb-1">Discount</p>
                          <p className="text-2xl font-bold text-primary">
                            {campaign.discountType === 'percentage' 
                              ? `${campaign.discountValue}%` 
                              : campaign.discountType === 'buy_x_get_y'
                              ? `Buy ${campaign.buyQuantity} Get ${campaign.getQuantity}`
                              : `£${campaign.discountValue}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-1">Priority</p>
                          <p className="text-sm text-muted-foreground">Level {campaign.priority}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-1">Valid Period</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium mb-1">Status</p>
                            <Switch
                              checked={campaign.isActive}
                              onCheckedChange={() => handleToggleCampaignStatus(campaign.id)}
                            />
                          </div>
                        </div>
                      </div>
                      
                      {campaign.applicableCategories && campaign.applicableCategories.length > 0 && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-2">Applies to Departments:</p>
                          <div className="flex flex-wrap gap-2">
                            {campaign.applicableCategories.map((catValue) => {
                              const cat = CATEGORIES.find(c => c.value === catValue)
                              return (
                                <Badge key={catValue} variant="outline">
                                  {cat?.label || catValue}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>
                      )}
                      
                      {!campaign.applicableCategories || campaign.applicableCategories.length === 0 ? (
                        <div className="mt-4 p-3 bg-primary/5 rounded-lg">
                          <p className="text-sm text-primary font-medium">
                            ✓ Applies to all departments
                          </p>
                        </div>
                      ) : null}
                      
                      {campaign.bannerText && (
                        <div 
                          className="mt-4 p-3 rounded-lg text-center font-semibold"
                          style={{ backgroundColor: campaign.bannerColor || '#f3f4f6', color: '#000' }}
                        >
                          {campaign.bannerText}
                        </div>
                      )}
                      
                      {campaign.images && campaign.images.length > 0 && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-2">Promotion Images:</p>
                          <div className="flex flex-wrap gap-2">
                            {campaign.images.map((imageUrl, idx) => (
                              <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-border">
                                <img 
                                  src={imageUrl} 
                                  alt={`Campaign image ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Promotion Performance</CardTitle>
              <CardDescription>Overview of all promotional activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium mb-4">Top Performing Coupons</h4>
                  {(coupons || []).length === 0 ? (
                    <p className="text-sm text-muted-foreground">No coupon data available</p>
                  ) : (
                    <div className="space-y-3">
                      {[...(coupons || [])]
                        .sort((a, b) => b.timesUsed - a.timesUsed)
                        .slice(0, 5)
                        .map((coupon) => (
                          <div key={coupon.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <code className="text-sm font-semibold">{coupon.code}</code>
                              <p className="text-xs text-muted-foreground mt-1">{coupon.description}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold">{coupon.timesUsed} uses</p>
                              <p className="text-xs text-muted-foreground">
                                ~£{(coupon.timesUsed * coupon.discountValue).toFixed(2)} discount
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-4">Active Promotions Summary</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Active Coupons</p>
                          <p className="text-2xl font-bold mt-1">{promotionStats.activeCoupons}</p>
                        </div>
                        <Tag className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Active Campaigns</p>
                          <p className="text-2xl font-bold mt-1">{promotionStats.activeCampaigns}</p>
                        </div>
                        <Megaphone className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function CouponForm({ 
  coupon, 
  onSave, 
  onCancel 
}: { 
  coupon: Coupon | null
  onSave: (coupon: Coupon) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<Partial<Coupon>>(
    coupon || {
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: 0,
      usageLimit: 'unlimited',
      isActive: true,
      timesUsed: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.code || !formData.description || !formData.discountValue) {
      toast.error('Please fill in all required fields')
      return
    }

    const newCoupon: Coupon = {
      id: coupon?.id || `coupon-${Date.now()}`,
      code: formData.code!.toUpperCase(),
      description: formData.description!,
      discountType: formData.discountType || 'percentage',
      discountValue: formData.discountValue!,
      minPurchaseAmount: formData.minPurchaseAmount,
      maxDiscountAmount: formData.maxDiscountAmount,
      applicableCategories: formData.applicableCategories,
      applicableProducts: formData.applicableProducts,
      usageLimit: formData.usageLimit || 'unlimited',
      totalUsageLimit: formData.totalUsageLimit,
      timesUsed: coupon?.timesUsed || 0,
      startDate: formData.startDate!,
      endDate: formData.endDate!,
      status: 'active',
      isActive: formData.isActive !== undefined ? formData.isActive : true,
      images: formData.images || [],
      createdAt: coupon?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    onSave(newCoupon)
  }

  const handleAddImage = () => {
    const url = prompt('Enter image URL:')
    if (url) {
      setFormData({ 
        ...formData, 
        images: [...(formData.images || []), url] 
      })
    }
  }

  const handleRemoveImage = (index: number) => {
    setFormData({ 
      ...formData, 
      images: (formData.images || []).filter((_, i) => i !== index) 
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <ScrollArea className="max-h-[60vh] pr-4">
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="code">Coupon Code *</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="SUMMER20"
                required
              />
            </div>
            <div>
              <Label htmlFor="discountType">Discount Type *</Label>
              <Select
                value={formData.discountType}
                onValueChange={(value: DiscountType) => setFormData({ ...formData, discountType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage Off</SelectItem>
                  <SelectItem value="fixed_amount">Fixed Amount Off</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Get 20% off your entire order"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="discountValue">
                Discount Value * {formData.discountType === 'percentage' ? '(%)' : '(£)'}
              </Label>
              <Input
                id="discountValue"
                type="number"
                min="0"
                step={formData.discountType === 'percentage' ? '1' : '0.01'}
                max={formData.discountType === 'percentage' ? '100' : undefined}
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: parseFloat(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label htmlFor="minPurchase">Min. Purchase Amount (£)</Label>
              <Input
                id="minPurchase"
                type="number"
                min="0"
                step="0.01"
                value={formData.minPurchaseAmount || ''}
                onChange={(e) => setFormData({ ...formData, minPurchaseAmount: e.target.value ? parseFloat(e.target.value) : undefined })}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="usageLimit">Usage Limit</Label>
              <Select
                value={formData.usageLimit}
                onValueChange={(value) => setFormData({ ...formData, usageLimit: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unlimited">Unlimited</SelectItem>
                  <SelectItem value="once_per_customer">Once per customer</SelectItem>
                  <SelectItem value="total_limit">Total usage limit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.usageLimit === 'total_limit' && (
              <div>
                <Label htmlFor="totalLimit">Total Usage Limit</Label>
                <Input
                  id="totalLimit"
                  type="number"
                  min="1"
                  value={formData.totalUsageLimit || ''}
                  onChange={(e) => setFormData({ ...formData, totalUsageLimit: parseInt(e.target.value) })}
                  required
                />
              </div>
            )}
          </div>

          <Separator />

          <div>
            <Label>Apply to Specific Departments (Optional)</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Leave empty to apply to all products, or select specific departments
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto border rounded-lg p-3">
              {CATEGORIES.map((cat) => (
                <div key={cat.value} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`coupon-cat-${cat.value}`}
                    checked={formData.applicableCategories?.includes(cat.value) || false}
                    onChange={(e) => {
                      const current = formData.applicableCategories || []
                      if (e.target.checked) {
                        setFormData({ 
                          ...formData, 
                          applicableCategories: [...current, cat.value] 
                        })
                      } else {
                        setFormData({ 
                          ...formData, 
                          applicableCategories: current.filter(c => c !== cat.value) 
                        })
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                  <label 
                    htmlFor={`coupon-cat-${cat.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {cat.label}
                  </label>
                </div>
              ))}
            </div>
            {formData.applicableCategories && formData.applicableCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.applicableCategories.map((catValue) => {
                  const cat = CATEGORIES.find(c => c.value === catValue)
                  return (
                    <Badge key={catValue} variant="secondary">
                      {cat?.label}
                    </Badge>
                  )
                })}
              </div>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>
          </div>

          <Separator />

          <div>
            <Label>Promotion Images (Optional)</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Add images to showcase your promotion
            </p>
            
            {formData.images && formData.images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                {formData.images.map((imageUrl, idx) => (
                  <div key={idx} className="relative group">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden border-2 border-border">
                      <img 
                        src={imageUrl} 
                        alt={`Image ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleAddImage}
              className="w-full"
            >
              <ImageIcon className="mr-2 h-4 w-4" />
              Add Image URL
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="active"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
            <Label htmlFor="active">Active immediately</Label>
          </div>
        </div>
      </ScrollArea>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {coupon ? 'Update Coupon' : 'Create Coupon'}
        </Button>
      </div>
    </form>
  )
}

function CampaignForm({ 
  campaign, 
  onSave, 
  onCancel 
}: { 
  campaign: SalesCampaign | null
  onSave: (campaign: SalesCampaign) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<Partial<SalesCampaign>>(
    campaign || {
      name: '',
      description: '',
      discountType: 'percentage',
      discountValue: 0,
      priority: 1,
      isActive: true,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.description || !formData.discountValue) {
      toast.error('Please fill in all required fields')
      return
    }

    if (formData.discountType === 'buy_x_get_y' && (!formData.buyQuantity || !formData.getQuantity)) {
      toast.error('Please specify buy and get quantities for Buy X Get Y promotion')
      return
    }

    const newCampaign: SalesCampaign = {
      id: campaign?.id || `campaign-${Date.now()}`,
      name: formData.name!,
      description: formData.description!,
      discountType: formData.discountType || 'percentage',
      discountValue: formData.discountValue!,
      buyQuantity: formData.buyQuantity,
      getQuantity: formData.getQuantity,
      applicableCategories: formData.applicableCategories,
      applicableProducts: formData.applicableProducts,
      startDate: formData.startDate!,
      endDate: formData.endDate!,
      status: 'active',
      isActive: formData.isActive !== undefined ? formData.isActive : true,
      priority: formData.priority || 1,
      bannerText: formData.bannerText,
      bannerColor: formData.bannerColor,
      images: formData.images || [],
      createdAt: campaign?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    onSave(newCampaign)
  }

  const handleAddImage = () => {
    const url = prompt('Enter image URL:')
    if (url) {
      setFormData({ 
        ...formData, 
        images: [...(formData.images || []), url] 
      })
    }
  }

  const handleRemoveImage = (index: number) => {
    setFormData({ 
      ...formData, 
      images: (formData.images || []).filter((_, i) => i !== index) 
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <ScrollArea className="max-h-[60vh] pr-4">
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Campaign Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Summer Sale 2024"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Get amazing discounts on all summer products"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="discountType">Discount Type *</Label>
              <Select
                value={formData.discountType}
                onValueChange={(value: DiscountType) => setFormData({ ...formData, discountType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage Off</SelectItem>
                  <SelectItem value="fixed_amount">Fixed Amount Off</SelectItem>
                  <SelectItem value="buy_x_get_y">Buy X Get Y</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.discountType !== 'buy_x_get_y' && (
              <div>
                <Label htmlFor="discountValue">
                  Discount Value * {formData.discountType === 'percentage' ? '(%)' : '(£)'}
                </Label>
                <Input
                  id="discountValue"
                  type="number"
                  min="0"
                  step={formData.discountType === 'percentage' ? '1' : '0.01'}
                  max={formData.discountType === 'percentage' ? '100' : undefined}
                  value={formData.discountValue}
                  onChange={(e) => setFormData({ ...formData, discountValue: parseFloat(e.target.value) })}
                  required
                />
              </div>
            )}
          </div>

          {formData.discountType === 'buy_x_get_y' && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="buyQuantity">Buy Quantity *</Label>
                <Input
                  id="buyQuantity"
                  type="number"
                  min="1"
                  value={formData.buyQuantity || ''}
                  onChange={(e) => setFormData({ ...formData, buyQuantity: parseInt(e.target.value) })}
                  placeholder="2"
                  required
                />
              </div>
              <div>
                <Label htmlFor="getQuantity">Get Quantity *</Label>
                <Input
                  id="getQuantity"
                  type="number"
                  min="1"
                  value={formData.getQuantity || ''}
                  onChange={(e) => setFormData({ ...formData, getQuantity: parseInt(e.target.value) })}
                  placeholder="1"
                  required
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="priority">Priority (Higher = More Important)</Label>
            <Input
              id="priority"
              type="number"
              min="1"
              max="10"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
            />
          </div>

          <Separator />

          <div>
            <Label>Apply to Specific Departments (Optional)</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Leave empty to apply to all products, or select specific departments
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto border rounded-lg p-3">
              {CATEGORIES.map((cat) => (
                <div key={cat.value} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`campaign-cat-${cat.value}`}
                    checked={formData.applicableCategories?.includes(cat.value) || false}
                    onChange={(e) => {
                      const current = formData.applicableCategories || []
                      if (e.target.checked) {
                        setFormData({ 
                          ...formData, 
                          applicableCategories: [...current, cat.value] 
                        })
                      } else {
                        setFormData({ 
                          ...formData, 
                          applicableCategories: current.filter(c => c !== cat.value) 
                        })
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                  <label 
                    htmlFor={`campaign-cat-${cat.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {cat.label}
                  </label>
                </div>
              ))}
            </div>
            {formData.applicableCategories && formData.applicableCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.applicableCategories.map((catValue) => {
                  const cat = CATEGORIES.find(c => c.value === catValue)
                  return (
                    <Badge key={catValue} variant="secondary">
                      {cat?.label}
                    </Badge>
                  )
                })}
              </div>
            )}
          </div>

          <Separator />

          <div>
            <Label htmlFor="bannerText">Banner Text (Optional)</Label>
            <Input
              id="bannerText"
              value={formData.bannerText || ''}
              onChange={(e) => setFormData({ ...formData, bannerText: e.target.value })}
              placeholder="🎉 Summer Sale - Up to 50% OFF!"
            />
          </div>

          <div>
            <Label htmlFor="bannerColor">Banner Background Color (Optional)</Label>
            <Input
              id="bannerColor"
              type="color"
              value={formData.bannerColor || '#f3f4f6'}
              onChange={(e) => setFormData({ ...formData, bannerColor: e.target.value })}
            />
          </div>

          <Separator />

          <div>
            <Label>Promotion Images (Optional)</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Add images to showcase your campaign
            </p>
            
            {formData.images && formData.images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                {formData.images.map((imageUrl, idx) => (
                  <div key={idx} className="relative group">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden border-2 border-border">
                      <img 
                        src={imageUrl} 
                        alt={`Image ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleAddImage}
              className="w-full"
            >
              <ImageIcon className="mr-2 h-4 w-4" />
              Add Image URL
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="active"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
            <Label htmlFor="active">Active immediately</Label>
          </div>
        </div>
      </ScrollArea>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {campaign ? 'Update Campaign' : 'Create Campaign'}
        </Button>
      </div>
    </form>
  )
}
