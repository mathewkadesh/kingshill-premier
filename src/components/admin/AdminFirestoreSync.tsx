import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { 
  CloudArrowUp, 
  CloudArrowDown, 
  Database, 
  CheckCircle, 
  WarningCircle,
  CircleNotch
} from '@phosphor-icons/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { firestoreSync } from '@/lib/firestore-sync'
import { Product, Order, Coupon, SalesCampaign, PromotionalBanner, ProductTag } from '@/lib/types'
import { toast } from 'sonner'

export function AdminFirestoreSync() {
  const [products, setProducts] = useKV<Product[]>('products', [])
  const [orders, setOrders] = useKV<Order[]>('orders', [])
  const [coupons, setCoupons] = useKV<Coupon[]>('coupons', [])
  const [campaigns, setCampaigns] = useKV<SalesCampaign[]>('sales-campaigns', [])
  const [banners, setBanners] = useKV<PromotionalBanner[]>('promotional-banners', [])
  const [tags, setTags] = useKV<ProductTag[]>('product-tags', [])

  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState<string | null>(null)

  const handleSyncToFirestore = async () => {
    setSyncing(true)
    try {
      await firestoreSync.syncAllToFirestore({
        products: products || [],
        orders: orders || [],
        coupons: coupons || [],
        campaigns: campaigns || [],
        banners: banners || [],
        tags: tags || []
      })
      
      setLastSync(new Date().toISOString())
      toast.success('Data successfully synced to Firestore')
    } catch (error) {
      console.error('Sync to Firestore failed:', error)
      toast.error('Failed to sync data to Firestore')
    } finally {
      setSyncing(false)
    }
  }

  const handleSyncFromFirestore = async () => {
    setSyncing(true)
    try {
      const data = await firestoreSync.syncAllFromFirestore()
      
      setProducts(data.products)
      setOrders(data.orders)
      setCoupons(data.coupons)
      setCampaigns(data.campaigns)
      setBanners(data.banners)
      setTags(data.tags)
      
      setLastSync(new Date().toISOString())
      toast.success('Data successfully synced from Firestore')
    } catch (error) {
      console.error('Sync from Firestore failed:', error)
      toast.error('Failed to sync data from Firestore')
    } finally {
      setSyncing(false)
    }
  }

  const handleSyncProducts = async (direction: 'to' | 'from') => {
    setSyncing(true)
    try {
      if (direction === 'to') {
        await firestoreSync.syncProductsToFirestore(products || [])
        toast.success('Products synced to Firestore')
      } else {
        const data = await firestoreSync.syncProductsFromFirestore()
        setProducts(data)
        toast.success('Products synced from Firestore')
      }
    } catch (error) {
      toast.error(`Failed to sync products ${direction} Firestore`)
    } finally {
      setSyncing(false)
    }
  }

  const handleSyncOrders = async (direction: 'to' | 'from') => {
    setSyncing(true)
    try {
      if (direction === 'to') {
        await firestoreSync.syncOrdersToFirestore(orders || [])
        toast.success('Orders synced to Firestore')
      } else {
        const data = await firestoreSync.syncOrdersFromFirestore()
        setOrders(data)
        toast.success('Orders synced from Firestore')
      }
    } catch (error) {
      toast.error(`Failed to sync orders ${direction} Firestore`)
    } finally {
      setSyncing(false)
    }
  }

  const localDataCounts = {
    products: (products || []).length,
    orders: (orders || []).length,
    coupons: (coupons || []).length,
    campaigns: (campaigns || []).length,
    banners: (banners || []).length,
    tags: (tags || []).length
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Firestore Database Sync</h2>
        <p className="text-muted-foreground mt-2">
          Synchronize data between local storage (KV) and Firebase Firestore database
        </p>
      </div>

      <Alert>
        <Database className="h-4 w-4" />
        <AlertDescription>
          This interface allows you to sync data between the local KV store and your Firebase Firestore database. 
          Use "Upload to Firestore" to push local data to the cloud, or "Download from Firestore" to pull cloud data locally.
        </AlertDescription>
      </Alert>

      {lastSync && (
        <Alert className="border-success bg-success/5">
          <CheckCircle className="h-4 w-4 text-success" />
          <AlertDescription className="text-success-foreground">
            Last synced: {new Date(lastSync).toLocaleString()}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CloudArrowUp className="h-5 w-5 text-primary" />
              <CardTitle>Upload to Firestore</CardTitle>
            </div>
            <CardDescription>
              Push all local data to Firebase Firestore (overwrites cloud data)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Products</span>
                <Badge variant="secondary">{localDataCounts.products}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Orders</span>
                <Badge variant="secondary">{localDataCounts.orders}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Coupons</span>
                <Badge variant="secondary">{localDataCounts.coupons}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Campaigns</span>
                <Badge variant="secondary">{localDataCounts.campaigns}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Banners</span>
                <Badge variant="secondary">{localDataCounts.banners}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tags</span>
                <Badge variant="secondary">{localDataCounts.tags}</Badge>
              </div>
            </div>
            
            <Separator />
            
            <Button
              className="w-full"
              onClick={handleSyncToFirestore}
              disabled={syncing}
            >
              {syncing ? (
                <>
                  <CircleNotch className="mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <CloudArrowUp className="mr-2" />
                  Upload All to Firestore
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CloudArrowDown className="h-5 w-5 text-primary" />
              <CardTitle>Download from Firestore</CardTitle>
            </div>
            <CardDescription>
              Pull all cloud data from Firebase Firestore (overwrites local data)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <WarningCircle className="h-4 w-4" />
              <AlertDescription>
                Warning: This will overwrite all local data with cloud data
              </AlertDescription>
            </Alert>
            
            <Button
              className="w-full"
              variant="secondary"
              onClick={handleSyncFromFirestore}
              disabled={syncing}
            >
              {syncing ? (
                <>
                  <CircleNotch className="mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <CloudArrowDown className="mr-2" />
                  Download All from Firestore
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Individual Collection Sync</CardTitle>
          <CardDescription>
            Sync specific data collections independently
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <div className="font-medium text-sm">Products</div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleSyncProducts('to')}
                  disabled={syncing}
                  className="flex-1"
                >
                  <CloudArrowUp className="mr-1" size={14} />
                  Upload
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleSyncProducts('from')}
                  disabled={syncing}
                  className="flex-1"
                >
                  <CloudArrowDown className="mr-1" size={14} />
                  Download
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-medium text-sm">Orders</div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleSyncOrders('to')}
                  disabled={syncing}
                  className="flex-1"
                >
                  <CloudArrowUp className="mr-1" size={14} />
                  Upload
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleSyncOrders('from')}
                  disabled={syncing}
                  className="flex-1"
                >
                  <CloudArrowDown className="mr-1" size={14} />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
