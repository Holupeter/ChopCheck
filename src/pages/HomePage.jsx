import { useState, useRef, useEffect } from 'react'
import { useSearch } from '../hooks/useSearch'
import styles from './HomePage.module.css'

const CHIPS = ['Jollof Rice', 'Egusi Soup', 'Suya', 'Puff Puff', 'Moi Moi', 'Pepper Soup']
const TICKER = ['Jollof Rice','Egusi Soup','Suya','Puff Puff','Moi Moi','Ofada Rice','Pepper Soup','Amala','Efo Riro','Grilled Catfish','Zobo','Akara']

const GI_LABEL = { low: 'Low GI', medium: 'Med GI', high: 'High GI' }

export default function HomePage({ onSelectDish }) {
  const { results, loading, query, debouncedSearch, search, clear } = useSearch()
  const [dropOpen, setDropOpen] = useState(false)
  const inputRef = useRef(null)
  const wrapRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleInput = (e) => {
    debouncedSearch(e.target.value)
    setDropOpen(true)
  }

  const handleChip = (name) => {
    if (inputRef.current) inputRef.current.value = name
    search(name)
    setDropOpen(true)
  }

  const handleSelect = (dish) => {
    setDropOpen(false)
    clear()
    if (inputRef.current) inputRef.current.value = ''
    onSelectDish(dish)
  }

  const handleKey = (e) => {
    if (e.key === 'Escape') { setDropOpen(false); clear() }
    if (e.key === 'Enter') { search(e.target.value); setDropOpen(true) }
  }

  return (
    <div className={styles.page}>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroLines} />
        <div className={styles.heroGlow} />

        <div className={`${styles.overline} animate-fadeUp delay-1`}>
          <span className={styles.overlineLine} />
          Nigerian Food Intelligence
          <span className={styles.overlineLine} />
        </div>

        <h1 className={`${styles.heroTitle} animate-fadeUp delay-2`}>
          <em>Know</em> what's in<br />
          <span className={styles.thin}>your chop.</span>
        </h1>

        <p className={`${styles.heroSub} animate-fadeUp delay-3`}>
          Search or scan any Nigerian dish — jollof rice, egusi, suya, puff puff —
          and get instant, accurate nutrition facts. Built for the food you actually eat.
        </p>

        {/* Search */}
        <div className={`${styles.searchWrap} animate-fadeUp delay-4`} ref={wrapRef}>
          <div className={`${styles.searchBox} ${dropOpen && results.length ? styles.searchOpen : ''}`}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              ref={inputRef}
              className={styles.searchInput}
              type="text"
              placeholder="Search jollof rice, egusi, suya..."
              autoComplete="off"
              onChange={handleInput}
              onKeyDown={handleKey}
              onFocus={() => { if (results.length) setDropOpen(true) }}
            />
            {loading && <div className={styles.spinner} />}
            <button
              className={styles.searchBtn}
              onClick={() => { search(inputRef.current?.value || ''); setDropOpen(true) }}
            >
              Search
            </button>
          </div>

          {/* Results dropdown */}
          {dropOpen && (results.length > 0) && (
            <div className={styles.dropdown}>
              <div className={styles.dropHead}>Results for "{query}"</div>
              {results.map((dish, i) => (
                <button
                  key={dish.id}
                  className={styles.resultItem}
                  style={{ animationDelay: `${i * 0.04}s` }}
                  onClick={() => handleSelect(dish)}
                >
                  <span className={styles.resultEmoji}>{dish.emoji}</span>
                  <div className={styles.resultInfo}>
                    <div className={styles.resultName}>{dish.name}</div>
                    <div className={styles.resultSub}>{dish.category} · {dish.serving}</div>
                  </div>
                  <div className={styles.resultRight}>
                    <span className={styles.resultCal}>{dish.calories} kcal</span>
                    <span className={`${styles.giPill} ${styles[`gi_${dish.gi}`]}`}>
                      {GI_LABEL[dish.gi]}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chips */}
        <div className={`${styles.chips} animate-fadeUp delay-5`}>
          {CHIPS.map((chip) => (
            <button key={chip} className={styles.chip} onClick={() => handleChip(chip)}>
              {chip}
            </button>
          ))}
        </div>
      </section>

      {/* TICKER */}
      <div className={styles.ticker}>
        <div className={styles.tickerInner}>
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={i} className={styles.tickerItem}>
              {item}<span className={styles.tickerDot}>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <div className={styles.statsRow}>
        {[
          { n: '100+', l: 'Nigerian dishes tracked' },
          { n: 'AI',   l: 'Photo recognition engine' },
          { n: '22M',  l: 'Nigerians with diabetes — why this matters' },
        ].map((s) => (
          <div key={s.n} className={styles.statBox}>
            <div className={styles.statN}>{s.n}</div>
            <div className={styles.statL}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* FEATURES */}
      <section className={styles.featSection}>
        <div className={styles.secLabel}>What it does</div>
        <h2 className={styles.secTitle}>
          Four things.<br /><em>One app.</em>
        </h2>
        <div className={styles.featGrid}>
          {[
            { n:'01', icon:'🔍', title:'Smart dish search',  desc:'Type any Nigerian or West African dish and get accurate nutrition data — no Western substitutes, no guesswork.' },
            { n:'02', icon:'📸', title:'AI photo scan',       desc:'Snap your plate. Claude Vision identifies the dish and pulls its full nutrition profile automatically.' },
            { n:'03', icon:'🩺', title:'Diabetic GI flag',    desc:'High GI meals are flagged clearly. Every dish shows its glycaemic index so you know its impact on blood sugar.' },
            { n:'04', icon:'📋', title:'Daily meal log',      desc:'Log every meal and track your running calorie and macro totals — calories, carbs, protein, fat — all in one place.' },
          ].map((f) => (
            <div key={f.n} className={styles.featCard}>
              <div className={styles.featNum}>{f.n}</div>
              <span className={styles.featIcon}>{f.icon}</span>
              <div className={styles.featTitle}>{f.title}</div>
              <div className={styles.featDesc}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
