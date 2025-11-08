import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Plus, Pencil, Trash, Tag } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { ProductTag } from '@/lib/types'
import { generateId } from '@/lib/cart-utils'
import { toast } from 'sonner'

const PRESET_COLORS = [
  { bg: 'oklch(0.95 0.05 145)', fg: 'oklch(0.35 0.15 145)', name: 'Green' },
  { bg: 'oklch(0.95 0.05 25)', fg: 'oklch(0.40 0.20 25)', name: 'Red' },
  { bg: 'oklch(0.95 0.05 65)', fg: 'oklch(0.40 0.15 65)', name: 'Orange' },
  { bg: 'oklch(0.95 0.05 265)', fg: 'oklch(0.40 0.15 265)', name: 'Blue' },
  { bg: 'oklch(0.95 0.05 330)', fg: 'oklch(0.40 0.18 330)', name: 'Pink' },
  { bg: 'oklch(0.95 0.05 295)', fg: 'oklch(0.40 0.15 295)', name: 'Purple' },
  { bg: 'oklch(0.95 0.05 125)', fg: 'oklch(0.40 0.15 125)', name: 'Teal' },
  { bg: 'oklch(0.95 0.02 0)', fg: 'oklch(0.30 0.02 0)', name: 'Gray' },
]

export function AdminTags() {
  const [tags, setTags] = useKV<ProductTag[]>('product-tags', [])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<ProductTag | null>(null)
  
  const [formData, setFormData] = useState<Partial<ProductTag>>({
    name: '',
    color: PRESET_COLORS[0].fg,
    backgroundColor: PRESET_COLORS[0].bg,
    icon: '',
  })

  const handleOpenDialog = (tag?: ProductTag) => {
    if (tag) {
      setEditingTag(tag)
      setFormData(tag)
    } else {
      setEditingTag(null)
      setFormData({
        name: '',
        color: PRESET_COLORS[0].fg,
        backgroundColor: PRESET_COLORS[0].bg,
        icon: '',
      })
    }
    setIsDialogOpen(true)
  }

  const handleColorPresetSelect = (preset: typeof PRESET_COLORS[0]) => {
    setFormData({
      ...formData,
      color: preset.fg,
      backgroundColor: preset.bg,
    })
  }

  const handleSave = () => {
    if (!formData.name?.trim()) {
      toast.error('Please enter a tag name')
      return
    }

    const tagName = formData.name.trim()

    const isDuplicate = (tags || []).some(
      t => t.name.toLowerCase() === tagName.toLowerCase() && 
      (!editingTag || t.id !== editingTag.id)
    )

    if (isDuplicate) {
      toast.error('A tag with this name already exists')
      return
    }

    if (editingTag) {
      setTags((currentTags = []) =>
        currentTags.map(t =>
          t.id === editingTag.id
            ? { ...formData as ProductTag, id: t.id }
            : t
        )
      )
      toast.success('Tag updated successfully')
    } else {
      const newTag: ProductTag = {
        id: generateId(),
        name: tagName,
        color: formData.color || PRESET_COLORS[0].fg,
        backgroundColor: formData.backgroundColor || PRESET_COLORS[0].bg,
        icon: formData.icon || '',
      }
      setTags((currentTags = []) => [...currentTags, newTag])
      toast.success('Tag created successfully')
    }

    setIsDialogOpen(false)
    setEditingTag(null)
  }

  const handleDelete = (tagId: string) => {
    if (confirm('Are you sure you want to delete this tag? It will be removed from all products.')) {
      setTags((currentTags = []) => currentTags.filter(t => t.id !== tagId))
      toast.success('Tag deleted')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-2">Product Tags</h2>
          <p className="text-muted-foreground">
            Create and manage tags to organize and highlight products
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus size={20} className="mr-2" />
          Create Tag
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tag Preview</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Colors</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(tags || []).length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No tags yet. Create your first tag to start organizing products.
                </TableCell>
              </TableRow>
            ) : (
              (tags || []).map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell>
                    <Badge
                      style={{
                        backgroundColor: tag.backgroundColor,
                        color: tag.color,
                      }}
                    >
                      {tag.icon && <span className="mr-1">{tag.icon}</span>}
                      {tag.name}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{tag.name}</TableCell>
                  <TableCell>
                    {tag.icon ? (
                      <span className="text-2xl">{tag.icon}</span>
                    ) : (
                      <span className="text-muted-foreground text-sm">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <div className="flex items-center gap-1">
                        <div 
                          className="w-4 h-4 rounded border border-border"
                          style={{ backgroundColor: tag.backgroundColor }}
                        />
                        <span className="text-xs text-muted-foreground">BG</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div 
                          className="w-4 h-4 rounded border border-border"
                          style={{ backgroundColor: tag.color }}
                        />
                        <span className="text-xs text-muted-foreground">Text</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(tag)}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(tag.id)}
                      >
                        <Trash size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingTag ? 'Edit Tag' : 'Create New Tag'}
            </DialogTitle>
            <DialogDescription>
              {editingTag ? 'Update tag information' : 'Create a tag to categorize and highlight products'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tag-name">Tag Name *</Label>
              <Input
                id="tag-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. New, Sale, Organic, Gluten Free"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag-icon">Icon (Emoji - Optional)</Label>
              <Input
                id="tag-icon"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="e.g. ⭐ 🔥 🌱 ✨"
                maxLength={2}
              />
              <p className="text-xs text-muted-foreground">
                Add an emoji to appear before the tag name
              </p>
            </div>

            <div className="space-y-2">
              <Label>Color Preset</Label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_COLORS.map((preset) => (
                  <Button
                    key={preset.name}
                    variant="outline"
                    size="sm"
                    onClick={() => handleColorPresetSelect(preset)}
                    className="h-auto py-2"
                    style={{
                      backgroundColor: preset.bg,
                      color: preset.fg,
                      borderColor: formData.backgroundColor === preset.bg ? preset.fg : 'transparent',
                      borderWidth: formData.backgroundColor === preset.bg ? '2px' : '1px',
                    }}
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
                <Tag size={20} className="text-muted-foreground" />
                <Badge
                  style={{
                    backgroundColor: formData.backgroundColor,
                    color: formData.color,
                  }}
                >
                  {formData.icon && <span className="mr-1">{formData.icon}</span>}
                  {formData.name || 'Tag Name'}
                </Badge>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex-1">
                {editingTag ? 'Update Tag' : 'Create Tag'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
