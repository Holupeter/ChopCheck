import { useState, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { dishes as localDishes } from '../data/dishes'

export function useSearch() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const timerRef = useRef(null)

  const search = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); return }

    setLoading(true)
    try {
      // Try Supabase first
      const { data, error } = await supabase
        .from('dishes')
        .select('*')
        .ilike('name', `%${q}%`)
        .order('name')
        .limit(7)

      if (error) throw error

      // ── Senior Normalization Layer ────────────────────────
      // Ensures the frontend consistently sees 'carbs', 'protein' etc.
      // regardless of the Supabase column naming convention.
      const normalized = (data || []).map(dish => ({
        ...dish,
        carbs:   dish.carbs   ?? dish.carbohydrates_g ?? 0,
        protein: dish.protein ?? dish.protein_g       ?? 0,
        fat:     dish.fat     ?? dish.fat_g           ?? 0,
        fiber:   dish.fiber   ?? dish.fiber_g         ?? 0,
      }))

      setResults(normalized)
    } catch {
      // Fallback to local data (which already uses short names)
      const lower = q.toLowerCase()
      const filtered = localDishes
        .filter(d =>
          d.name.toLowerCase().includes(lower) ||
          d.category.toLowerCase().includes(lower)
        )
        .slice(0, 7)
      setResults(filtered)
    } finally {
      setLoading(false)
    }
  }, [])

  const debouncedSearch = useCallback((q) => {
    setQuery(q)
    clearTimeout(timerRef.current)
    if (!q.trim()) { setResults([]); return }
    timerRef.current = setTimeout(() => search(q), 200)
  }, [search])

  const clear = useCallback(() => {
    setResults([])
    setQuery('')
  }, [])

  return { results, loading, query, debouncedSearch, search, clear }
}
