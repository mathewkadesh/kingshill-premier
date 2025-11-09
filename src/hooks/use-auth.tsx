import { createContext, useContext, ReactNode, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { User, AuthCredentials, RegisterData } from '@/lib/types'
import { generateId } from '@/lib/cart-utils'

interface AuthContextType {
  user: User | null
  login: (credentials: AuthCredentials) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useKV<User | null>('current-user', null)
  const [users, setUsers] = useKV<User[]>('users', [])

  const login = async (credentials: AuthCredentials) => {
    const foundUser = (users || []).find(
      u => u.email === credentials.email
    )
    
    if (!foundUser) {
      throw new Error('Invalid email or password')
    }
    
    setUser(foundUser)
  }

  const register = async (data: RegisterData) => {
    const existingUser = (users || []).find(u => u.email === data.email)
    
    if (existingUser) {
      throw new Error('Email already registered')
    }
    
    const newUser: User = {
      id: generateId(),
      email: data.email,
      name: data.name,
      phone: data.phone,
      role: 'customer',
      savedPaymentMethods: [],
      createdAt: new Date().toISOString()
    }
    
    setUsers((currentUsers = []) => [...currentUsers, newUser])
    setUser(newUser)
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        login,
        register,
        logout,
        isAuthenticated: user !== null,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
