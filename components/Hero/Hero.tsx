'use client';

import { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../Auth/AuthProvider';
import animations from '@/styles/Animations.module.css';
import Options, { type Mode, type OutputLang } from '../Options/Options';
import UrlInput, { type UrlInputHandle } from '../UrlInput/UrlInput';
import Loader from '../Loader/Loader';
import Result from '../Result/Result';
import styles from './Hero.module.css';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function Hero() {
  const { t, i18n } = useTranslation();
  const { user, credits, refreshCredits } = useAuth();
  const inputRef = useRef<UrlInputHandle>(null);

  const [url, setUrl] = useState('');
  const [isValid, setIsValid] = useState(false);

  const [language, setLanguage] = useState<OutputLang>(
    ['en', 'uk', 'ru'].includes(i18n.resolvedLanguage ?? '') ?
      (i18n.resolvedLanguage as OutputLang)
    : 'uk',
  );
  const [mode, setMode] = useState<Mode>('summary');

  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');

  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async () => {
    setStatus('loading');
    setErrorMsg(null);
    setResult('');

    // Auth check before submitting
    if (!user) {
      setErrorMsg(t('auth.unauthenticatedError'));
      setStatus('error');
      return;
    }

    if (credits !== null && credits <= 0) {
      setErrorMsg(t('auth.insufficientCredits'));
      setStatus('error');
      return;
    }

    try {
      const res = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, language, mode }),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error(t('auth.unauthenticatedError'));
        if (res.status === 403) throw new Error(t('auth.insufficientCredits'));
        if (res.status === 404) throw new Error(t('errors.noSubtitles'));
        throw new Error(t('errors.server'));
      }

      const json = (await res.json()) as
        | { success: true; data: string }
        | { success: false; error: string };

      if (!json.success) {
        throw new Error(json.error || t('errors.generic'));
      }

      setResult(json.data);
      setStatus('success');

      // Refresh credits after successful request
      await refreshCredits();
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : t('errors.network');
      setErrorMsg(message);
      setStatus('error');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResult('');
    setErrorMsg(null);
    inputRef.current?.clear();
    inputRef.current?.focus();
  };

  useEffect(() => {
    if (status === 'success' || status === 'error') {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    }
  }, [status]);

  return (
    <>
      <section className={styles.hero}>
        {/* Infinite CSS-animated red background */}
        <div className={styles.bgBase} aria-hidden='true' />
        <div className={styles.bgBlobs} aria-hidden='true' />
        <div className={styles.particles} aria-hidden='true' />

        {/* Floating stage — video previews, transcripts, chips */}
        <div className={styles.stage} aria-hidden='true'>
          {/* Thumbnail 1 — top left */}
          <div className={`${styles.floater} ${styles.f1}`}>
            <div className={styles.thumb}>
              <div className={`${styles.thumbImage} ${styles.thumbImageA}`}>
                <span className={styles.playBtn} />
                <span className={styles.duration}>12:47</span>
              </div>
              <div className={styles.thumbMeta}>
                <span className={`${styles.thumbBar} ${styles.medium}`} />
                <span className={`${styles.thumbBar} ${styles.short}`} />
              </div>
            </div>
          </div>

          {/* Bubble — top right */}
          <div className={`${styles.floater} ${styles.f2}`}>
            <div className={`${styles.bubble} ${styles.bubbleMirror}`}>
              <span className={styles.bubbleTime}>00:42</span>
              <p className={styles.bubbleText}>
                So let&apos;s dive into the <span>main topic</span> of
                today&apos;s video and see how it works...
              </p>
            </div>
          </div>

          {/* Thumbnail 2 — bottom left */}
          <div className={`${styles.floater} ${styles.f3}`}>
            <div className={styles.thumb}>
              <div className={`${styles.thumbImage} ${styles.thumbImageB}`}>
                <span className={styles.playBtn} />
                <span className={styles.duration}>08:15</span>
              </div>
              <div className={styles.thumbMeta}>
                <span className={`${styles.thumbBar} ${styles.short}`} />
                <span className={`${styles.thumbBar} ${styles.medium}`} />
              </div>
            </div>
          </div>

          {/* Bubble — bottom right */}
          <div className={`${styles.floater} ${styles.f4}`}>
            <div className={styles.bubble}>
              <span className={styles.bubbleTime}>03:18</span>
              <p className={styles.bubbleText}>
                In summary, the <span>three key points</span> you need to
                remember are...
              </p>
            </div>
          </div>

          {/* Chip — middle left */}
          <div className={`${styles.floater} ${styles.f5}`}>
            <div className={styles.chip}>
              <span className={styles.chipDot} />
              AI Analyzing
            </div>
          </div>

          {/* Chip — middle right */}
          <div className={`${styles.floater} ${styles.f6}`}>
            <div className={styles.chip}>
              EN <span className={styles.chipArrow}>→</span> UK
            </div>
          </div>

          {/* Thumbnail 3 — top center-left */}
          <div className={`${styles.floater} ${styles.f7}`}>
            <div className={styles.thumb}>
              <div className={`${styles.thumbImage} ${styles.thumbImageC}`}>
                <span className={styles.playBtn} />
                <span className={styles.duration}>24:03</span>
              </div>
              <div className={styles.thumbMeta}>
                <span className={`${styles.thumbBar} ${styles.medium}`} />
                <span className={`${styles.thumbBar} ${styles.short}`} />
              </div>
            </div>
          </div>

          {/* Chip — bottom center-right */}
          <div className={`${styles.floater} ${styles.f8}`}>
            <div className={styles.chip}>
              <span className={styles.chipDot} />
              Summary ready
            </div>
          </div>

          {/* Bubble — bottom center */}
          <div className={`${styles.floater} ${styles.f9}`}>
            <div className={`${styles.bubble} ${styles.bubbleMirror}`}>
              <span className={styles.bubbleTime}>01:05</span>
              <p className={styles.bubbleText}>
                Welcome back everyone, today we&apos;re going to{' '}
                <span>break down</span> a really important concept...
              </p>
            </div>
          </div>
        </div>

        <div className={styles.container}>
          <div className={`${styles.card} ${animations.fadeInUp}`}>
            <span
              className={`${styles.eyebrow} ${animations.fadeInUp} ${animations.delay100}`}
            >
              <span className={styles.eyebrowDot} aria-hidden='true' />
              {t('hero.eyebrow')}
            </span>

            <h1
              className={`${styles.title} ${animations.fadeInUp} ${animations.delay200}`}
            >
              {t('hero.titleLead')}{' '}
              <span className={styles.titleAccent}>
                {t('hero.titleAccent')}
              </span>
            </h1>

            <p
              className={`${styles.subtitle} ${animations.fadeInUp} ${animations.delay300}`}
            >
              {t('hero.subtitle')}
            </p>

            <div
              className={`${styles.formBlock} ${animations.fadeInUp} ${animations.delay300}`}
            >
              <UrlInput
                ref={inputRef}
                value={url}
                onChange={setUrl}
                onValidChange={setIsValid}
                onSubmit={handleSubmit}
                loading={status === 'loading'}
              />

              {isValid && status !== 'loading' && (
                <div className={animations.fadeInUp}>
                  <Options
                    language={language}
                    onLanguageChange={setLanguage}
                    mode={mode}
                    onModeChange={setMode}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {status === 'loading' && (
        <section
          ref={resultRef}
          style={{
            maxWidth: '720px',
            margin: 'var(--space-8) auto 0',
            padding: '0 var(--space-6)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Loader />
        </section>
      )}

      {status === 'error' && errorMsg && (
        <section
          ref={resultRef}
          style={{
            maxWidth: '720px',
            margin: 'var(--space-8) auto 0',
            padding: '0 var(--space-6)',
          }}
        >
          <div
            role='alert'
            style={{
              padding: 'var(--space-5)',
              background: 'var(--color-danger-soft)',
              border: '1px solid rgba(204, 0, 0, 0.25)',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--color-danger)',
              fontSize: 'var(--fs-sm)',
              fontWeight: 500,
            }}
          >
            {errorMsg}
          </div>
        </section>
      )}

      {status === 'success' && result && (
        <div ref={resultRef}>
          <Result data={result} onReset={handleReset} />
        </div>
      )}
    </>
  );
}
