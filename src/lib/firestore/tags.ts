import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp
} from 'firebase/firestore'
import { getFirebaseDb } from '@/lib/firebase'
import { ProductTag } from '@/lib/types'

const COLLECTION_NAME = 'product_tags'

export const tagsService = {
  async getAll(): Promise<ProductTag[]> {
    const db = getFirebaseDb()
    const q = query(collection(db, COLLECTION_NAME), orderBy('name'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ProductTag))
  },

  async getById(id: string): Promise<ProductTag | null> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data()
    } as ProductTag
  },

  async create(tag: Omit<ProductTag, 'id'>): Promise<string> {
    const db = getFirebaseDb()
    const docRef = await addDoc(collection(db, COLLECTION_NAME), tag)
    return docRef.id
  },

  async update(id: string, updates: Partial<ProductTag>): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await updateDoc(docRef, updates)
  },

  async delete(id: string): Promise<void> {
    const db = getFirebaseDb()
    const docRef = doc(db, COLLECTION_NAME, id)
    await deleteDoc(docRef)
  }
}
