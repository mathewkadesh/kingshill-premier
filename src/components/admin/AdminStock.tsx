import { useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Warning, TrendUp, TrendDown } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Product } from '@/lib/types'
import { formatCurrency } from '@/lib/cart-utils'
import { toast } from 'sonner'
import { LowStockAlerts } from './LowStockAlerts'
import { RealtimeStockMonitor } from './RealtimeStockMonitor'

export function AdminStock() {
  const [products, setProducts] = useKV<Product[]>('products', [])

  const stockStats = useMemo(() => {
    const allProducts = products || []
    const outOfStock = allProducts.filter(p => p.stock === 0 && p.isActive).length
    const lowStock = allProducts.filter(p => p.stock > 0 && p.stock <= 10 && p.isActive).length
    const inStock = allProducts.filter(p => p.stock > 10 && p.isActive).length
    
    return { outOfStock, lowStock, inStock }
  }, [products])

  const sortedProducts = useMemo(() => {
    return (products || [])
      .filter(p => p.isActive)
      .sort((a, b) => a.stock - b.stock)
  }, [products])

  const handleUpdateStock = (productId: string, newStock: number) => {
    if (newStock < 0) {
      toast.error('Stock cannot be negative')
      return
    }

    setProducts((currentProducts = []) =>
      currentProducts.map(p =>
        p.id === productId
          ? { ...p, stock: newStock, updatedAt: new Date().toISOString() }
          : p
      )
    )
    toast.success('Stock updated')
  }

  const handleQuickAdjust = (productId: string, adjustment: number) => {
    const product = (products || []).find(p => p.id === productId)
    if (product) {
      const newStock = Math.max(0, product.stock + adjustment)
      handleUpdateStock(productId, newStock)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Stock Management</h2>
        <p className="text-muted-foreground">
          Monitor and manage product inventory with real-time alerts
        </p>
      </div>

      <Tabs defaultValue="monitor" className="w-full">
        <TabsList>
          <TabsTrigger value="monitor">Real-Time Monitor</TabsTrigger>
          <TabsTrigger value="management">Stock Management</TabsTrigger>
        </TabsList>

        <TabsContent value="monitor" className="space-y-6 mt-6">
          <RealtimeStockMonitor />
        </TabsContent>

        <TabsContent value="management" className="space-y-6 mt-6">
          {(stockStats.outOfStock > 0 || stockStats.lowStock > 0) && (
            <LowStockAlerts threshold={10} />
          )}

          <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <Warning size={20} className="text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {stockStats.outOfStock}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <TrendDown size={20} className="text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">
              {stockStats.lowStock}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              10 or fewer units
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">In Stock</CardTitle>
            <TrendUp size={20} className="text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">
              {stockStats.inStock}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Healthy stock levels
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Stock Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Quick Actions</TableHead>
                <TableHead>Update</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No active products
                  </TableCell>
                </TableRow>
              ) : (
                sortedProducts.map((product) => {
                  const stockStatus = 
                    product.stock === 0 ? 'out' :
                    product.stock <= 10 ? 'low' : 'good'

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {product.description.slice(0, 40)}...
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="capitalize text-sm">{product.category}</span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(product.price)}
                      </TableCell>
                      <TableCell>
                        <span className={
                          stockStatus === 'out' ? 'font-bold text-destructive' :
                          stockStatus === 'low' ? 'font-bold text-warning' :
                          'font-semibold text-success'
                        }>
                          {product.stock}
                        </span>
                      </TableCell>
                      <TableCell>
                        {stockStatus === 'out' && (
                          <Badge variant="destructive">Out of Stock</Badge>
                        )}
                        {stockStatus === 'low' && (
                          <Badge className="bg-warning text-warning-foreground">Low Stock</Badge>
                        )}
                        {stockStatus === 'good' && (
                          <Badge className="bg-success text-success-foreground">In Stock</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickAdjust(product.id, -1)}
                            disabled={product.stock === 0}
                          >
                            -1
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickAdjust(product.id, -10)}
                            disabled={product.stock < 10}
                          >
                            -10
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickAdjust(product.id, 10)}
                          >
                            +10
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickAdjust(product.id, 50)}
                          >
                            +50
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          defaultValue={product.stock}
                          onBlur={(e) => {
                            const newValue = parseInt(e.target.value) || 0
                            if (newValue !== product.stock) {
                              handleUpdateStock(product.id, newValue)
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const newValue = parseInt((e.target as HTMLInputElement).value) || 0
                              handleUpdateStock(product.id, newValue)
                            }
                          }}
                          className="w-20"
                        />
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
