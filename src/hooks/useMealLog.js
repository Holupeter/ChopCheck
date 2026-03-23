import { useState, useEffect, useCallback } from 'react'

const KEY = 'chopcheck_log'

function getTodayLogs(log) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return log.filter(entry => new Date(entry.logged_at) >= today)
}

export function useMealLog() {
  const [log, setLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]')
    } catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(log))
  }, [log])

  const addMeal = useCallback((dish) => {
    const entry = {
      ...dish,
      log_id: Date.now(),
      logged_at: new Date().toISOString(),
    }
    setLog(prev => [...prev, entry])
    return entry
  }, [])

  const removeMeal = useCallback((logId) => {
    setLog(prev => prev.filter(e => e.log_id !== logId))
  }, [])

  const clearLog = useCallback(() => setLog([]), [])

  const todayLog = getTodayLogs(log)

  const totals = todayLog.reduce(
    (acc, d) => ({
      calories: acc.calories + (d.calories || 0),
      carbs:    acc.carbs    + (d.carbs    ?? d.carbohydrates_g ?? 0),
      protein:  acc.protein  + (d.protein  ?? d.protein_g       ?? 0),
      fat:      acc.fat      + (d.fat      ?? d.fat_g           ?? 0),
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0 }
  )

  return { log, todayLog, totals, addMeal, removeMeal, clearLog }
}
