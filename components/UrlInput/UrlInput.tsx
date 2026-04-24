"use client"

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
} from "react"
import { useTranslation } from "react-i18next"
import animations from "@/styles/Animations.module.css"
import styles from "./UrlInput.module.css"

// Matches regular YouTube videos, shorts, and youtu.be short links.
const YOUTUBE_REGEX =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/|v\/)[\w-]{6,}|youtu\.be\/[\w-]{6,})(\S*)?$/i

export type UrlInputHandle = {
  focus: () => void
  clear: () => void
}

type Props = {
  value: string
  onChange: (value: string) => void
  onValidChange: (valid: boolean) => void
  onSubmit: () => void
  loading?: boolean
}

const UrlInput = forwardRef<UrlInputHandle, Props>(function UrlInput(
  { value, onChange, onValidChange, onSubmit, loading = false },
  ref,
) {
  const { t } = useTranslation()
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: () => {
      onChange("")
      setError(null)
      onValidChange(false)
    },
  }))

  const validate = (raw: string): string | null => {
    const v = raw.trim()
    if (!v) return t("errors.emptyUrl")
    if (!YOUTUBE_REGEX.test(v)) return t("errors.invalidUrl")
    return null
  }

  const handleChange = (v: string) => {
    onChange(v)
    if (error) {
      const err = validate(v)
      if (!err) {
        setError(null)
        onValidChange(true)
      }
    } else if (v.trim() && YOUTUBE_REGEX.test(v.trim())) {
      onValidChange(true)
    } else {
      onValidChange(false)
    }
  }

  const handleBlur = () => {
    if (!value.trim()) return
    const err = validate(value)
    if (err) {
      setError(err)
      onValidChange(false)
    } else {
      setError(null)
      onValidChange(true)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const err = validate(value)
    if (err) {
      setError(err)
      onValidChange(false)
      setShake(true)
      setTimeout(() => setShake(false), 450)
      return
    }
    setError(null)
    onValidChange(true)
    onSubmit()
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div
        className={[
          styles.row,
          error ? styles.rowError : "",
          shake ? animations.shake : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <svg
          className={styles.icon}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M23 7.5s-.2-1.5-.9-2.2c-.8-.9-1.8-.9-2.2-1C16.7 4 12 4 12 4s-4.7 0-7.9.3c-.5.1-1.4.1-2.2 1-.7.7-.9 2.2-.9 2.2S.7 9.3.7 11.1v1.8c0 1.8.3 3.6.3 3.6s.2 1.5.9 2.2c.9.9 2 .9 2.5 1 1.8.1 7.6.2 7.6.2s4.7 0 7.9-.3c.5-.1 1.4-.1 2.2-1 .7-.7.9-2.2.9-2.2s.3-1.8.3-3.6v-1.8c0-1.8-.3-3.5-.3-3.5z"
            fill="currentColor"
            opacity=".18"
          />
          <path
            d="M9.8 8.5v7l6-3.5-6-3.5z"
            fill="currentColor"
          />
        </svg>

        <input
          ref={inputRef}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          className={styles.input}
          placeholder={t("hero.inputPlaceholder")}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "url-error" : undefined}
          disabled={loading}
        />

        <button
          type="submit"
          className={styles.submit}
          disabled={loading || !value.trim()}
          aria-label={t("hero.submit")}
        >
          {loading ? (
            <span className={animations.spinner} aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 20 20" fill="none" width="16" height="16" aria-hidden="true">
              <path
                d="M4 10h12M11 5l5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          <span className={styles.submitLabel}>
            {loading ? t("hero.processing") : t("hero.submit")}
          </span>
        </button>
      </div>

      {error && (
        <div id="url-error" className={styles.error} role="alert">
          <svg
            className={styles.errorIcon}
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M10 6v4.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="10" cy="13.5" r="1" fill="currentColor" />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </form>
  )
})

export default UrlInput
