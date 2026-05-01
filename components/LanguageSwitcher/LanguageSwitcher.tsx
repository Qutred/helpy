'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './LanguageSwitcher.module.css';
import Image from 'next/image';

type Lang = { code: 'en' | 'uk' | 'ru'; label: string; flag: string };

const LANGS: Lang[] = [
  { code: 'uk', label: 'Українська', flag: '/assets/images/flags/uk.svg' },
  { code: 'en', label: 'English', flag: 'assets/images/flags/us.svg' },
  { code: 'ru', label: 'Русский', flag: 'assets/images/flags/ru.svg' },
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const current =
    LANGS.find((l) => l.code === (i18n.resolvedLanguage ?? i18n.language)) ??
    LANGS[0];

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const change = (code: Lang['code']) => {
    i18n.changeLanguage(code);
    setOpen(false);
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        type='button'
        className={styles.trigger}
        aria-haspopup='listbox'
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Image
          width={20}
          height={20}
          alt={current.label}
          src={current.flag}
          className={styles.flag}
          aria-hidden='true'
        />
        <span>{current.code.toUpperCase()}</span>
        <svg
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
          viewBox='0 0 20 20'
          fill='none'
          aria-hidden='true'
        >
          <path
            d='M5 7.5l5 5 5-5'
            stroke='currentColor'
            strokeWidth='1.8'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      </button>

      <ul
        role='listbox'
        className={`${styles.menu} ${open ? styles.menuOpen : ''}`}
        aria-label='Language'
      >
        {LANGS.map((lng) => {
          const active = lng.code === current.code;
          return (
            <li key={lng.code}>
              <button
                type='button'
                role='option'
                aria-selected={active}
                className={`${styles.option} ${active ? styles.optionActive : ''}`}
                onClick={() => change(lng.code)}
              >
                <Image
                  width={20}
                  height={20}
                  src={lng.flag}
                  alt={lng.label}
                  className={styles.flag}
                  aria-hidden='true'
                />

                <span>{lng.label}</span>
                {active && (
                  <svg
                    className={styles.check}
                    viewBox='0 0 20 20'
                    fill='none'
                    aria-hidden='true'
                  >
                    <path
                      d='M4 10.5l4 4 8-9'
                      stroke='currentColor'
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    />
                  </svg>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
