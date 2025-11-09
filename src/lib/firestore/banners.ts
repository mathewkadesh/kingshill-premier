import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore'
import { getFirebaseDb } from '@/lib/firebase'
import { PromotionalBanner } from '@/lib/types'

const COLLECTION_NAME = 'banners'

export const bannersService = {
  async getAll(): Promise<PromotionalBanner[]> {
    const db = getFirebaseDb()
    const q = query(collection(db, COLLECTION_NAME), orderBy('order'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as PromotionalBanner))
  },

  async getActive(): Promise<PromotionalBanner[]> {
    const db = getFirebaseDb()
    const now = new Date()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('isActive', '==', true),
      orderBy('order')
    )
    const querySnapshot = await getDocs(q)
    
    return querySnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      } as PromotionalBanner))
      .filter(banner => {
        if (!banner.startDate || !banner.endDate) return true
        const startDate = new Date(banner.startDate)
        const endDate = new Date(banner.endDate)
        return startDate <= now && endDate >= now
      })
  },

  async getById(id: string): Promise<PromotionalBanner | null> {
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
      updatedAt: docSnap.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as PromotionalBanner
  },

  async create(banner: Omit<PromotionalBanner, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const db = getFirebaseDb()
    const now = Timestamp.now()
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...banner,
      createdAt: now,
      updatedAt: now
    })
    return docRef.id
  },

  async update(id: string, updates: Partial<PromotionalBanner>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    })
  },

  async delete(id: string): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await deleteDoc(docRef)
  },

  async reorder(bannerId: string, newOrder: number): Promise<void> {
    await this.update(bannerId, { order: newOrder })
  }
}
