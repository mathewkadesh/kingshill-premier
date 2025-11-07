import { useState, useEffect } from 'react'
import { PromotionalBanner } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface BannerCarouselProps {
  banners: PromotionalBanner[]
  autoPlayInterval?: number
  onBannerClick?: (banner: PromotionalBanner) => void
}

export function BannerCarousel({ 
  banners, 
  autoPlayInterval = 5000,
  onBannerClick 
}: BannerCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  const activeBanners = banners.filter(b => {
    if (!b.isActive) return false
    const now = new Date()
    if (b.startDate && new Date(b.startDate) > now) return false
    if (b.endDate && new Date(b.endDate) < now) return false
    return true
  }).sort((a, b) => a.order - b.order)

  useEffect(() => {
    if (activeBanners.length <= 1 || isHovered) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length)
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [activeBanners.length, autoPlayInterval, isHovered])

  if (activeBanners.length === 0) {
    return null
  }

  const goToPrevious = () => {
    setCurrentIndex((prev) => 
      prev === 0 ? activeBanners.length - 1 : prev - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const currentBanner = activeBanners[currentIndex]

  return (
    <div 
      className="relative w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden rounded-2xl">
        <Card 
          className={cn(
            "relative overflow-hidden border-2 cursor-pointer transition-transform hover:scale-[1.01]",
            "h-[300px] md:h-[400px]"
          )}
          style={{
            backgroundColor: currentBanner.backgroundColor || 'var(--color-primary)',
            color: currentBanner.textColor || 'var(--color-primary-foreground)'
          }}
          onClick={() => onBannerClick?.(currentBanner)}
        >
          <div className="absolute inset-0">
            {currentBanner.imageUrl && (
              <img
                src={currentBanner.imageUrl}
                alt={currentBanner.title}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30" />
          </div>

          <div className="relative h-full flex flex-col justify-center px-8 md:px-12 lg:px-16 z-10">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 text-white drop-shadow-lg">
              {currentBanner.title}
            </h2>
            
            {currentBanner.subtitle && (
              <p className="text-lg md:text-xl lg:text-2xl mb-6 md:mb-8 text-white/90 max-w-2xl drop-shadow">
                {currentBanner.subtitle}
              </p>
            )}
            
            {currentBanner.ctaText && (
              <div>
                <Button 
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 font-semibold text-base md:text-lg px-6 md:px-8 h-12 md:h-14 rounded-xl shadow-xl"
                >
                  {currentBanner.ctaText}
                </Button>
              </div>
            )}
          </div>
        </Card>

        {activeBanners.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-foreground rounded-full w-10 h-10 md:w-12 md:h-12 shadow-lg z-20"
              onClick={(e) => {
                e.stopPropagation()
                goToPrevious()
              }}
            >
              <CaretLeft size={24} weight="bold" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-foreground rounded-full w-10 h-10 md:w-12 md:h-12 shadow-lg z-20"
              onClick={(e) => {
                e.stopPropagation()
                goToNext()
              }}
            >
              <CaretRight size={24} weight="bold" />
            </Button>
          </>
        )}
      </div>

      {activeBanners.length > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {activeBanners.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                "h-2 rounded-full transition-all",
                index === currentIndex 
                  ? "w-8 bg-primary" 
                  : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
