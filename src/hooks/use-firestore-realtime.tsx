import { useState, useEffect } from 'react'

type Unsubscribe = () => void
type DocumentData = Record<string, any>

export function useFirestoreRealtimeCollection<T extends DocumentData>(
  collectionName: string,
  queryConstraints: any[] = []
) {
  const [data, setData] = useState<(T & { id: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(false)
    return () => {}
  }, [collectionName, JSON.stringify(queryConstraints)])

  return { data, loading, error }
}

export function useFirestoreRealtimeDocument<T extends DocumentData>(
  collectionName: string,
  documentId: string | null
) {
  const [data, setData] = useState<(T & { id: string }) | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!documentId) {
      setData(null)
      setLoading(false)
      return
    }

    setLoading(false)
    return () => {}
  }, [collectionName, documentId])

  return { data, loading, error }
}

export function useRealtimeProducts() {
  return useFirestoreRealtimeCollection('products', [])
}

export function useRealtimeProduct(productId: string | null) {
  return useFirestoreRealtimeDocument('products', productId)
}

export function useRealtimeOrders() {
  return useFirestoreRealtimeCollection('orders', [])
}

export function useRealtimeOrder(orderId: string | null) {
  return useFirestoreRealtimeDocument('orders', orderId)
}

export function useRealtimePendingOrders() {
  return useFirestoreRealtimeCollection('orders', [])
}

export function useRealtimeUserOrders(userId: string | null) {
  const queryConstraints = userId ? [] : []
  return useFirestoreRealtimeCollection('orders', queryConstraints)
}

export function useRealtimeBanners() {
  return useFirestoreRealtimeCollection('banners', [])
}

export function useRealtimeTags() {
  return useFirestoreRealtimeCollection('tags', [])
}

export function useRealtimeCoupons() {
  return useFirestoreRealtimeCollection('coupons', [])
}

export function useRealtimeCampaigns() {
  return useFirestoreRealtimeCollection('campaigns', [])
}

export function useRealtimeLowStock(threshold: number = 10) {
  return useFirestoreRealtimeCollection('products', [])
}

export function useRealtimeTodayOrders() {
  return useFirestoreRealtimeCollection('orders', [])
}
