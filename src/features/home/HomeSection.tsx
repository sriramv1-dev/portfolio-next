import MyLogo from '@/components/MyLogo';
import Hero from './Hero';
import HomeSections from './HomeSections';
import './home.scss';

export default function HomeSection() {
  return (
    <section id="home" aria-label="Home" className="home-page">
      <div className="home-hero">
        <Hero />
        <div className="box2">
          <MyLogo characterId="character" />
        </div>
      </div>
      <HomeSections />
    </section>
  );
}
