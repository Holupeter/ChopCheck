import styles from './Navbar.module.css'

export default function Navbar({ activePage, onNavigate }) {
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

      <div className={styles.status}>
        <div className={styles.dot} />
        <span>AI Online</span>
      </div>
    </nav>
  )
}
