"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import animations from "@/styles/Animations.module.css"
import styles from "./Loader.module.css"

const KEYS = [
  "loading.fetching",
  "loading.analyzing",
  "loading.composing",
  "loading.almostDone",
] as const

export default function Loader() {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % KEYS.length)
    }, 2200)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      className={styles.wrapper}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className={`${styles.indicator} ${animations.pulseRing}`}>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3v3M12 18v3M4.5 12H1.5M22.5 12h-3M6.3 6.3L4.2 4.2M19.8 19.8l-2.1-2.1M6.3 17.7l-2.1 2.1M19.8 4.2l-2.1 2.1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className={animations.pulse}
          />
        </svg>
      </div>

      <div className={styles.message} key={index}>
        <span className={animations.fadeSwap}>{t(KEYS[index])}</span>
      </div>

      <div className={styles.skeletonBlock} aria-hidden="true">
        <span className={`${styles.skeleton} ${animations.skeleton}`} />
        <span
          className={`${styles.skeleton} ${styles.skeletonMid} ${animations.skeleton}`}
        />
        <span
          className={`${styles.skeleton} ${styles.skeletonShort} ${animations.skeleton}`}
        />
      </div>
    </div>
  )
}
