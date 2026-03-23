import { createContext, useContext, useState } from 'react'

const DiabetesContext = createContext()

export function DiabetesProvider({ children }) {
  const [diabeticMode, setDiabeticMode] = useState(false)
  const toggle = () => setDiabeticMode(prev => !prev)

  return (
    <DiabetesContext.Provider value={{ diabeticMode, toggle }}>
      {children}
    </DiabetesContext.Provider>
  )
}

export function useDiabetes() {
  return useContext(DiabetesContext)
}