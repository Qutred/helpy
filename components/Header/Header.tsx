'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../Auth/AuthProvider';
import AuthModal from '../Auth/AuthModal';
import LanguageSwitcher from '../LanguageSwitcher/LanguageSwitcher';
import styles from './Header.module.css';

export default function Header() {
  const { t } = useTranslation();
  const { user, credits, loading, signOut } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>(
    'login',
  );

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href='/' className={styles.brand} aria-label='Helpy — home'>
          <span className={styles.logoMark} aria-hidden='true'>
            <svg viewBox='0 0 24 24' aria-hidden='true'>
              <path d='M8 5v14l11-7z' />
            </svg>
          </span>
          <span className={styles.brandName}>{t('header.logo')}</span>
          <span className={styles.tagline}>{t('header.tagline')}</span>
        </a>

        <div className={styles.actions}>
          {loading ?
            null
          : user ?
            <>
              <span className={styles.credits}>
                <svg
                  className={styles.coinIcon}
                  viewBox='0 0 20 20'
                  fill='none'
                  aria-hidden='true'
                >
                  <circle
                    cx='10'
                    cy='10'
                    r='8'
                    stroke='currentColor'
                    strokeWidth='1.6'
                  />
                  <path
                    d='M10 6v8M6 10h8'
                    stroke='currentColor'
                    strokeWidth='1.6'
                    strokeLinecap='round'
                  />
                </svg>
                {credits ?? '?'}/{t('header.credits')}
              </span>
              <button className={styles.authBtn} onClick={signOut}>
                {t('auth.logout')}
              </button>
            </>
          : <>
              <button
                className={styles.authBtn}
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
              >
                {t('auth.login')}
              </button>
              <button
                className={styles.authBtnPrimary}
                onClick={() => {
                  setAuthModalMode('register');
                  setIsAuthModalOpen(true);
                }}
              >
                {t('auth.register')}
              </button>
            </>
          }
          <LanguageSwitcher />
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </header>
  );
}
