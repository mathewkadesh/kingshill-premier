import { useState, useEffect, useCallback } from 'react'
import { initializeFirebase } from '@/lib/firebase'
import {
  productsService,
  ordersService,
  usersService,
  couponsService,
  campaignsService,
  bannersService,
  tagsService
} from '@/lib/firestore'

let initialized = false

export function useFirestore() {
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialized) {
      setIsConnected(true)
      return
    }

    try {
      initializeFirebase()
      initialized = true
      setIsConnected(true)
      console.log('✅ Firebase Firestore initialized successfully')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize Firebase'
      setError(errorMessage)
      console.error('❌ Firebase initialization error:', err)
    }
  }, [])

  return {
    isConnected,
    error,
    products: productsService,
    orders: ordersService,
    users: usersService,
    coupons: couponsService,
    campaigns: campaignsService,
    banners: bannersService,
    tags: tagsService
  }
}

export function useFirestoreCollection<T>(
  fetchFn: () => Promise<T[]>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data'
      setError(errorMessage)
      console.error('Firestore fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    refresh()
  }, [refresh, ...dependencies])

  return { data, loading, error, refresh }
}

export function useFirestoreDocument<T>(
  fetchFn: () => Promise<T | null>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch document'
      setError(errorMessage)
      console.error('Firestore fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    refresh()
  }, [refresh, ...dependencies])

  return { data, loading, error, refresh }
}

export function useFirestoreRealtimeCollection<T>(
  subscribeFn: (callback: (data: T[]) => void) => (() => void),
  dependencies: any[] = []
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    
    try {
      const unsubscribe = subscribeFn((newData) => {
        setData(newData)
        setLoading(false)
      })

      return () => {
        unsubscribe()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to subscribe to collection'
      setError(errorMessage)
      setLoading(false)
      console.error('Firestore subscription error:', err)
    }
  }, dependencies)

  return { data, loading, error }
}

export function useFirestoreRealtimeDocument<T>(
  subscribeFn: (callback: (data: T | null) => void) => (() => void),
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!subscribeFn) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const unsubscribe = subscribeFn((newData) => {
        setData(newData)
        setLoading(false)
      })

      return () => {
        unsubscribe()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to subscribe to document'
      setError(errorMessage)
      setLoading(false)
      console.error('Firestore subscription error:', err)
    }
  }, dependencies)

  return { data, loading, error }
}

