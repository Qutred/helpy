'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import animations from '@/styles/Animations.module.css';
import styles from './Result.module.css';

type Props = {
  data: string;
  onReset: () => void;
};

export default function Result({ data, onReset }: Props) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    const blob = new Blob([data], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `helpy-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className={styles.section}>
      <div className={`${styles.card} ${animations.fadeInUp}`}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            <span className={styles.dot} aria-hidden='true' />
            {t('result.title')}
          </h2>
          <div className={styles.actions}>
            <button
              type='button'
              className={styles.action}
              onClick={handleCopy}
              aria-live='polite'
            >
              <svg
                className={styles.actionIcon}
                viewBox='0 0 20 20'
                fill='none'
                aria-hidden='true'
              >
                <rect
                  x='6'
                  y='6'
                  width='10'
                  height='10'
                  rx='2'
                  stroke='currentColor'
                  strokeWidth='1.6'
                />
                <path
                  d='M4 14V5a1 1 0 011-1h9'
                  stroke='currentColor'
                  strokeWidth='1.6'
                  strokeLinecap='round'
                />
              </svg>
              {copied ? t('result.copied') : t('result.copy')}
            </button>
            <button
              type='button'
              className={styles.action}
              onClick={handleDownload}
            >
              <svg
                className={styles.actionIcon}
                viewBox='0 0 20 20'
                fill='none'
                aria-hidden='true'
              >
                <path
                  d='M10 3v10m0 0l-4-4m4 4l4-4M4 17h12'
                  stroke='currentColor'
                  strokeWidth='1.6'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
              {t('result.download')}
            </button>
            <button type='button' className={styles.action} onClick={onReset}>
              <svg
                className={styles.actionIcon}
                viewBox='0 0 20 20'
                fill='none'
                aria-hidden='true'
              >
                <path
                  d='M4 10a6 6 0 1010-4.24M4 5v4h4'
                  stroke='currentColor'
                  strokeWidth='1.6'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
              {t('result.reset')}
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => <h1 className={styles.h1}>{children}</h1>,
              h2: ({ children }) => <h2 className={styles.h2}>{children}</h2>,
              h3: ({ children }) => <h3 className={styles.h3}>{children}</h3>,
              p: ({ children }) => (
                <p className={styles.paragraph}>{children}</p>
              ),
              ul: ({ children }) => <ul className={styles.list}>{children}</ul>,
              ol: ({ children }) => (
                <ol className={styles.orderedList}>{children}</ol>
              ),
              li: ({ children }) => (
                <li className={styles.listItem}>{children}</li>
              ),
              strong: ({ children }) => (
                <strong className={styles.bold}>{children}</strong>
              ),
              em: ({ children }) => (
                <em className={styles.italic}>{children}</em>
              ),
              blockquote: ({ children }) => (
                <blockquote className={styles.blockquote}>
                  {children}
                </blockquote>
              ),
              code: ({ children }) => (
                <code className={styles.code}>{children}</code>
              ),
              hr: () => <hr className={styles.divider} />,
              a: ({ href, children }) => (
                <a
                  href={href}
                  className={styles.link}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {children}
                </a>
              ),
            }}
          >
            {data}
          </ReactMarkdown>
        </div>
      </div>
    </section>
  );
}
