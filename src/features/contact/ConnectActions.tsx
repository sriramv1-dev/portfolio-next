import { useEffect, useState } from 'react';
import { FaCheck, FaDownload, FaGithub, FaLinkedin, FaRegCopy } from 'react-icons/fa';
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from '@/data/profile';
import styles from './contactBar.module.css';

const COPIED_MS = 2000;

/** The four ways to get in touch. CSS hides two of the labels while the bar is small. */
export default function ConnectActions() {
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const isCopied = copy === 'copied';

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setCopy('idle'), COPIED_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  return (
    <div className={styles.contact} data-copy={copy}>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={copyEmail}>
          {isCopied ? <FaCheck aria-hidden /> : <FaRegCopy aria-hidden />}
          {isCopied ? 'Copied' : 'Copy email'}
        </button>
        <a href={RESUME_PATH} download>
          <FaDownload aria-hidden />
          Resume
        </a>
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={styles.icon}>
          <FaLinkedin aria-hidden />
          <span>LinkedIn</span>
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={styles.icon}>
          <FaGithub aria-hidden />
          <span>GitHub</span>
        </a>
      </div>
      <p role="status" className={copy === 'failed' ? styles.fallback : styles.announcement}>
        {isCopied && 'Email address copied'}
        {copy === 'failed' && `Copying is blocked. My email is ${EMAIL}`}
      </p>
    </div>
  );
}
