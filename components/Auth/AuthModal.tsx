'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthProvider';
import styles from './AuthModal.module.css';

type AuthMode = 'login' | 'register';

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export default function AuthModal({ isOpen, onClose }: Props) {
  const { t } = useTranslation();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error: err } = await signIn(email, password);
        if (err) {
          setError(err);
        } else {
          onClose();
        }
      } else {
        const { error: err } = await signUp(email, password);
        if (err) {
          setError(err);
        } else {
          setSuccessMsg(t('auth.checkEmail'));
          setMode('login');
        }
      }
    } catch {
      setError(t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError(null);
    setSuccessMsg(null);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label='Close'
        >
          <svg viewBox='0 0 20 20' fill='none' width='20' height='20'>
            <path
              d='M5 5l10 10M15 5L5 15'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
            />
          </svg>
        </button>

        <h2 className={styles.title}>
          {mode === 'login' ? t('auth.login') : t('auth.register')}
        </h2>

        {successMsg && <div className={styles.success}>{successMsg}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor='auth-email' className={styles.label}>
              {t('auth.email')}
            </label>
            <input
              id='auth-email'
              type='email'
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete='email'
            />
          </div>

          <div className={styles.field}>
            <label htmlFor='auth-password' className={styles.label}>
              {t('auth.password')}
            </label>
            <input
              id='auth-password'
              type='password'
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button type='submit' className={styles.submit} disabled={loading}>
            {loading ?
              t('hero.processing')
            : mode === 'login' ?
              t('auth.login')
            : t('auth.register')}
          </button>
        </form>

        <p className={styles.switch}>
          {mode === 'login' ?
            <>
              {t('auth.noAccount')}{' '}
              <button
                type='button'
                className={styles.link}
                onClick={switchMode}
              >
                {t('auth.register')}
              </button>
            </>
          : <>
              {t('auth.hasAccount')}{' '}
              <button
                type='button'
                className={styles.link}
                onClick={switchMode}
              >
                {t('auth.login')}
              </button>
            </>
          }
        </p>
      </div>
    </div>
  );
}
