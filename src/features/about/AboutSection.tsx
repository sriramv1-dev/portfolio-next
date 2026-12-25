import Image from 'next/image';
import { FaExternalLinkAlt } from 'react-icons/fa';
import ConnectActions from '@/components/ConnectActions';
import MyLogo from '@/components/MyLogo';
import { HEADLINE, SUMMARY, certifications, education } from '@/data/profile';
import AboutOrbit from './AboutOrbit';
import styles from './about.module.css';

export default function AboutSection() {
  return (
    <section id="about" aria-label="About" className={styles.about}>
      <div className={styles.hero}>
        <div className={styles.text}>
          <div className={styles.intro}>
            <p className={styles.greeting}>Hi.. I am</p>
            <h1 className={styles.name}>Sriram Voonna</h1>
            <p className={styles.headline}>{HEADLINE}</p>
          </div>
          <p className={styles.summary}>{SUMMARY}</p>
          <div className={styles.actions}>
            <ConnectActions />
          </div>
        </div>
        <div className={styles.figure}>
          <div className={styles.drawing} aria-hidden>
            <MyLogo characterId="character" />
          </div>
          <AboutOrbit />
        </div>
      </div>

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
    </section>
  );
}
