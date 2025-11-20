import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Plus, Pencil, Trash, Warning, Tag as TagIcon, Sparkle } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Product, ProductCategory, ProductTag, ProductSectionType } from '@/lib/types'
import { formatCurrency, isAgeRestrictedCategory, generateId } from '@/lib/cart-utils'
import { toast } from 'sonner'

const CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: 'news', label: 'News' },
  { value: 'tobacco', label: 'Tobacco (18+)' },
  { value: 'confectionery', label: 'Confectionery' },
  { value: 'crisps_snacks', label: 'Crisps & Snacks' },
  { value: 'soft_drinks', label: 'Soft Drinks' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'household_sundries', label: 'Household Sundries' },
  { value: 'health_beauty', label: 'Health & Beauty' },
  { value: 'chilled_foods', label: 'Chilled Foods' },
  { value: 'frozen_foods', label: 'Frozen Foods' },
  { value: 'alcohol', label: 'Alcohol (18+)' },
  { value: 'stationary', label: 'Stationary' },
  { value: 'greeting_cards', label: 'Greeting Cards' },
  { value: 'fruit_veg', label: 'Fruit & Veg' },
  { value: 'food_to_go', label: 'Food To Go' },
  { value: 'seasonal', label: 'Seasonal' },
  { value: 'cakes', label: 'Cakes' },
  { value: 'stamps', label: 'Stamps' },
  { value: 'disposable_electric', label: 'Disposable Electric' },
  { value: 'beer', label: 'Beer (18+)' },
]

const PRODUCT_SECTIONS: { value: ProductSectionType; label: string; icon: string }[] = [
  { value: 'popular', label: 'Popular Products', icon: '🔥' },
  { value: 'best_sellers', label: 'Best Sellers', icon: '⭐' },
  { value: 'daily_deals', label: 'Daily Best Deals', icon: '💰' },
  { value: 'new_arrivals', label: 'New Arrivals', icon: '✨' },
  { value: 'featured', label: 'Featured', icon: '👑' },
]

export function AdminProducts() {
  const [products, setProducts] = useKV<Product[]>('products', [])
  const [tags] = useKV<ProductTag[]>('product-tags', [])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: 'groceries',
    stock: 0,
    isAgeRestricted: false,
    isActive: true,
    tags: [],
    section: [],
  })

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setFormData(product)
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        description: '',
        price: 0,
        category: 'groceries',
        stock: 0,
        isAgeRestricted: false,
        isActive: true,
        tags: [],
        section: [],
      })
    }
    setIsDialogOpen(true)
  }

  const handleCategoryChange = (category: ProductCategory) => {
    setFormData({
      ...formData,
      category,
      isAgeRestricted: isAgeRestrictedCategory(category)
    })
  }

  const handleToggleTag = (tagId: string) => {
    const currentTags = formData.tags || []
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(id => id !== tagId)
      : [...currentTags, tagId]
    setFormData({ ...formData, tags: newTags })
  }

  const handleToggleSection = (section: ProductSectionType) => {
    const currentSections = formData.section || []
    const newSections = currentSections.includes(section)
      ? currentSections.filter(s => s !== section)
      : [...currentSections, section]
    setFormData({ ...formData, section: newSections })
  }

  const handleSave = () => {
    if (!formData.name || !formData.description || formData.price === undefined) {
      toast.error('Please fill in all required fields')
      return
    }

    if (editingProduct) {
      setProducts((currentProducts = []) =>
        currentProducts.map(p =>
          p.id === editingProduct.id
            ? { ...formData as Product, id: p.id, updatedAt: new Date().toISOString() }
            : p
        )
      )
      toast.success('Product updated successfully')
    } else {
      const newProduct: Product = {
        ...(formData as Product),
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      setProducts((currentProducts = []) => [...currentProducts, newProduct])
      toast.success('Product created successfully')
    }

    setIsDialogOpen(false)
    setEditingProduct(null)
  }

  const handleDelete = (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts((currentProducts = []) =>
        currentProducts.filter(p => p.id !== productId)
      )
      toast.success('Product deleted')
    }
  }

  const handleToggleActive = (productId: string) => {
    setProducts((currentProducts = []) =>
      currentProducts.map(p =>
        p.id === productId
          ? { ...p, isActive: !p.isActive, updatedAt: new Date().toISOString() }
          : p
      )
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-2">Products</h2>
          <p className="text-muted-foreground">
            Manage your product catalog
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus size={20} className="mr-2" />
          Add Product
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Tags & Sections</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(products || []).length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No products yet. Add your first product to get started.
                </TableCell>
              </TableRow>
            ) : (
              (products || []).map((product) => {
                const productTags = (tags || []).filter(tag => product.tags?.includes(tag.id))
                
                return (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {product.description}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="capitalize">{product.category}</span>
                      {product.isAgeRestricted && (
                        <Badge className="bg-warning text-warning-foreground">
                          <Warning size={12} className="mr-1" />
                          18+
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(product.price)}
                  </TableCell>
                  <TableCell>
                    <span className={product.stock <= 10 ? 'text-warning font-medium' : ''}>
                      {product.stock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-2">
                      {productTags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {productTags.map(tag => (
                            <Badge
                              key={tag.id}
                              style={{
                                backgroundColor: tag.backgroundColor,
                                color: tag.color,
                              }}
                              className="text-xs"
                            >
                              {tag.icon && <span className="mr-0.5">{tag.icon}</span>}
                              {tag.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {product.section && product.section.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {product.section.map(section => {
                            const sectionInfo = PRODUCT_SECTIONS.find(s => s.value === section)
                            return (
                              <Badge
                                key={section}
                                variant="outline"
                                className="text-xs"
                              >
                                {sectionInfo?.icon && <span className="mr-0.5">{sectionInfo.icon}</span>}
                                {sectionInfo?.label || section}
                              </Badge>
                            )
                          })}
                        </div>
                      )}
                      {(!productTags.length && (!product.section || !product.section.length)) && (
                        <span className="text-xs text-muted-foreground">None</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={product.isActive}
                        onCheckedChange={() => handleToggleActive(product.id)}
                      />
                      <span className="text-sm">
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(product)}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )})
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
            <DialogDescription>
              {editingProduct ? 'Update product information' : 'Create a new product in your catalog'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Fresh Milk 2L"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the product..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price (£) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <Label htmlFor="active">Product is active and visible to customers</Label>
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center gap-2">
                <TagIcon size={20} className="text-primary" />
                <Label>Product Tags</Label>
              </div>
              {(tags || []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No tags available. Create tags in the Tags section first.
                </p>
              ) : (
                <div className="space-y-2">
                  {(tags || []).map((tag) => (
                    <div key={tag.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`tag-${tag.id}`}
                        checked={(formData.tags || []).includes(tag.id)}
                        onCheckedChange={() => handleToggleTag(tag.id)}
                      />
                      <Label htmlFor={`tag-${tag.id}`} className="cursor-pointer">
                        <Badge
                          style={{
                            backgroundColor: tag.backgroundColor,
                            color: tag.color,
                          }}
                        >
                          {tag.icon && <span className="mr-1">{tag.icon}</span>}
                          {tag.name}
                        </Badge>
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center gap-2">
                <Sparkle size={20} className="text-primary" />
                <Label>Product Sections</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Display this product in special sections on the homepage
              </p>
              <div className="space-y-2">
                {PRODUCT_SECTIONS.map((section) => (
                  <div key={section.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`section-${section.value}`}
                      checked={(formData.section || []).includes(section.value)}
                      onCheckedChange={() => handleToggleSection(section.value)}
                    />
                    <Label htmlFor={`section-${section.value}`} className="cursor-pointer flex items-center gap-2">
                      <span>{section.icon}</span>
                      <span>{section.label}</span>
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {formData.isAgeRestricted && (
              <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning rounded-lg">
                <Warning size={20} className="text-warning flex-shrink-0" />
                <p className="text-sm text-warning-foreground">
                  This product requires age verification at collection (18+)
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex-1">
                {editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
