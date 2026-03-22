import { useState, useRef, useCallback } from 'react'
import { useFoodScan } from '../hooks/useFoodScan'
import styles from './ScanPage.module.css'

const GI_CONFIG = {
  low:    { label: 'Low GI',    cls: 'good',    icon: '✅' },
  medium: { label: 'Medium GI', cls: 'warning', icon: '💛' },
  high:   { label: 'High GI',   cls: 'danger',  icon: '⚠️' },
}

const CONFIDENCE_CONFIG = {
  high:   { label: 'High confidence', color: '#00e665' },
  medium: { label: 'Medium confidence', color: '#ffb830' },
  low:    { label: 'Low confidence',  color: '#ff4f4f' },
}

// ── Upload Zone ──────────────────────────────────────────
function UploadZone({ onFile, disabled }) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return
    onFile(file)
  }, [onFile])

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  return (
    <div
      className={`${styles.uploadZone} ${dragOver ? styles.dragOver : ''} ${disabled ? styles.disabled : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className={styles.fileInput}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      <div className={styles.uploadCorner} data-pos="tl" />
      <div className={styles.uploadCorner} data-pos="tr" />
      <div className={styles.uploadCorner} data-pos="bl" />
      <div className={styles.uploadCorner} data-pos="br" />

      <div className={styles.uploadContent}>
        <div className={styles.uploadIconWrap}>
          <svg className={styles.uploadIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <div className={styles.uploadTitle}>Drop your food photo here</div>
        <div className={styles.uploadSub}>or tap to take a photo · JPG, PNG, WEBP</div>
        <div className={styles.uploadHint}>Works best with Nigerian dishes on a plate</div>
      </div>
    </div>
  )
}

// ── Scanning View ────────────────────────────────────────
function ScanningView({ imageUrl, stage }) {
  return (
    <div className={styles.scanView}>
      <div className={styles.scanFrame}>
        <img src={imageUrl} alt="Scanning" className={styles.scanImage} />

        {/* Corner brackets */}
        <div className={styles.corner} data-pos="tl" />
        <div className={styles.corner} data-pos="tr" />
        <div className={styles.corner} data-pos="bl" />
        <div className={styles.corner} data-pos="br" />

        {/* Scan line */}
        {stage === 'scanning' && (
          <div className={styles.scanLine} />
        )}

        {/* Grid overlay */}
        <div className={styles.scanGrid} />
      </div>

      <div className={styles.scanStatus}>
        <div className={styles.scanDots}>
          <span className={styles.scanDot} style={{ animationDelay: '0s' }} />
          <span className={styles.scanDot} style={{ animationDelay: '0.2s' }} />
          <span className={styles.scanDot} style={{ animationDelay: '0.4s' }} />
        </div>
        <span className={styles.scanStatusText}>
          {stage === 'uploading' ? 'Preparing image...' : 'Analysing with Claude Vision...'}
        </span>
      </div>
    </div>
  )
}

// ── Result Card ──────────────────────────────────────────
function ResultCard({ result, onLog, onReset }) {
  const gi         = GI_CONFIG[result.gi]    || GI_CONFIG.medium
  const confidence = CONFIDENCE_CONFIG[result.confidence] || CONFIDENCE_CONFIG.medium

  return (
    <div className={styles.resultCard}>
      {/* Header */}
      <div className={styles.resultHeader}>
        <div className={styles.resultIdentified}>
          <div className={styles.identifiedLabel}>AI identified</div>
          <div className={styles.identifiedName}>{result.name}</div>
          <div
            className={styles.confidencePill}
            style={{ color: confidence.color, borderColor: `${confidence.color}33`, background: `${confidence.color}11` }}
          >
            {confidence.label}
          </div>
        </div>
        <div className={styles.resultEmoji}>{result.emoji}</div>
      </div>

      {/* Calories */}
      <div className={styles.resultCalBlock}>
        <div>
          <div className={styles.resultCalLabel}>Calories per serving</div>
          <div className={styles.resultServing}>{result.serving}</div>
        </div>
        <div className={styles.resultCalNumber}>
          {result.calories}
          <span className={styles.resultCalUnit}> kcal</span>
        </div>
      </div>

      {/* Macros */}
      <div className={styles.resultMacros}>
        {[
          { label: 'Carbs',   val: result.carbs,   unit: 'g' },
          { label: 'Protein', val: result.protein, unit: 'g' },
          { label: 'Fat',     val: result.fat,     unit: 'g' },
        ].map((m) => (
          <div key={m.label} className={styles.resultMacro}>
            <div className={styles.macroVal}>{m.val}<span className={styles.macroUnit}>{m.unit}</span></div>
            <div className={styles.macroLabel}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* GI Flag */}
      <div className={`${styles.giFlag} ${styles[gi.cls]}`}>
        <span>{gi.icon}</span>
        <div>
          <strong>{gi.label} ({result.gi_score})</strong>
          {result.health_note && ` — ${result.health_note}`}
        </div>
      </div>

      {/* Ingredients */}
      {result.ingredients?.length > 0 && (
        <div className={styles.ingBlock}>
          <div className={styles.ingLabel}>Common ingredients</div>
          <div className={styles.ingChips}>
            {result.ingredients.map((ing) => (
              <span key={ing} className={styles.ingChip}>{ing}</span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className={styles.resultActions}>
        <button className={styles.logBtn} onClick={() => onLog(result)}>
          + Log this meal
        </button>
        <button className={styles.retryBtn} onClick={onReset}>
          Scan another
        </button>
      </div>
    </div>
  )
}

// ── Error State ──────────────────────────────────────────
function ErrorState({ message, onReset }) {
  return (
    <div className={styles.errorState}>
      <div className={styles.errorIcon}>🔍</div>
      <div className={styles.errorTitle}>Couldn't identify the dish</div>
      <div className={styles.errorDesc}>{message || 'Try a clearer photo with the dish centred and well-lit.'}</div>
      <button className={styles.retryBtn} onClick={onReset}>Try again</button>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────
export default function ScanPage({ onLog }) {
  const { scan, result, loading, error, stage, reset } = useFoodScan()
  const [imageUrl, setImageUrl] = useState(null)

  const handleFile = useCallback(async (file) => {
    const url = URL.createObjectURL(file)
    setImageUrl(url)
    await scan(file)
  }, [scan])

  const handleReset = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    setImageUrl(null)
    reset()
  }, [imageUrl, reset])

  const handleLog = useCallback((dish) => {
    onLog(dish)
    handleReset()
  }, [onLog, handleReset])

  const isScanning = loading || stage === 'uploading' || stage === 'scanning'

  return (
    <div className={styles.page}>
      <div className={styles.inner}>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLabel}>AI Food Scanner</div>
          <h1 className={styles.headerTitle}>
            Snap it.<br /><em>Know it.</em>
          </h1>
          <p className={styles.headerSub}>
            Take or upload a photo of any Nigerian dish. Our AI identifies it and returns full nutrition data in seconds.
          </p>
        </div>

        {/* Main content area */}
        <div className={styles.scanArea}>

          {/* Idle — show upload zone */}
          {stage === 'idle' && (
            <UploadZone onFile={handleFile} disabled={false} />
          )}

          {/* Uploading / Scanning — show image with scan animation */}
          {(stage === 'uploading' || stage === 'scanning') && imageUrl && (
            <ScanningView imageUrl={imageUrl} stage={stage} />
          )}

          {/* Done — show result */}
          {stage === 'done' && result && (
            <ResultCard result={result} onLog={handleLog} onReset={handleReset} />
          )}

          {/* Error */}
          {stage === 'error' && (
            <ErrorState message={error} onReset={handleReset} />
          )}

        </div>

        {/* How it works */}
        {stage === 'idle' && (
          <div className={styles.howItWorks}>
            <div className={styles.step}>
              <div className={styles.stepNum}>01</div>
              <div className={styles.stepText}>Take a photo of your plate or upload from gallery</div>
            </div>
            <div className={styles.stepDivider}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNum}>02</div>
              <div className={styles.stepText}>Claude Vision AI identifies the Nigerian dish</div>
            </div>
            <div className={styles.stepDivider}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNum}>03</div>
              <div className={styles.stepText}>Get instant calories, macros, and GI score</div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
