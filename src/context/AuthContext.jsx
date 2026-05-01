import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [rol, setRol] = useState(() => localStorage.getItem('rol'))

  const signIn = useCallback((newToken, newRol) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('rol', newRol)
    setToken(newToken)
    setRol(newRol)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('rol')
    setToken(null)
    setRol(null)
  }, [])

  return (
    <AuthContext.Provider value={{ token, rol, signIn, signOut, isAdmin: rol === 'Administrador' }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
