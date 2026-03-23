import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Senior Optimization: Prevents mobile memory crashes by resizing the image 
 * on the client-side before sending to the cloud.
 */
async function compressImage(file, maxDimension = 1000, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onerror = reject;
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate aspect ratio and constrain to maxDimension
        if (width > height) {
          if (width > maxDimension) {
            height *= maxDimension / width;
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width *= maxDimension / height;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        // Smooth scaling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Export as compressed JPEG base64
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl.split(',')[1]); 
      };
    };
  });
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
      // 🚀 Performance Layer: Resize and compress image below 1MB base64
      const base64    = await compressImage(imageFile, 1000, 0.75)
      const mediaType = 'image/jpeg' // Output is always JPEG now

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
