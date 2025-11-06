import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Palette, Check, Pencil, X, Sparkle } from '@phosphor-icons/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SeasonalTheme, ThemeColors } from '@/lib/types'
import { SEASONAL_THEMES, applyTheme } from '@/lib/themes'
import { toast } from 'sonner'

export function AdminTheme() {
  const [activeTheme, setActiveTheme] = useKV<SeasonalTheme>('active-theme', 'default')
  const [themeCustomizations, setThemeCustomizations] = useKV<Partial<Record<SeasonalTheme, Partial<ThemeColors>>>>('theme-customizations', {})
  const [previewTheme, setPreviewTheme] = useState<SeasonalTheme | null>(null)
  const [editingTheme, setEditingTheme] = useState<SeasonalTheme | null>(null)
  const [customColors, setCustomColors] = useState<Partial<ThemeColors>>({})

  const handleApplyTheme = (theme: SeasonalTheme) => {
    setActiveTheme(theme)
    const customization = themeCustomizations?.[theme]
    applyTheme(theme, customization)
    setPreviewTheme(null)
    toast.success(`${SEASONAL_THEMES[theme].name} theme applied!`)
  }

  const handlePreviewTheme = (theme: SeasonalTheme) => {
    setPreviewTheme(theme)
    const customization = themeCustomizations?.[theme]
    applyTheme(theme, customization)
  }

  const handleCancelPreview = () => {
    if (previewTheme) {
      const customization = themeCustomizations?.[activeTheme || 'default']
      applyTheme(activeTheme || 'default', customization)
      setPreviewTheme(null)
    }
  }

  const handleOpenColorEditor = (theme: SeasonalTheme) => {
    setEditingTheme(theme)
    setCustomColors(themeCustomizations?.[theme] || {})
  }

  const handleSaveCustomColors = () => {
    if (!editingTheme) return
    
    const hasCustomizations = Object.keys(customColors).length > 0
    
    if (hasCustomizations) {
      setThemeCustomizations((current) => ({
        ...(current || {}),
        [editingTheme]: customColors
      }))
      toast.success('Custom colors saved!')
    } else {
      const updated = { ...(themeCustomizations || {}) }
      delete updated[editingTheme]
      setThemeCustomizations(updated)
      toast.success('Custom colors removed!')
    }
    
    if (editingTheme === activeTheme || editingTheme === previewTheme) {
      applyTheme(editingTheme, hasCustomizations ? customColors : undefined)
    }
    
    setEditingTheme(null)
    setCustomColors({})
  }

  const handleResetColors = () => {
    setCustomColors({})
  }

  const currentTheme = previewTheme || activeTheme || 'default'
  const editingThemeData = editingTheme ? SEASONAL_THEMES[editingTheme] : null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Theme Management</h2>
        <p className="text-muted-foreground">
          Choose a seasonal theme and customize colors for your store
        </p>
      </div>

      {previewTheme && (
        <Card className="border-warning bg-warning/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Previewing: {SEASONAL_THEMES[previewTheme].name}</p>
                <p className="text-sm text-muted-foreground">
                  Click "Apply Theme" to save this theme or "Cancel" to revert
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCancelPreview} variant="outline">
                  Cancel
                </Button>
                <Button onClick={() => handleApplyTheme(previewTheme)}>
                  Apply Theme
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(Object.keys(SEASONAL_THEMES) as SeasonalTheme[]).map((themeKey) => {
          const theme = SEASONAL_THEMES[themeKey]
          const isActive = activeTheme === themeKey
          const isPreviewing = previewTheme === themeKey
          const hasCustomization = !!themeCustomizations?.[themeKey]
          const displayColors = hasCustomization 
            ? { ...theme.colors, ...themeCustomizations?.[themeKey] }
            : theme.colors

          return (
            <Card 
              key={themeKey}
              className={`relative transition-all overflow-hidden ${
                isActive 
                  ? 'border-primary shadow-lg' 
                  : isPreviewing 
                  ? 'border-warning' 
                  : 'hover:border-primary/50'
              }`}
            >
              {theme.visuals.imageUrl && (
                <div className="h-32 overflow-hidden relative">
                  <img 
                    src={theme.visuals.imageUrl} 
                    alt={theme.name}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card" />
                  <div className="absolute top-2 left-2 text-4xl">
                    {theme.visuals.emoji}
                  </div>
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {!theme.visuals.imageUrl && (
                        <span className="text-2xl">{theme.visuals.emoji}</span>
                      )}
                      {theme.name}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {theme.description}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col gap-1">
                    {isActive && (
                      <Badge className="bg-success text-success-foreground">
                        <Check size={14} className="mr-1" />
                        Active
                      </Badge>
                    )}
                    {isPreviewing && (
                      <Badge variant="outline" className="border-warning text-warning">
                        Preview
                      </Badge>
                    )}
                    {hasCustomization && (
                      <Badge variant="outline" className="border-accent text-accent">
                        <Sparkle size={12} className="mr-1" />
                        Custom
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Color Palette
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: displayColors.primary }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Primary</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: displayColors.secondary }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Second</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: displayColors.accent }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Accent</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: displayColors.background }}
                      />
                      <p className="text-xs text-center text-muted-foreground">BG</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: displayColors.foreground }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Text</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Theme Elements
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {theme.visuals.backgroundEmojis.slice(0, 8).map((emoji, idx) => (
                      <span key={idx} className="text-xl">{emoji}</span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleOpenColorEditor(themeKey)}
                  >
                    <Pencil size={14} className="mr-1" />
                    Customize
                  </Button>
                  {!isActive && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={() => handlePreviewTheme(themeKey)}
                        disabled={isPreviewing}
                      >
                        Preview
                      </Button>
                      <Button 
                        size="sm"
                        className="flex-1"
                        onClick={() => handleApplyTheme(themeKey)}
                      >
                        Apply
                      </Button>
                    </>
                  )}
                  {isActive && (
                    <Button 
                      size="sm"
                      className="flex-1"
                      disabled
                    >
                      <Check size={16} className="mr-2" />
                      Active
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Dialog open={!!editingTheme} onOpenChange={() => setEditingTheme(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette size={24} />
              Customize {editingThemeData?.name} Colors
            </DialogTitle>
            <DialogDescription>
              Override default theme colors with your custom OKLCH values. Leave empty to use defaults.
            </DialogDescription>
          </DialogHeader>

          {editingThemeData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="custom-primary">Primary Color</Label>
                  <Input
                    id="custom-primary"
                    placeholder={editingThemeData.colors.primary}
                    value={customColors.primary || ''}
                    onChange={(e) => setCustomColors({ ...customColors, primary: e.target.value })}
                  />
                  <div 
                    className="h-8 rounded border"
                    style={{ background: customColors.primary || editingThemeData.colors.primary }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="custom-secondary">Secondary Color</Label>
                  <Input
                    id="custom-secondary"
                    placeholder={editingThemeData.colors.secondary}
                    value={customColors.secondary || ''}
                    onChange={(e) => setCustomColors({ ...customColors, secondary: e.target.value })}
                  />
                  <div 
                    className="h-8 rounded border"
                    style={{ background: customColors.secondary || editingThemeData.colors.secondary }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="custom-accent">Accent Color</Label>
                  <Input
                    id="custom-accent"
                    placeholder={editingThemeData.colors.accent}
                    value={customColors.accent || ''}
                    onChange={(e) => setCustomColors({ ...customColors, accent: e.target.value })}
                  />
                  <div 
                    className="h-8 rounded border"
                    style={{ background: customColors.accent || editingThemeData.colors.accent }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="custom-background">Background Color</Label>
                  <Input
                    id="custom-background"
                    placeholder={editingThemeData.colors.background}
                    value={customColors.background || ''}
                    onChange={(e) => setCustomColors({ ...customColors, background: e.target.value })}
                  />
                  <div 
                    className="h-8 rounded border"
                    style={{ background: customColors.background || editingThemeData.colors.background }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="custom-foreground">Foreground (Text) Color</Label>
                  <Input
                    id="custom-foreground"
                    placeholder={editingThemeData.colors.foreground}
                    value={customColors.foreground || ''}
                    onChange={(e) => setCustomColors({ ...customColors, foreground: e.target.value })}
                  />
                  <div 
                    className="h-8 rounded border"
                    style={{ background: customColors.foreground || editingThemeData.colors.foreground }}
                  />
                </div>
              </div>

              <Card className="bg-muted/50">
                <CardContent className="pt-4 text-sm space-y-1 text-muted-foreground">
                  <p className="font-semibold text-foreground">OKLCH Format Guide:</p>
                  <p>• Format: oklch(lightness chroma hue)</p>
                  <p>• Example: oklch(0.65 0.20 145)</p>
                  <p>• Lightness: 0-1 (0=black, 1=white)</p>
                  <p>• Chroma: 0-0.4 (saturation)</p>
                  <p>• Hue: 0-360 (color angle)</p>
                </CardContent>
              </Card>

              <div className="flex justify-between gap-2">
                <Button 
                  variant="outline" 
                  onClick={handleResetColors}
                  disabled={Object.keys(customColors).length === 0}
                >
                  <X size={16} className="mr-2" />
                  Reset to Defaults
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setEditingTheme(null)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveCustomColors}>
                    <Check size={16} className="mr-2" />
                    Save Colors
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base">How Themes Work</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 text-muted-foreground">
          <p>
            • Themes change colors and add seasonal decorations across your entire store
          </p>
          <p>
            • Background emojis float subtly in the background for seasonal themes
          </p>
          <p>
            • Click "Customize" to override any theme's colors with your own values
          </p>
          <p>
            • Use "Preview" to see how a theme looks before applying it
          </p>
          <p>
            • The active theme is visible to all customers on the storefront
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
