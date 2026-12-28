import Image from 'next/image';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { certifications, education } from '@/data/profile';
import styles from './about.module.css';

/** Education and certifications. */
export default function Facts() {
  return (
    <div className={styles.facts}>
      <div>
        <h2>Education</h2>
        <ul>
          {education.map(({ degree, school, year }) => (
            <li key={degree}>
              <div>
                <p className={styles.itemName}>{degree}</p>
                <p>{school}, {year}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2>Certifications</h2>
        <ul>
          {certifications.map(({ name, issuer, logo, url }) => (
            <li key={name}>
              <Image src={logo} alt="" width={36} height={36} className={styles.logo} />
              <div>
                <p className={styles.itemName}>
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${name}, view certificate, opens in a new tab`}
                    >
                      {name}
                    </a>
                  ) : name}
                </p>
                <p>{issuer}{url && <FaExternalLinkAlt aria-hidden />}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
