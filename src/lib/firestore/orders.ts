import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  limit,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore'
import { getFirebaseDb } from '@/lib/firebase'
import { Order, OrderStatus } from '@/lib/types'

const COLLECTION_NAME = 'orders'

export const ordersService = {
  async getAll(): Promise<Order[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
    } as Order))
  },

  async getById(id: string): Promise<Order | null> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      collectedAt: docSnap.data().collectedAt?.toDate?.()?.toISOString()
    } as Order
  },

  async getByOrderNumber(orderNumber: string): Promise<Order | null> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('orderNumber', '==', orderNumber),
      limit(1)
    )
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) {
      return null
    }
    
    const docSnap = querySnapshot.docs[0]
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      collectedAt: docSnap.data().collectedAt?.toDate?.()?.toISOString()
    } as Order
  },

  async getByCustomerId(customerId: string): Promise<Order[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
    } as Order))
  },

  async getByStatus(status: OrderStatus): Promise<Order[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
    } as Order))
  },

  async getByDateRange(startDate: Date, endDate: Date): Promise<Order[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('createdAt', '>=', Timestamp.fromDate(startDate)),
      where('createdAt', '<=', Timestamp.fromDate(endDate)),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
    } as Order))
  },

  async getTodayOrders(): Promise<Order[]> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    return this.getByDateRange(today, tomorrow)
  },

  async create(order: Omit<Order, 'id' | 'createdAt'>): Promise<string> {
    const db = getFirebaseDb()
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...order,
      createdAt: Timestamp.now()
    })
    return docRef.id
  },

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    const updates: any = { status }
    
    if (status === 'collected') {
      updates.collectedAt = Timestamp.now()
    }
    
    await updateDoc(docRef, updates)
  },

  async update(id: string, updates: Partial<Order>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await updateDoc(docRef, updates)
  },

  async getStats(): Promise<{
    totalOrders: number
    pendingOrders: number
    totalRevenue: number
    todayOrders: number
  }> {
    const allOrders = await this.getAll()
    const todayOrders = await this.getTodayOrders()
    const pendingOrders = allOrders.filter(o => o.status === 'pending_collection')
    
    const totalRevenue = allOrders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0)
    
    return {
      totalOrders: allOrders.length,
      pendingOrders: pendingOrders.length,
      totalRevenue,
      todayOrders: todayOrders.length
    }
  },

  subscribeToAll(callback: (orders: Order[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'))
    
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
      } as Order))
      callback(orders)
    })
  },

  subscribeToOrder(id: string, callback: (order: Order | null) => void): Unsubscribe {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    
    return onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const order = {
          id: snapshot.id,
          ...snapshot.data(),
          createdAt: snapshot.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
          collectedAt: snapshot.data().collectedAt?.toDate?.()?.toISOString()
        } as Order
        callback(order)
      } else {
        callback(null)
      }
    })
  },

  subscribeToUserOrders(customerId: string, callback: (orders: Order[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    )
    
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
      } as Order))
      callback(orders)
    })
  },

  subscribeToStatus(status: OrderStatus, callback: (orders: Order[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    )
    
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
      } as Order))
      callback(orders)
    })
  },

  subscribeToToday(callback: (orders: Order[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const q = query(
      collection(db, COLLECTION_NAME),
      where('createdAt', '>=', Timestamp.fromDate(today)),
      orderBy('createdAt', 'desc')
    )
    
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        collectedAt: doc.data().collectedAt?.toDate?.()?.toISOString()
      } as Order))
      callback(orders)
    })
  }
}
