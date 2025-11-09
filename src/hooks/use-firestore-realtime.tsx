import { useState, useEffect, useCallback } from 'react'
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  QueryConstraint,
  DocumentData,
  Unsubscribe
} from 'firebase/firestore'
import { getFirebaseDb } from '@/lib/firebase'

export function useFirestoreRealtimeCollection<T extends DocumentData>(
  collectionName: string,
  queryConstraints: QueryConstraint[] = []
) {
  const [data, setData] = useState<(T & { id: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined

    const setupListener = async () => {
      try {
        const db = getFirebaseDb()
        const collectionRef = collection(db, collectionName)
        const q = queryConstraints.length > 0 
          ? query(collectionRef, ...queryConstraints)
          : collectionRef

        unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            const items = snapshot.docs.map(doc => {
              const data = doc.data()
              return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
                updatedAt: data.updatedAt?.toDate?.()?.toISOString(),
                collectedAt: data.collectedAt?.toDate?.()?.toISOString()
              } as unknown as T & { id: string }
            })
            
            setData(items)
            setLoading(false)
            setError(null)
          },
          (err) => {
            console.error(`Firestore listener error for ${collectionName}:`, err)
            setError(err.message)
            setLoading(false)
          }
        )
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to setup listener'
        setError(errorMessage)
        setLoading(false)
      }
    }

    setupListener()

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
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

    let unsubscribe: Unsubscribe | undefined

    const setupListener = async () => {
      try {
        const db = getFirebaseDb()
        const docRef = doc(db, collectionName, documentId)

        unsubscribe = onSnapshot(
          docRef,
          (snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.data()
              const docData = {
                id: snapshot.id,
                ...data,
                createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
                updatedAt: data.updatedAt?.toDate?.()?.toISOString(),
                collectedAt: data.collectedAt?.toDate?.()?.toISOString()
              } as unknown as T & { id: string }
              
              setData(docData)
            } else {
              setData(null)
            }
            setLoading(false)
            setError(null)
          },
          (err) => {
            console.error(`Firestore document listener error for ${collectionName}/${documentId}:`, err)
            setError(err.message)
            setLoading(false)
          }
        )
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to setup document listener'
        setError(errorMessage)
        setLoading(false)
      }
    }

    setupListener()

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [collectionName, documentId])

  return { data, loading, error }
}

export function useRealtimeProducts() {
  return useFirestoreRealtimeCollection('products', [
    where('isActive', '==', true),
    orderBy('name', 'asc')
  ])
}

export function useRealtimeProduct(productId: string | null) {
  return useFirestoreRealtimeDocument('products', productId)
}

export function useRealtimeOrders() {
  return useFirestoreRealtimeCollection('orders', [
    orderBy('createdAt', 'desc')
  ])
}

export function useRealtimeOrder(orderId: string | null) {
  return useFirestoreRealtimeDocument('orders', orderId)
}

export function useRealtimePendingOrders() {
  return useFirestoreRealtimeCollection('orders', [
    where('status', '==', 'pending_collection'),
    orderBy('createdAt', 'desc')
  ])
}

export function useRealtimeUserOrders(userId: string | null) {
  const queryConstraints = userId ? [
    where('customerId', '==', userId),
    orderBy('createdAt', 'desc')
  ] : []
  
  return useFirestoreRealtimeCollection('orders', queryConstraints)
}

export function useRealtimeBanners() {
  return useFirestoreRealtimeCollection('banners', [
    where('isActive', '==', true),
    orderBy('order', 'asc')
  ])
}

export function useRealtimeTags() {
  return useFirestoreRealtimeCollection('tags', [
    orderBy('name', 'asc')
  ])
}

export function useRealtimeCoupons() {
  return useFirestoreRealtimeCollection('coupons', [
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  ])
}

export function useRealtimeCampaigns() {
  return useFirestoreRealtimeCollection('campaigns', [
    where('isActive', '==', true),
    orderBy('startDate', 'desc')
  ])
}

export function useRealtimeLowStock(threshold: number = 10) {
  return useFirestoreRealtimeCollection('products', [
    where('stock', '<=', threshold),
    where('isActive', '==', true),
    orderBy('stock', 'asc')
  ])
}

export function useRealtimeTodayOrders() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  return useFirestoreRealtimeCollection('orders', [
    where('createdAt', '>=', today),
    orderBy('createdAt', 'desc')
  ])
}
