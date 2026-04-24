"use client"

import { useTranslation } from "react-i18next"
import styles from "./Footer.module.css"

export default function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <span>© {year} Helpy</span>
          <span>·</span>
          <span>
            {t("footer.madeBy")} <span className={styles.heart}>♥</span>
          </span>
        </div>

        <div className={styles.right}>
          <a
            href="https://github.com/Qutred"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.github}
            aria-label={t("footer.github")}
          >
            <svg
              className={styles.githubIcon}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .5C5.73.5.78 5.45.78 11.72c0 4.92 3.19 9.1 7.62 10.58.56.1.76-.24.76-.54 0-.26-.01-.95-.01-1.87-3.1.67-3.76-1.49-3.76-1.49-.51-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .17 1.71 1.28 2.84 1.28 1.04 0 1.57-.36 1.83-.81.17-.53.33-.9.6-1.11-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15.89-.25 1.85-.37 2.8-.37.95 0 1.91.12 2.8.37 2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.6 5.24-5.09 5.51.39.33.72.98.72 1.97 0 1.42-.01 2.57-.01 2.92 0 .3.2.65.77.54A11.24 11.24 0 0023.22 11.72C23.22 5.45 18.27.5 12 .5z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
