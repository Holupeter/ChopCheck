import { useDiabetes } from '../context/DiabetesContext'
import styles from './Navbar.module.css'

export default function Navbar({ activePage, onNavigate, userName }) {
  const { diabeticMode, toggle } = useDiabetes()

  return (
    <nav className={styles.nav}>
      <button className={styles.logo} onClick={() => onNavigate('home')}>
        <div className={styles.mark}>CC</div>
        <span className={styles.name}>Chop<span>Check</span></span>
      </button>

      <div className={styles.center}>
        <button
          className={`${styles.navLink} ${activePage === 'home' ? styles.active : ''}`}
          onClick={() => onNavigate('home')}
        >
          Search
        </button>
        <button
          className={`${styles.navLink} ${activePage === 'scan' ? styles.active : ''}`}
          onClick={() => onNavigate('scan')}
        >
          Scan
        </button>
        <button
          className={`${styles.navLink} ${activePage === 'log' ? styles.active : ''}`}
          onClick={() => onNavigate('log')}
        >
          My Log
        </button>
      </div>

      <div className={styles.right}>
        {/* User greeting */}
        {userName && (
          <div className={styles.userGreeting}>
            <div className={styles.userAvatar}>
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className={styles.userName}>
              Hey, {userName.split(' ')[0]} 👋
            </span>
          </div>
        )}

        {/* Diabetic Mode Toggle */}
        <button
          className={`${styles.diabeticToggle} ${diabeticMode ? styles.diabeticOn : ''}`}
          onClick={toggle}
          title={diabeticMode ? 'Diabetic Mode ON — click to disable' : 'Enable Diabetic Mode'}
        >
          <span className={styles.toggleIcon}>🩺</span>
          <span className={styles.toggleLabel}>Diabetic Mode</span>
          <div className={`${styles.toggleTrack} ${diabeticMode ? styles.trackOn : ''}`}>
            <div className={styles.toggleThumb} />
          </div>
        </button>

        <div className={styles.status}>
          <div className={styles.dot} />
          <span>AI Online</span>
        </div>
      </div>
    </nav>
  )
}