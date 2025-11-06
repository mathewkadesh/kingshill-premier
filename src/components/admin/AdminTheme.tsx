import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Palette, Check } from '@phosphor-icons/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SeasonalTheme } from '@/lib/types'
import { SEASONAL_THEMES, applyTheme } from '@/lib/themes'
import { toast } from 'sonner'

export function AdminTheme() {
  const [activeTheme, setActiveTheme] = useKV<SeasonalTheme>('active-theme', 'default')
  const [previewTheme, setPreviewTheme] = useState<SeasonalTheme | null>(null)

  const handleApplyTheme = (theme: SeasonalTheme) => {
    setActiveTheme(theme)
    applyTheme(theme)
    setPreviewTheme(null)
    toast.success(`${SEASONAL_THEMES[theme].name} theme applied!`)
  }

  const handlePreviewTheme = (theme: SeasonalTheme) => {
    setPreviewTheme(theme)
    applyTheme(theme)
  }

  const handleCancelPreview = () => {
    if (previewTheme) {
      applyTheme(activeTheme || 'default')
      setPreviewTheme(null)
    }
  }

  const currentTheme = previewTheme || activeTheme || 'default'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Theme Management</h2>
        <p className="text-muted-foreground">
          Choose a seasonal theme for your store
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

          return (
            <Card 
              key={themeKey}
              className={`relative transition-all ${
                isActive 
                  ? 'border-primary shadow-lg' 
                  : isPreviewing 
                  ? 'border-warning' 
                  : 'hover:border-primary/50'
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Palette size={20} />
                      {theme.name}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {theme.description}
                    </CardDescription>
                  </div>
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
                        style={{ background: theme.colors.primary }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Primary</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: theme.colors.secondary }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Second</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: theme.colors.accent }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Accent</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: theme.colors.background }}
                      />
                      <p className="text-xs text-center text-muted-foreground">BG</p>
                    </div>
                    <div className="space-y-1">
                      <div 
                        className="w-full h-12 rounded-md border shadow-sm"
                        style={{ background: theme.colors.foreground }}
                      />
                      <p className="text-xs text-center text-muted-foreground">Text</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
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
                      className="w-full"
                      disabled
                    >
                      <Check size={16} className="mr-2" />
                      Currently Active
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base">How Themes Work</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 text-muted-foreground">
          <p>
            • Themes change the color scheme across your entire store instantly
          </p>
          <p>
            • Use "Preview" to see how a theme looks before applying it
          </p>
          <p>
            • The active theme is visible to all customers on the store homepage
          </p>
          <p>
            • You can switch themes at any time to match seasons or events
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
