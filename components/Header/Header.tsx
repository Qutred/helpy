"use client"

import { useTranslation } from "react-i18next"
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher"
import styles from "./Header.module.css"

export default function Header() {
  const { t } = useTranslation()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="/" className={styles.brand} aria-label="Helpy — home">
          <span className={styles.logoMark} aria-hidden="true">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className={styles.brandName}>{t("header.logo")}</span>
          <span className={styles.tagline}>{t("header.tagline")}</span>
        </a>

        <LanguageSwitcher />
      </div>
    </header>
  )
}
