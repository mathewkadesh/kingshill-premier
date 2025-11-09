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
  Timestamp,
  writeBatch,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore'
import { getFirebaseDb } from '@/lib/firebase'
import { Product, ProductCategory } from '@/lib/types'

const COLLECTION_NAME = 'products'

export const productsService = {
  async getAll(): Promise<Product[]> {
    const db = getFirebaseDb()
    const querySnapshot = await getDocs(
      query(collection(db, COLLECTION_NAME), orderBy('name'))
    )
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Product))
  },

  async getById(id: string): Promise<Product | null> {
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
    } as Product
  },

  async getByCategory(category: ProductCategory): Promise<Product[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('category', '==', category),
      where('isActive', '==', true)
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Product))
  },

  async getActive(): Promise<Product[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('isActive', '==', true),
      orderBy('name')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Product))
  },

  async getLowStock(threshold: number = 10): Promise<Product[]> {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('stock', '<=', threshold),
      where('isActive', '==', true)
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } as Product))
  },

  async create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const db = getFirebaseDb()
    const now = Timestamp.now()
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...product,
      createdAt: now,
      updatedAt: now
    })
    return docRef.id
  },

  async update(id: string, updates: Partial<Product>): Promise<void> {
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

  async updateStock(id: string, quantity: number): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      const currentStock = docSnap.data().stock || 0
      await updateDoc(docRef, {
        stock: currentStock + quantity,
        updatedAt: Timestamp.now()
      })
    }
  },

  async bulkUpdateStock(updates: Array<{ id: string; quantity: number }>): Promise<void> {
    const db = getFirebaseDb()
    const batch = writeBatch(db)
    
    for (const update of updates) {
      const docRef = doc(db, COLLECTION_NAME, update.id)
      const docSnap = await getDoc(docRef)
      
      if (docSnap.exists()) {
        const currentStock = docSnap.data().stock || 0
        batch.update(docRef, {
          stock: currentStock + update.quantity,
          updatedAt: Timestamp.now()
        })
      }
    }
    
    await batch.commit()
  },

  async search(searchTerm: string): Promise<Product[]> {
    const db = getFirebaseDb()
    const allProducts = await this.getActive()
    
    const lowerSearch = searchTerm.toLowerCase()
    return allProducts.filter(product =>
      product.name.toLowerCase().includes(lowerSearch) ||
      product.description?.toLowerCase().includes(lowerSearch) ||
      product.category.toLowerCase().includes(lowerSearch)
    )
  },

  subscribeToAll(callback: (products: Product[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const q = query(collection(db, COLLECTION_NAME), orderBy('name'))
    
    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      } as Product))
      callback(products)
    })
  },

  subscribeToActive(callback: (products: Product[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('isActive', '==', true),
      orderBy('name')
    )
    
    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      } as Product))
      callback(products)
    })
  },

  subscribeToLowStock(threshold: number, callback: (products: Product[]) => void): Unsubscribe {
    const db = getFirebaseDb()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('stock', '<=', threshold),
      where('isActive', '==', true)
    )
    
    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      } as Product))
      callback(products)
    })
  },

  subscribeToProduct(id: string, callback: (product: Product | null) => void): Unsubscribe {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    
    return onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const product = {
          id: snapshot.id,
          ...snapshot.data(),
          createdAt: snapshot.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
          updatedAt: snapshot.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
        } as Product
        callback(product)
      } else {
        callback(null)
      }
    })
  }
}
