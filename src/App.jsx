import { useState } from 'react'
import Navbar from './components/Navbar'
import NutritionModal from './components/NutritionModal'
import Toast, { useToast } from './components/Toast'
import HomePage from './pages/HomePage'
import LogPage from './pages/LogPage'
import { useMealLog } from './hooks/useMealLog'

export default function App() {
  const [page, setPage] = useState('home')
  const [selectedDish, setSelectedDish] = useState(null)
  const { todayLog, totals, addMeal, removeMeal } = useMealLog()
  const { message, visible, showToast } = useToast()

  const handleSelectDish = (dish) => setSelectedDish(dish)
  const handleCloseModal = () => setSelectedDish(null)

  const handleLogMeal = (dish) => {
    addMeal(dish)
    showToast(`${dish.emoji}  ${dish.name} logged`)
  }

  return (
    <>
      <Navbar activePage={page} onNavigate={setPage} />

      {page === 'home' && (
        <HomePage onSelectDish={handleSelectDish} />
      )}

      {page === 'scan' && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: '100vh', paddingTop: '80px',
          fontFamily: 'var(--font-ui)', color: 'var(--parchment-faint)',
          flexDirection: 'column', gap: '12px', textAlign: 'center', padding: '100px 24px',
        }}>
          <span style={{ fontSize: '48px' }}>📸</span>
          <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--white)' }}>AI Scan coming next</div>
          <div style={{ fontSize: '14px', color: 'var(--parchment-faint)', maxWidth: '320px', lineHeight: '1.7' }}>
            Snap a photo of your Nigerian dish and our AI will identify it and return full nutrition data.
          </div>
        </div>
      )}

      {page === 'log' && (
        <LogPage
          todayLog={todayLog}
          totals={totals}
          onRemove={removeMeal}
        />
      )}

      <NutritionModal
        dish={selectedDish}
        onClose={handleCloseModal}
        onLog={handleLogMeal}
      />

      <Toast message={message} visible={visible} />
    </>
  )
}
