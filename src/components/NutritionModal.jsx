import { useEffect } from 'react'
import styles from './NutritionModal.module.css'

const GI_CONFIG = {
  low:    { label: 'Low GI',    cls: 'good',    icon: '✅' },
  medium: { label: 'Medium GI', cls: 'warning', icon: '💛' },
  high:   { label: 'High GI',   cls: 'danger',  icon: '⚠️' },
}

export default function NutritionModal({ dish, onClose, onLog }) {
  useEffect(() => {
    if (dish) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [dish])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!dish) return null

  const gi = GI_CONFIG[dish.gi] || GI_CONFIG.low

  return (
    <div
      className={`${styles.overlay} ${dish ? styles.open : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={styles.card}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        <div className={styles.top}>
          <div className={styles.dishRow}>
            <span className={styles.emoji}>{dish.emoji}</span>
            <div>
              <div className={styles.name}>{dish.name}</div>
              <div className={styles.sub}>{dish.category} · {dish.serving}</div>
            </div>
          </div>
        </div>

        <div className={styles.body}>
          {/* Calories */}
          <div className={styles.calBlock}>
            <div>
              <div className={styles.calLabel}>Calories per serving</div>
            </div>
            <div className={styles.calNumber}>
              {dish.calories}
              <span className={styles.calUnit}> kcal</span>
            </div>
          </div>

          {/* Macros */}
          <div className={styles.macros}>
            {[
              { val: dish.carbs,   unit: 'g', name: 'Carbs' },
              { val: dish.protein, unit: 'g', name: 'Protein' },
              { val: dish.fat,     unit: 'g', name: 'Fat' },
            ].map((m) => (
              <div key={m.name} className={styles.macro}>
                <div className={styles.macroVal}>
                  {m.val}<span className={styles.macroUnit}>{m.unit}</span>
                </div>
                <div className={styles.macroName}>{m.name}</div>
              </div>
            ))}
          </div>

          {/* GI Health flag */}
          <div className={`${styles.flag} ${styles[gi.cls]}`}>
            <span>{gi.icon}</span>
            <div>
              <strong>{gi.label} ({dish.gi_score})</strong> — {dish.health_note}
            </div>
          </div>

          {/* Ingredients */}
          {dish.ingredients?.length > 0 && (
            <div className={styles.ingBlock}>
              <div className={styles.ingLabel}>Ingredients</div>
              <div className={styles.ingChips}>
                {dish.ingredients.map((ing) => (
                  <span key={ing} className={styles.ingChip}>{ing}</span>
                ))}
              </div>
            </div>
          )}

          <button
            className={styles.logBtn}
            onClick={() => { onLog(dish); onClose() }}
          >
            + Log this meal
          </button>
        </div>
      </div>
    </div>
  )
}
