import { useEffect } from 'react'
import { useDiabetes } from '../context/DiabetesContext'
import styles from './NutritionModal.module.css'

const GI_CONFIG = {
  low:    { label: 'Low GI',    cls: 'good',    icon: '✅' },
  medium: { label: 'Medium GI', cls: 'warning', icon: '💛' },
  high:   { label: 'High GI',   cls: 'danger',  icon: '⚠️' },
}

const DIABETIC_ADVICE = {
  high: {
    title: 'Not recommended for diabetics',
    advice: 'This dish has a high glycaemic index and can cause rapid blood sugar spikes. If you eat it, keep portions very small and pair with protein or fiber-rich foods to slow absorption.',
    swap: 'Consider a lower-GI alternative like Ofada rice, beans, or a protein-based dish.',
  },
  medium: {
    title: 'Moderate caution for diabetics',
    advice: 'This dish has a moderate GI. Eat in controlled portions and pair with vegetables or protein to reduce its impact on blood sugar.',
    swap: null,
  },
  low: {
    title: 'Diabetic-friendly choice',
    advice: 'This dish has a low glycaemic index and is generally safe for diabetics. It releases energy slowly and won\'t cause rapid blood sugar spikes.',
    swap: null,
  },
}

export default function NutritionModal({ dish, onClose, onLog }) {
  const { diabeticMode } = useDiabetes()

  useEffect(() => {
    if (dish) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [dish])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!dish) return null

  const gi       = GI_CONFIG[dish.gi] || GI_CONFIG.low
  const diabetic = DIABETIC_ADVICE[dish.gi] || DIABETIC_ADVICE.low
  const isDangerous = diabeticMode && dish.gi === 'high'
  const isSafe      = diabeticMode && dish.gi === 'low'

  return (
    <div
      className={`${styles.overlay} ${dish ? styles.open : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={`${styles.card} ${isDangerous ? styles.dangerCard : ''} ${isSafe ? styles.safeCard : ''}`}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        {/* Diabetic Mode banner */}
        {diabeticMode && (
          <div className={`${styles.diabeticBanner} ${styles[`banner_${dish.gi}`]}`}>
            <span>{dish.gi === 'high' ? '🚨' : dish.gi === 'medium' ? '⚠️' : '✅'}</span>
            <span>{diabetic.title}</span>
          </div>
        )}

        <div className={styles.top}>
          <div className={styles.dishRow}>
            <span className={styles.emoji}>{dish.emoji}</span>
            <div>
              <div className={styles.name}>{dish.name}</div>
              <div className={styles.sub}>{dish.category} · {dish.serving}</div>
              {/* GI badge prominently in diabetic mode */}
              {diabeticMode && (
                <div className={`${styles.giModeBadge} ${styles[`giBadge_${dish.gi}`]}`}>
                  GI Score: {dish.gi_score} — {gi.label}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={styles.body}>
          {/* Calories */}
          <div className={`${styles.calBlock} ${isDangerous ? styles.calBlockDanger : ''}`}>
            <div>
              <div className={styles.calLabel}>Calories per serving</div>
            </div>
            <div className={`${styles.calNumber} ${isDangerous ? styles.calDanger : ''}`}>
              {dish.calories}
              <span className={styles.calUnit}> kcal</span>
            </div>
          </div>

          {/* Macros */}
          <div className={styles.macros}>
            {[
              { val: dish.carbs,   unit: 'g', name: 'Carbs',   highlight: diabeticMode },
              { val: dish.protein, unit: 'g', name: 'Protein', highlight: false },
              { val: dish.fat,     unit: 'g', name: 'Fat',     highlight: false },
            ].map((m) => (
              <div key={m.name} className={`${styles.macro} ${m.highlight && dish.gi === 'high' ? styles.macroDanger : ''}`}>
                <div className={styles.macroVal}>
                  {m.val}<span className={styles.macroUnit}>{m.unit}</span>
                </div>
                <div className={styles.macroName}>{m.name}</div>
              </div>
            ))}
          </div>

          {/* Standard GI Flag */}
          <div className={`${styles.flag} ${styles[gi.cls]}`}>
            <span>{gi.icon}</span>
            <div>
              <strong>{gi.label} ({dish.gi_score})</strong> — {dish.health_note}
            </div>
          </div>

          {/* Diabetic Mode advice block */}
          {diabeticMode && (
            <div className={`${styles.diabeticBlock} ${styles[`diabeticBlock_${dish.gi}`]}`}>
              <div className={styles.diabeticBlockTitle}>
                {dish.gi === 'high' ? '🚨' : dish.gi === 'medium' ? '💛' : '✅'} Diabetic guidance
              </div>
              <div className={styles.diabeticBlockText}>{diabetic.advice}</div>
              {diabetic.swap && (
                <div className={styles.diabeticSwap}>
                  💡 {diabetic.swap}
                </div>
              )}
            </div>
          )}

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
            className={`${styles.logBtn} ${isDangerous ? styles.logBtnDanger : ''}`}
            onClick={() => { onLog(dish); onClose() }}
          >
            {isDangerous ? '⚠️ Log anyway' : '+ Log this meal'}
          </button>
        </div>
      </div>
    </div>
  )
}