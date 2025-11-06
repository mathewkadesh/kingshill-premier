import { SeasonalTheme, EnhancedTheme, ThemeColors } from './types'

export const SEASONAL_THEMES: Record<SeasonalTheme, EnhancedTheme> = {
  default: {
    name: 'Default',
    description: 'Clean and professional design',
    colors: {
      primary: 'oklch(0.50 0.15 145)',
      secondary: 'oklch(0.97 0.005 145)',
      accent: 'oklch(0.50 0.15 145)',
      background: 'oklch(0.99 0.01 145)',
      foreground: 'oklch(0.20 0.02 145)'
    },
    visuals: {
      emoji: '🛒',
      backgroundEmojis: ['🛒', '🥬', '🥕', '🍞', '🧃'],
      backgroundPattern: 'dots'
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
    },
    visuals: {
      emoji: '🎄',
      backgroundEmojis: ['🎄', '🎅', '🎁', '⛄', '❄️', '🔔', '🌟', '🦌'],
      backgroundPattern: 'snowflakes',
      imageUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=400&h=300&fit=crop'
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
    },
    visuals: {
      emoji: '🎃',
      backgroundEmojis: ['🎃', '👻', '🦇', '🕷️', '🕸️', '💀', '🌙', '🧙'],
      backgroundPattern: 'spiderwebs',
      imageUrl: 'https://images.unsplash.com/photo-1509557965875-b88c97052f0e?w=400&h=300&fit=crop'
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
    },
    visuals: {
      emoji: '💝',
      backgroundEmojis: ['💝', '💕', '💖', '💗', '💘', '💓', '🌹', '💐', '🎀', '💋'],
      backgroundPattern: 'hearts',
      imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&h=300&fit=crop'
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
    },
    visuals: {
      emoji: '🐰',
      backgroundEmojis: ['🐰', '🥚', '🐣', '🌷', '🌸', '🌼', '🦋', '🐝'],
      backgroundPattern: 'flowers',
      imageUrl: 'https://images.unsplash.com/photo-1585759071429-0a3d2f0845f4?w=400&h=300&fit=crop'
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
    },
    visuals: {
      emoji: '☀️',
      backgroundEmojis: ['☀️', '🌊', '🏖️', '🍉', '🍦', '🌴', '🕶️', '🏄'],
      backgroundPattern: 'waves',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop'
    }
  },
  spring: {
    name: 'Spring',
    description: 'Fresh blooms and new beginnings',
    colors: {
      primary: 'oklch(0.60 0.18 145)',
      secondary: 'oklch(0.90 0.08 120)',
      accent: 'oklch(0.75 0.15 340)',
      background: 'oklch(0.98 0.01 120)',
      foreground: 'oklch(0.25 0.02 145)'
    },
    visuals: {
      emoji: '🌸',
      backgroundEmojis: ['🌸', '🌺', '🌻', '🌷', '🌼', '🦋', '🐝', '☘️', '🌿', '💐'],
      backgroundPattern: 'petals',
      imageUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400&h=300&fit=crop'
    }
  },
  blackfriday: {
    name: 'Black Friday',
    description: 'Bold deals and dramatic savings',
    colors: {
      primary: 'oklch(0.25 0.01 270)',
      secondary: 'oklch(0.65 0.25 25)',
      accent: 'oklch(0.75 0.20 85)',
      background: 'oklch(0.15 0.01 270)',
      foreground: 'oklch(0.98 0.005 60)'
    },
    visuals: {
      emoji: '🏷️',
      backgroundEmojis: ['🏷️', '💰', '💸', '🔥', '⚡', '💳', '🛍️', '📢'],
      backgroundPattern: 'lightning',
      imageUrl: 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=400&h=300&fit=crop'
    }
  }
}

export function applyTheme(theme: SeasonalTheme, customColors?: Partial<ThemeColors>) {
  const themeData = SEASONAL_THEMES[theme]
  const colors = customColors ? { ...themeData.colors, ...customColors } : themeData.colors
  const root = document.documentElement

  root.style.setProperty('--primary', colors.primary)
  root.style.setProperty('--secondary', colors.secondary)
  root.style.setProperty('--accent', colors.accent)
  root.style.setProperty('--background', colors.background)
  root.style.setProperty('--foreground', colors.foreground)
  
  root.setAttribute('data-theme', theme)
  
  applyBackgroundEmojis(theme)
}

function applyBackgroundEmojis(theme: SeasonalTheme) {
  const existing = document.getElementById('theme-bg-emojis')
  if (existing) {
    existing.remove()
  }

  if (theme === 'default') return

  const themeData = SEASONAL_THEMES[theme]
  const container = document.createElement('div')
  container.id = 'theme-bg-emojis'
  container.className = 'theme-background-emojis'
  
  const emojiCount = 15
  for (let i = 0; i < emojiCount; i++) {
    const emoji = themeData.visuals.backgroundEmojis[i % themeData.visuals.backgroundEmojis.length]
    const span = document.createElement('span')
    span.textContent = emoji
    span.className = 'theme-emoji'
    span.style.left = `${Math.random() * 100}%`
    span.style.top = `${Math.random() * 100}%`
    span.style.animationDelay = `${Math.random() * 5}s`
    span.style.fontSize = `${Math.random() * 20 + 20}px`
    span.style.opacity = `${Math.random() * 0.3 + 0.1}`
    container.appendChild(span)
  }
  
  document.body.appendChild(container)
}
