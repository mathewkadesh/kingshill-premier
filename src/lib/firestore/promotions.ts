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
import { Coupon, SalesCampaign, PromotionStatus } from '@/lib/types'

const COUPONS_COLLECTION = 'coupons'
const CAMPAIGNS_COLLECTION = 'sales_campaigns'

export const couponsService = {
  async getAll(): Promise<Coupon[]> {
    const db = getFirebaseDb()
    const q = query(collection(db, COUPONS_COLLECTION), orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Coupon))
  },

  async getById(id: string): Promise<Coupon | null> {
    const db = getFirebaseDb()
    const docRef = doc(db, COUPONS_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: docSnap.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Coupon
  },

  async getByCode(code: string): Promise<Coupon | null> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COUPONS_COLLECTION),
      where('code', '==', code.toUpperCase())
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
      updatedAt: docSnap.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Coupon
  },

  async getActive(): Promise<Coupon[]> {
    const db = getFirebaseDb()
    const now = new Date()
    const q = query(
      collection(db, COUPONS_COLLECTION),
      where('isActive', '==', true)
    )
    const querySnapshot = await getDocs(q)
    
    return querySnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      } as Coupon))
      .filter(coupon => {
        const startDate = new Date(coupon.startDate)
        const endDate = new Date(coupon.endDate)
        return startDate <= now && endDate >= now
      })
  },

  async create(coupon: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const db = getFirebaseDb()
    const now = Timestamp.now()
    const docRef = await addDoc(collection(db, COUPONS_COLLECTION), {
      ...coupon,
      code: coupon.code.toUpperCase(),
      createdAt: now,
      updatedAt: now
    })
    return docRef.id
  },

  async update(id: string, updates: Partial<Coupon>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COUPONS_COLLECTION, id)
    const updateData: any = { ...updates, updatedAt: Timestamp.now() }
    
    if (updates.code) {
      updateData.code = updates.code.toUpperCase()
    }
    
    await updateDoc(docRef, updateData)
  },

  async delete(id: string): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COUPONS_COLLECTION, id)
    await deleteDoc(docRef)
  },

  async incrementUsage(id: string): Promise<void> {
    const coupon = await this.getById(id)
    if (!coupon) return
    
    await this.update(id, {
      timesUsed: coupon.timesUsed + 1
    })
  }
}

export const campaignsService = {
  async getAll(): Promise<SalesCampaign[]> {
    const db = getFirebaseDb()
    const q = query(collection(db, CAMPAIGNS_COLLECTION), orderBy('priority', 'desc'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as SalesCampaign))
  },

  async getById(id: string): Promise<SalesCampaign | null> {
    const db = getFirebaseDb()
    const docRef = doc(db, CAMPAIGNS_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: docSnap.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as SalesCampaign
  },

  async getActive(): Promise<SalesCampaign[]> {
    const db = getFirebaseDb()
    const now = new Date()
    const q = query(
      collection(db, CAMPAIGNS_COLLECTION),
      where('isActive', '==', true),
      orderBy('priority', 'desc')
    )
    const querySnapshot = await getDocs(q)
    
    return querySnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      } as SalesCampaign))
      .filter(campaign => {
        const startDate = new Date(campaign.startDate)
        const endDate = new Date(campaign.endDate)
        return startDate <= now && endDate >= now
      })
  },

  async create(campaign: Omit<SalesCampaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const db = getFirebaseDb()
    const now = Timestamp.now()
    const docRef = await addDoc(collection(db, CAMPAIGNS_COLLECTION), {
      ...campaign,
      createdAt: now,
      updatedAt: now
    })
    return docRef.id
  },

  async update(id: string, updates: Partial<SalesCampaign>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, CAMPAIGNS_COLLECTION, id)
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    })
  },

  async delete(id: string): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, CAMPAIGNS_COLLECTION, id)
    await deleteDoc(docRef)
  }
}
