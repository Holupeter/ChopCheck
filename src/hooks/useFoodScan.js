import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function useFoodScan() {
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)
  const [stage, setStage]     = useState('idle') // idle | uploading | scanning | done | error

  const scan = useCallback(async (imageFile) => {
    setLoading(true)
    setError(null)
    setResult(null)
    setStage('uploading')

    try {
      const base64    = await fileToBase64(imageFile)
      const mediaType = imageFile.type || 'image/jpeg'

      setStage('scanning')

      const { data, error: fnError } = await supabase.functions.invoke('scan-food', {
        body: { imageBase64: base64, mediaType },
      })

      if (fnError) throw new Error(fnError.message)
      if (!data)   throw new Error('No response from AI')

      if (!data.identified) {
        setStage('error')
        setError(data.message || 'Could not identify a Nigerian dish in this image.')
        return null
      }

      // Normalise field names (Supabase seed uses snake_case)
      const normalised = {
        id:           Date.now(),
        name:         data.dish_name,
        emoji:        '📸',
        category:     data.category || 'Scanned',
        calories:     data.calories,
        carbs:        data.carbohydrates_g ?? data.carbs ?? 0,
        protein:      data.protein_g      ?? data.protein ?? 0,
        fat:          data.fat_g          ?? data.fat ?? 0,
        fiber:        data.fiber_g        ?? data.fiber ?? 0,
        serving:      data.serving_size   ?? '1 serving',
        gi:           data.gi_level       ?? 'medium',
        gi_score:     data.gi_score       ?? 0,
        health_note:  data.health_note    ?? '',
        ingredients:  data.common_ingredients ?? [],
        confidence:   data.confidence     ?? 'medium',
        source:       'scan',
      }

      setResult(normalised)
      setStage('done')
      return normalised

    } catch (err) {
      setError(err.message)
      setStage('error')
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
    setStage('idle')
    setLoading(false)
  }, [])

  return { scan, result, loading, error, stage, reset }
}
