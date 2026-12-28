import type { ReactNode, Ref } from 'react';
import Image from 'next/image';
import { FaChevronDown } from 'react-icons/fa';
import type { Experience } from '@/data/portfolio';
import styles from './companyRow.module.css';

interface CompanyRowProps {
  job: Experience;
  isOpen: boolean;
  /** The character has stopped here. */
  isStop: boolean;
  /** The company used a skill that matches the search. */
  isMatch: boolean;
  onClick: () => void;
  ref?: Ref<HTMLLIElement>;
  /** What the open row shows. It stays while the row closes. */
  children?: ReactNode;
}

export default function CompanyRow({ job, isOpen, isStop, isMatch, onClick, ref, children }: CompanyRowProps) {
  const panelId = `phone-journey-${job.id}`;
  const Name = isMatch ? 'mark' : 'span';

  return (
    <li ref={ref} className={styles.row} data-stop={isStop || undefined}>
      <button
        type="button"
        className={styles.company}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onClick}
      >
        <span className={styles.logo}>
          <Image src={job.logo} alt="" width={64} height={40} />
        </span>
        <span className={styles.text}>
          <span>
            <Name className={styles.name}>{job.shortName}</Name>
          </span>{' '}
          <span className={styles.dates}>{`${job.from} — ${job.to ?? 'Present'}`}</span>
        </span>
        {/* aria-expanded says the same */}
        <FaChevronDown className={styles.sign} aria-hidden />
      </button>
      <div id={panelId} className={styles.panel} data-open={isOpen || undefined} inert={!isOpen}>
        <div className={styles.clip}>{children}</div>
      </div>
    </li>
  );
}
