import { SeasonalTheme, ThemeColors } from './types'

export const SEASONAL_THEMES: Record<SeasonalTheme, { name: string; description: string; colors: ThemeColors }> = {
  default: {
    name: 'Default',
    description: 'Clean and professional design',
    colors: {
      primary: 'oklch(0.50 0.22 25)',
      secondary: 'oklch(0.95 0.01 20)',
      accent: 'oklch(0.55 0.24 25)',
      background: 'oklch(1 0 0)',
      foreground: 'oklch(0.25 0.01 20)'
    }
  },
  christmas: {
    name: 'Christmas',
    description: 'Festive red and green theme',
    colors: {
      primary: 'oklch(0.45 0.20 25)',
      secondary: 'oklch(0.50 0.15 145)',
      accent: 'oklch(0.75 0.05 25)',
      background: 'oklch(0.98 0.01 25)',
      foreground: 'oklch(0.25 0.01 20)'
    }
  },
  halloween: {
    name: 'Halloween',
    description: 'Spooky orange and purple theme',
    colors: {
      primary: 'oklch(0.60 0.20 45)',
      secondary: 'oklch(0.45 0.15 295)',
      accent: 'oklch(0.30 0.10 295)',
      background: 'oklch(0.15 0.02 295)',
      foreground: 'oklch(0.95 0.01 45)'
    }
  },
  valentine: {
    name: "Valentine's Day",
    description: 'Romantic pink and red theme',
    colors: {
      primary: 'oklch(0.55 0.22 15)',
      secondary: 'oklch(0.85 0.12 350)',
      accent: 'oklch(0.70 0.18 350)',
      background: 'oklch(0.98 0.01 350)',
      foreground: 'oklch(0.25 0.01 15)'
    }
  },
  easter: {
    name: 'Easter',
    description: 'Pastel spring colors',
    colors: {
      primary: 'oklch(0.70 0.15 145)',
      secondary: 'oklch(0.85 0.10 85)',
      accent: 'oklch(0.75 0.15 295)',
      background: 'oklch(0.98 0.01 85)',
      foreground: 'oklch(0.30 0.02 145)'
    }
  },
  summer: {
    name: 'Summer',
    description: 'Bright and sunny theme',
    colors: {
      primary: 'oklch(0.65 0.20 85)',
      secondary: 'oklch(0.70 0.18 195)',
      accent: 'oklch(0.75 0.15 45)',
      background: 'oklch(0.97 0.02 85)',
      foreground: 'oklch(0.25 0.01 195)'
    }
  }
}

export function applyTheme(theme: SeasonalTheme) {
  const themeColors = SEASONAL_THEMES[theme].colors
  const root = document.documentElement

  root.style.setProperty('--primary', themeColors.primary)
  root.style.setProperty('--secondary', themeColors.secondary)
  root.style.setProperty('--accent', themeColors.accent)
  root.style.setProperty('--background', themeColors.background)
  root.style.setProperty('--foreground', themeColors.foreground)
}
