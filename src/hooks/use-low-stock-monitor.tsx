import { useState, useEffect, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Product } from '@/lib/types'
import { toast } from 'sonner'

interface StockAlert {
  productId: string
  productName: string
  previousStock: number
  currentStock: number
  alertType: 'critical' | 'low' | 'restocked'
  timestamp: number
}

interface UseLowStockMonitorOptions {
  threshold?: number
  enableNotifications?: boolean
  enableSound?: boolean
}

export function useLowStockMonitor(options: UseLowStockMonitorOptions = {}) {
  const { threshold = 10, enableNotifications = true, enableSound = false } = options
  
  const [products] = useKV<Product[]>('products', [])
  const [alerts, setAlerts] = useState<StockAlert[]>([])
  const previousStockRef = useRef<Record<string, number>>({})
  const audioContextRef = useRef<AudioContext | null>(null)

  const playAlertSound = (type: 'critical' | 'low' | 'restocked') => {
    if (!enableSound) return
    
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }
    
    const context = audioContextRef.current
    const oscillator = context.createOscillator()
    const gainNode = context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(context.destination)
    
    if (type === 'critical') {
      oscillator.frequency.setValueAtTime(800, context.currentTime)
      oscillator.frequency.setValueAtTime(400, context.currentTime + 0.1)
      gainNode.gain.setValueAtTime(0.3, context.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3)
      oscillator.start(context.currentTime)
      oscillator.stop(context.currentTime + 0.3)
    } else if (type === 'low') {
      oscillator.frequency.setValueAtTime(600, context.currentTime)
      gainNode.gain.setValueAtTime(0.2, context.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2)
      oscillator.start(context.currentTime)
      oscillator.stop(context.currentTime + 0.2)
    } else {
      oscillator.frequency.setValueAtTime(400, context.currentTime)
      oscillator.frequency.setValueAtTime(600, context.currentTime + 0.05)
      oscillator.frequency.setValueAtTime(800, context.currentTime + 0.1)
      gainNode.gain.setValueAtTime(0.2, context.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2)
      oscillator.start(context.currentTime)
      oscillator.stop(context.currentTime + 0.2)
    }
  }

  useEffect(() => {
    if (!products || products.length === 0) return

    const activeProducts = products.filter(p => p.isActive)
    const newAlerts: StockAlert[] = []

    activeProducts.forEach(product => {
      const previousStock = previousStockRef.current[product.id]
      
      if (previousStock !== undefined && previousStock !== product.stock) {
        if (previousStock > 0 && product.stock === 0) {
          const alert: StockAlert = {
            productId: product.id,
            productName: product.name,
            previousStock,
            currentStock: product.stock,
            alertType: 'critical',
            timestamp: Date.now()
          }
          newAlerts.push(alert)
          
          if (enableNotifications) {
            playAlertSound('critical')
            toast.error('Critical Stock Alert', {
              description: `"${product.name}" is now out of stock!`,
              duration: 10000,
            })
          }
        }
        else if (previousStock > threshold && product.stock <= threshold && product.stock > 0) {
          const alert: StockAlert = {
            productId: product.id,
            productName: product.name,
            previousStock,
            currentStock: product.stock,
            alertType: 'low',
            timestamp: Date.now()
          }
          newAlerts.push(alert)
          
          if (enableNotifications) {
            playAlertSound('low')
            toast.warning('Low Stock Alert', {
              description: `"${product.name}" is running low (${product.stock} units remaining)`,
              duration: 5000,
            })
          }
        }
        else if (previousStock <= threshold && product.stock > threshold) {
          const alert: StockAlert = {
            productId: product.id,
            productName: product.name,
            previousStock,
            currentStock: product.stock,
            alertType: 'restocked',
            timestamp: Date.now()
          }
          newAlerts.push(alert)
          
          if (enableNotifications) {
            playAlertSound('restocked')
            toast.success('Stock Replenished', {
              description: `"${product.name}" has been restocked (${product.stock} units)`,
              duration: 3000,
            })
          }
        }
      }
      
      previousStockRef.current[product.id] = product.stock
    })

    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev].slice(0, 50))
    }
  }, [products, threshold, enableNotifications, enableSound])

  const clearAlerts = () => {
    setAlerts([])
  }

  const getLowStockProducts = () => {
    return (products || [])
      .filter(p => p.isActive && p.stock > 0 && p.stock <= threshold)
      .sort((a, b) => a.stock - b.stock)
  }

  const getCriticalStockProducts = () => {
    return (products || [])
      .filter(p => p.isActive && p.stock === 0)
  }

  const getStockStats = () => {
    const activeProducts = (products || []).filter(p => p.isActive)
    return {
      total: activeProducts.length,
      critical: activeProducts.filter(p => p.stock === 0).length,
      low: activeProducts.filter(p => p.stock > 0 && p.stock <= threshold).length,
      healthy: activeProducts.filter(p => p.stock > threshold).length,
    }
  }

  return {
    alerts,
    clearAlerts,
    getLowStockProducts,
    getCriticalStockProducts,
    getStockStats,
    threshold
  }
}
