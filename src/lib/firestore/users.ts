import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp
} from 'firebase/firestore'
import { getFirebaseDb } from '@/lib/firebase'
import { User, SavedPaymentMethod } from '@/lib/types'

const COLLECTION_NAME = 'users'

export const usersService = {
  async getById(id: string): Promise<User | null> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as User
  },

  async create(id: string, user: Omit<User, 'id' | 'createdAt'>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await setDoc(docRef, {
      ...user,
      createdAt: Timestamp.now()
    })
  },

  async update(id: string, updates: Partial<User>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await updateDoc(docRef, updates)
  },

  async addPaymentMethod(id: string, paymentMethod: SavedPaymentMethod): Promise<void> {
    const user = await this.getById(id)
    if (!user) return
    
    const updatedMethods = [...(user.savedPaymentMethods || []), paymentMethod]
    await this.update(id, { savedPaymentMethods: updatedMethods })
  },

  async removePaymentMethod(id: string, paymentMethodId: string): Promise<void> {
    const user = await this.getById(id)
    if (!user) return
    
    const updatedMethods = user.savedPaymentMethods.filter(pm => pm.id !== paymentMethodId)
    await this.update(id, { savedPaymentMethods: updatedMethods })
  },

  async setDefaultPaymentMethod(id: string, paymentMethodId: string): Promise<void> {
    const user = await this.getById(id)
    if (!user) return
    
    const updatedMethods = user.savedPaymentMethods.map(pm => ({
      ...pm,
      isDefault: pm.id === paymentMethodId
    }))
    await this.update(id, { savedPaymentMethods: updatedMethods })
  }
}
