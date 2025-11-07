import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { PromotionalBanner } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Trash, 
  PencilSimple, 
  ArrowUp, 
  ArrowDown,
  Eye,
  EyeSlash,
  ImageSquare
} from '@phosphor-icons/react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { BannerCarousel } from '@/components/BannerCarousel'

export function AdminBanners() {
  const [banners, setBanners] = useKV<PromotionalBanner[]>('promotional-banners', [])
  const [editingBanner, setEditingBanner] = useState<PromotionalBanner | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const [formData, setFormData] = useState<Partial<PromotionalBanner>>({
    title: '',
    subtitle: '',
    ctaText: '',
    ctaLink: '',
    imageUrl: '',
    backgroundColor: '#10b981',
    textColor: '#ffffff',
    order: 0,
    isActive: true
  })

  const sortedBanners = useMemo(() => {
    return [...(banners || [])].sort((a, b) => a.order - b.order)
  }, [banners])

  const handleOpenDialog = (banner?: PromotionalBanner) => {
    if (banner) {
      setEditingBanner(banner)
      setFormData(banner)
    } else {
      setEditingBanner(null)
      const maxOrder = Math.max(...(banners || []).map(b => b.order), -1)
      setFormData({
        title: '',
        subtitle: '',
        ctaText: '',
        ctaLink: '',
        imageUrl: '',
        backgroundColor: '#10b981',
        textColor: '#ffffff',
        order: maxOrder + 1,
        isActive: true
      })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.title || !formData.imageUrl) {
      toast.error('Title and Image URL are required')
      return
    }

    const now = new Date().toISOString()

    if (editingBanner) {
      setBanners((current) => 
        (current || []).map(b => 
          b.id === editingBanner.id 
            ? { ...formData, id: b.id, createdAt: b.createdAt, updatedAt: now } as PromotionalBanner
            : b
        )
      )
      toast.success('Banner updated successfully')
    } else {
      const newBanner: PromotionalBanner = {
        ...formData,
        id: `banner-${Date.now()}`,
        createdAt: now,
        updatedAt: now
      } as PromotionalBanner

      setBanners((current) => [...(current || []), newBanner])
      toast.success('Banner created successfully')
    }

    setIsDialogOpen(false)
    setEditingBanner(null)
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      setBanners((current) => (current || []).filter(b => b.id !== id))
      toast.success('Banner deleted successfully')
    }
  }

  const handleToggleActive = (id: string) => {
    setBanners((current) =>
      (current || []).map(b =>
        b.id === id ? { ...b, isActive: !b.isActive, updatedAt: new Date().toISOString() } : b
      )
    )
    toast.success('Banner status updated')
  }

  const handleMoveUp = (index: number) => {
    if (index === 0) return
    const newBanners = [...sortedBanners]
    const temp = newBanners[index].order
    newBanners[index].order = newBanners[index - 1].order
    newBanners[index - 1].order = temp
    setBanners(newBanners)
  }

  const handleMoveDown = (index: number) => {
    if (index === sortedBanners.length - 1) return
    const newBanners = [...sortedBanners]
    const temp = newBanners[index].order
    newBanners[index].order = newBanners[index + 1].order
    newBanners[index + 1].order = temp
    setBanners(newBanners)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Banner Management</h2>
          <p className="text-muted-foreground">
            Manage promotional banners that appear on the homepage carousel
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} size="lg">
              <Plus size={20} weight="bold" className="mr-2" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBanner ? 'Edit Banner' : 'Create New Banner'}</DialogTitle>
              <DialogDescription>
                Configure the banner content and appearance
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Discover the Freshest Picks"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtitle">Subtitle</Label>
                <Textarea
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="Farm-to-Table Vegetables & Fruits, Delivered in Bhubaneswar"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ctaText">Button Text</Label>
                  <Input
                    id="ctaText"
                    value={formData.ctaText}
                    onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                    placeholder="Shop Now"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ctaLink">Button Link</Label>
                  <Input
                    id="ctaLink"
                    value={formData.ctaLink}
                    onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                    placeholder="#products"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL *</Label>
                <Input
                  id="imageUrl"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://example.com/banner-image.jpg"
                />
                <p className="text-xs text-muted-foreground">
                  Recommended size: 1920x600px or similar 3:1 aspect ratio
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="backgroundColor">Background Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="backgroundColor"
                      type="color"
                      value={formData.backgroundColor}
                      onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={formData.backgroundColor}
                      onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                      placeholder="#10b981"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="textColor">Text Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="textColor"
                      type="color"
                      value={formData.textColor}
                      onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={formData.textColor}
                      onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                      placeholder="#ffffff"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date (Optional)</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate ? new Date(formData.startDate).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date (Optional)</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={formData.endDate ? new Date(formData.endDate).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {editingBanner ? 'Update Banner' : 'Create Banner'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>How banners will appear on the homepage</CardDescription>
        </CardHeader>
        <CardContent>
          {sortedBanners.filter(b => b.isActive).length > 0 ? (
            <BannerCarousel banners={sortedBanners} autoPlayInterval={3000} />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ImageSquare size={64} className="text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No active banners to display</p>
              <p className="text-sm text-muted-foreground">Create a banner to see the preview</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Banners</CardTitle>
          <CardDescription>
            Manage banner order and visibility. Banners are displayed in the order below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sortedBanners.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No banners created yet. Click "Add Banner" to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {sortedBanners.map((banner, index) => (
                <Card key={banner.id} className="overflow-hidden">
                  <div className="flex items-center gap-4 p-4">
                    <div className="flex flex-col gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                      >
                        <ArrowUp size={16} weight="bold" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === sortedBanners.length - 1}
                      >
                        <ArrowDown size={16} weight="bold" />
                      </Button>
                    </div>

                    <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      {banner.imageUrl ? (
                        <img 
                          src={banner.imageUrl} 
                          alt={banner.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageSquare size={32} className="text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{banner.title}</h3>
                        <Badge variant={banner.isActive ? 'default' : 'secondary'}>
                          {banner.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      {banner.subtitle && (
                        <p className="text-sm text-muted-foreground truncate">{banner.subtitle}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>Order: {banner.order}</span>
                        {banner.startDate && (
                          <span>Starts: {new Date(banner.startDate).toLocaleDateString()}</span>
                        )}
                        {banner.endDate && (
                          <span>Ends: {new Date(banner.endDate).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleToggleActive(banner.id)}
                      >
                        {banner.isActive ? (
                          <Eye size={18} weight="bold" />
                        ) : (
                          <EyeSlash size={18} weight="bold" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleOpenDialog(banner)}
                      >
                        <PencilSimple size={18} weight="bold" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(banner.id)}
                      >
                        <Trash size={18} weight="bold" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
