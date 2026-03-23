import { useState } from 'react'
import styles from './WelcomeModal.module.css'

export default function WelcomeModal({ onComplete }) {
  const [name, setName] = useState('')
  const [error, setError] = useState(false)

  const handleSubmit = () => {
    if (!name.trim()) { setError(true); return }
    localStorage.setItem('chopcheck_user', name.trim())
    onComplete(name.trim())
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>

        <div className={styles.logo}>
          <div className={styles.mark}>CC</div>
          <span className={styles.logoText}>Chop<span>Check</span></span>
        </div>

        <h1 className={styles.title}>
          Welcome.<br />
          <em>What's your name?</em>
        </h1>

        <p className={styles.sub}>
          We'll personalise your nutrition tracking and keep your meal history just for you.
        </p>

        <div className={`${styles.inputWrap} ${error ? styles.inputError : ''}`}>
          <input
            className={styles.input}
            type="text"
            placeholder="Enter your name..."
            value={name}
            onChange={(e) => { setName(e.target.value); setError(false) }}
            onKeyDown={handleKey}
            autoFocus
            maxLength={32}
          />
        </div>

        {error && (
          <div className={styles.errorMsg}>Please enter your name to continue</div>
        )}

        <button className={styles.btn} onClick={handleSubmit}>
          Let's go →
        </button>

        <div className={styles.privacy}>
          Your name is stored locally on your device only.
        </div>
      </div>
    </div>
  )
}