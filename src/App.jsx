import { useState } from 'react'
import Navbar from './components/Navbar'
import NutritionModal from './components/NutritionModal'
import Toast, { useToast } from './components/Toast'
import WelcomeModal from './components/WelcomeModal'
import HomePage from './pages/HomePage'
import ScanPage from './pages/ScanPage'
import LogPage from './pages/LogPage'
import { useMealLog } from './hooks/useMealLog'

export default function App() {
  const [page, setPage] = useState('home')
  const [selectedDish, setSelectedDish] = useState(null)
  const [userName, setUserName] = useState(
    () => localStorage.getItem('chopcheck_user') || ''
  )
  const { todayLog, totals, addMeal, removeMeal } = useMealLog()
  const { message, visible, showToast } = useToast()

  const handleSelectDish = (dish) => setSelectedDish(dish)
  const handleCloseModal = () => setSelectedDish(null)

  const handleLogMeal = (dish) => {
    addMeal(dish)
    showToast(`${dish.emoji}  ${dish.name} logged`)
  }

  const handleScanLog = (dish) => {
    addMeal(dish)
    showToast(`📸  ${dish.name} scanned and logged`)
    setPage('log')
  }

  const handleWelcomeComplete = (name) => {
    setUserName(name)
  }

  // Show welcome modal on first visit
  if (!userName) {
    return <WelcomeModal onComplete={handleWelcomeComplete} />
  }

  return (
    <>
      <Navbar activePage={page} onNavigate={setPage} userName={userName} />

      {page === 'home' && (
        <HomePage onSelectDish={handleSelectDish} userName={userName} />
      )}

      {page === 'scan' && (
        <ScanPage onLog={handleScanLog} />
      )}

      {page === 'log' && (
        <LogPage
          todayLog={todayLog}
          totals={totals}
          onRemove={removeMeal}
          userName={userName}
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