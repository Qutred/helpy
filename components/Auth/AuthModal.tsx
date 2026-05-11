'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthProvider';
import animations from '@/styles/Animations.module.css';
import styles from './AuthModal.module.css';

type AuthMode = 'login' | 'register';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal({
  isOpen,
  onClose,
  initialMode = 'login',
}: Props) {
  const { t } = useTranslation();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Per-field validation errors
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  // Sync mode with initialMode when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setEmail('');
      setPassword('');
      setError(null);
      setSuccessMsg(null);
      setEmailError(null);
      setPasswordError(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const validateEmail = (value: string): string | null => {
    const v = value.trim();
    if (!v) return t('auth.emptyEmail');
    if (!EMAIL_REGEX.test(v)) return t('auth.invalidEmail');
    return null;
  };

  const validatePassword = (value: string): string | null => {
    const v = value.trim();
    if (!v) return t('auth.emptyPassword');
    if (v.length < 6) return t('auth.shortPassword');
    if (v.length > 128) return t('auth.longPassword');
    return null;
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailError) {
      const err = validateEmail(value);
      if (!err) setEmailError(null);
    }
  };

  const handleEmailBlur = () => {
    if (!email.trim()) return;
    setEmailError(validateEmail(email));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (passwordError) {
      const err = validatePassword(value);
      if (!err) setPasswordError(null);
    }
  };

  const handlePasswordBlur = () => {
    if (!password.trim()) return;
    setPasswordError(validatePassword(password));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Validate all fields before submit
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    setEmailError(emailErr);
    setPasswordError(passwordErr);

    if (emailErr || passwordErr) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        const { error: err } = await signIn(email.trim(), password);
        if (err) {
          setError(err);
        } else {
          onClose();
        }
      } else {
        const { error: err } = await signUp(email.trim(), password);
        if (err) {
          setError(err);
        } else {
          onClose();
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
    setEmailError(null);
    setPasswordError(null);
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

        <form
          onSubmit={handleSubmit}
          className={`${styles.form} ${shake ? animations.shake : ''}`}
          noValidate
        >
          <div className={styles.field}>
            <label htmlFor='auth-email' className={styles.label}>
              {t('auth.email')}
            </label>
            <input
              id='auth-email'
              type='email'
              className={`${styles.input} ${emailError ? styles.inputError : ''}`}
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              onBlur={handleEmailBlur}
              required
              autoComplete='email'
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'email-error' : undefined}
            />
            {emailError && (
              <div id='email-error' className={styles.fieldError} role='alert'>
                <svg
                  className={styles.fieldErrorIcon}
                  viewBox='0 0 16 16'
                  fill='none'
                  aria-hidden='true'
                >
                  <circle
                    cx='8'
                    cy='8'
                    r='6'
                    stroke='currentColor'
                    strokeWidth='1.4'
                  />
                  <path
                    d='M8 5v3.5'
                    stroke='currentColor'
                    strokeWidth='1.6'
                    strokeLinecap='round'
                  />
                  <circle cx='8' cy='11' r='0.8' fill='currentColor' />
                </svg>
                <span>{emailError}</span>
              </div>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor='auth-password' className={styles.label}>
              {t('auth.password')}
            </label>
            <input
              id='auth-password'
              type='password'
              className={`${styles.input} ${passwordError ? styles.inputError : ''}`}
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              onBlur={handlePasswordBlur}
              required
              minLength={6}
              maxLength={128}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? 'password-error' : undefined}
            />
            {passwordError && (
              <div
                id='password-error'
                className={styles.fieldError}
                role='alert'
              >
                <svg
                  className={styles.fieldErrorIcon}
                  viewBox='0 0 16 16'
                  fill='none'
                  aria-hidden='true'
                >
                  <circle
                    cx='8'
                    cy='8'
                    r='6'
                    stroke='currentColor'
                    strokeWidth='1.4'
                  />
                  <path
                    d='M8 5v3.5'
                    stroke='currentColor'
                    strokeWidth='1.6'
                    strokeLinecap='round'
                  />
                  <circle cx='8' cy='11' r='0.8' fill='currentColor' />
                </svg>
                <span>{passwordError}</span>
              </div>
            )}
          </div>

          {error && (
            <div className={styles.submitError} role='alert'>
              <span>{error}</span>
            </div>
          )}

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
