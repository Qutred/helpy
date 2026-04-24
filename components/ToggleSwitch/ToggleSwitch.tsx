"use client"

import animations from "@/styles/Animations.module.css"

type Props = {
  leftLabel: string
  rightLabel: string
  /** false = left selected, true = right selected */
  checked: boolean
  onChange: (checked: boolean) => void
  ariaLabel?: string
  compact?: boolean
}

export default function ToggleSwitch({
  leftLabel,
  rightLabel,
  checked,
  onChange,
  ariaLabel,
  compact = false,
}: Props) {
  const className = [animations.toggle, compact ? animations.toggleCompact : ""]
    .filter(Boolean)
    .join(" ")

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? `${leftLabel} / ${rightLabel}`}
      className={className}
      onClick={() => onChange(!checked)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") onChange(false)
        if (e.key === "ArrowRight") onChange(true)
      }}
    >
      <span className={animations.toggleTrack}>
        <span className={animations.toggleLabelLeft}>{leftLabel}</span>
        <span className={animations.toggleLabelRight}>{rightLabel}</span>
        <span className={animations.toggleThumb} aria-hidden="true" />
      </span>
    </button>
  )
}
