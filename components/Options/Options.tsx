'use client';

import { useTranslation } from 'react-i18next';
import ToggleSwitch from '../ToggleSwitch/ToggleSwitch';
import styles from './Options.module.css';

export type OutputLang = 'en' | 'uk' | 'ru';
export type Mode = 'full' | 'summary';

type Props = {
  language: OutputLang;
  onLanguageChange: (l: OutputLang) => void;
  mode: Mode;
  onModeChange: (m: Mode) => void;
};

const LANGS: { code: OutputLang; label: string; flag: string }[] = [
  { code: 'uk', label: 'UK', flag: '/assets/images/flags/uk.svg' },
  { code: 'en', label: 'EN', flag: '/assets/images/flags/us.svg' },
  { code: 'ru', label: 'RU', flag: '/assets/images/flags/ru.svg' },
];

export default function Options({
  language,
  onLanguageChange,
  mode,
  onModeChange,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className={styles.wrapper}>
      <div className={styles.group}>
        <span className={styles.label}>{t('options.outputLanguage')}</span>
        <div
          role='radiogroup'
          aria-label={t('options.outputLanguage')}
          className={styles.langRow}
        >
          {LANGS.map((l) => {
            const active = l.code === language;
            return (
              <button
                key={l.code}
                type='button'
                role='radio'
                aria-checked={active}
                className={`${styles.langOption} ${active ? styles.langActive : ''}`}
                onClick={() => onLanguageChange(l.code)}
              >
                <img
                  src={l.flag}
                  className={styles.langFlag}
                  aria-hidden='true'
                />
                <span> {l.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.group}>
        <span className={styles.label}>{t('options.resultType')}</span>
        <ToggleSwitch
          leftLabel={t('options.full')}
          rightLabel={t('options.summary')}
          checked={mode === 'summary'}
          onChange={(v) => onModeChange(v ? 'summary' : 'full')}
          ariaLabel={t('options.resultType')}
        />
      </div>
    </div>
  );
}
