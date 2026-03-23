import styles from './LogPage.module.css'

const DAILY_TARGETS = { calories: 2000, carbs: 250, protein: 50, fat: 65 }

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function MacroBar({ label, value, target, color }) {
  const pct = Math.min((value / target) * 100, 100)
  return (
    <div className={styles.macroBar}>
      <div className={styles.macroBarTop}>
        <span className={styles.macroBarLabel}>{label}</span>
        <span className={styles.macroBarVal}>{Math.round(value)}<span className={styles.macroBarUnit}>g</span></span>
      </div>
      <div className={styles.barTrack}>
        <div className={styles.barFill} style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className={styles.macroBarSub}>{Math.round(Math.max(target - value, 0))}g remaining</div>
    </div>
  )
}

export default function LogPage({ todayLog, totals, onRemove, userName }) {
  const calPct = Math.min((totals.calories / DAILY_TARGETS.calories) * 100, 100)
  const firstName = userName?.split(' ')[0] || 'there'

  return (
    <div className={styles.page}>
      <div className={styles.inner}>

        <div className={styles.header}>
          <div className={styles.headerLabel}>Today's Log</div>
          <h1 className={styles.headerTitle}>
            {getGreeting()},<br />
            <em>{firstName}.</em>
          </h1>
          <p className={styles.headerSub}>
            {todayLog.length === 0
              ? "You haven't logged any meals today. Start by searching or scanning a dish."
              : `You've logged ${todayLog.length} meal${todayLog.length > 1 ? 's' : ''} today.`
            }
          </p>
        </div>

        {/* Calories summary */}
        <div className={styles.calSummary}>
          <div className={styles.calLeft}>
            <div className={styles.calBig}>{Math.round(totals.calories)}</div>
            <div className={styles.calSub}>kcal consumed</div>
            <div className={styles.calTarget}>of {DAILY_TARGETS.calories} daily target</div>
          </div>
          <div className={styles.calRight}>
            <svg className={styles.ring} viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8"/>
              <circle
                cx="50" cy="50" r="42" fill="none"
                stroke="#00e665" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - calPct / 100)}`}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 0.8s var(--ease-out)' }}
              />
              <text x="50" y="47" textAnchor="middle" fill="#00e665" fontSize="18" fontFamily="Cabinet Grotesk" fontWeight="800">{Math.round(calPct)}%</text>
              <text x="50" y="62" textAnchor="middle" fill="#6b6356" fontSize="9" fontFamily="Instrument Sans">of goal</text>
            </svg>
          </div>
        </div>

        {/* Macro bars */}
        <div className={styles.macroBars}>
          <MacroBar label="Carbs"   value={totals.carbs}   target={DAILY_TARGETS.carbs}   color="#ffb830" />
          <MacroBar label="Protein" value={totals.protein} target={DAILY_TARGETS.protein} color="#00e665" />
          <MacroBar label="Fat"     value={totals.fat}     target={DAILY_TARGETS.fat}      color="#ff4f4f" />
        </div>

        {/* Log entries */}
        <div className={styles.entries}>
          <div className={styles.entriesLabel}>Meals logged today</div>

          {todayLog.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>🍽️</div>
              <div className={styles.emptyTitle}>Nothing logged yet</div>
              <div className={styles.emptyDesc}>Search for a dish or scan a photo to start tracking your meals.</div>
            </div>
          ) : (
            todayLog.slice().reverse().map((entry) => (
              <div key={entry.log_id} className={styles.entry}>
                <span className={styles.entryEmoji}>{entry.emoji}</span>
                <div className={styles.entryInfo}>
                  <div className={styles.entryName}>{entry.name}</div>
                  <div className={styles.entrySub}>{entry.serving}</div>
                </div>
                <div className={styles.entryRight}>
                  <span className={styles.entryCal}>{entry.calories} kcal</span>
                  <span className={`${styles.entryGi} ${styles[`gi_${entry.gi}`]}`}>
                    {entry.gi === 'low' ? 'Low GI' : entry.gi === 'medium' ? 'Med GI' : 'High GI'}
                  </span>
                </div>
                <button className={styles.removeBtn} onClick={() => onRemove(entry.log_id)} title="Remove">✕</button>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  )
}