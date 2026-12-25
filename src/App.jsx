import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Heart, Music2, Pause, Play, Volume2 } from 'lucide-react';
import './gallery.css';

const photoNames = [
  '20251218_160530 (1).jpg',
  '20260829_125324 (1).jpg',
  '20261215_162626 (1).jpg',
  '20261215_162631 (1).jpg',
  '20261219_154912 (1).jpg',
  '20261219_154916 (1).jpg',
  'FB_IMG_1736817879911 (1).jpg',
  'IMG-20240127-WA0021 (1).jpg',
  'IMG-20241231-WA0020 (1).jpg',
  'IMG-20250424-WA0015 (1).jpg',
  'IMG-20251120-WA0009 (1).jpg',
  'IMG-20260602-WA0030 (1).jpg',
  'IMG-20260602-WA0034 (1).jpg',
  'IMG-20260602-WA0038 (1).jpg',
  'IMG-20260610-WA0000 (1).jpg',
  'IMG-20260616-WA0001 (1).jpg',
  'IMG-20261202-WA0012 (1).jpg',
  'IMG-20261202-WA0013 (1).jpg',
  '20260309_102125.jpg',
  '20260309_112525.jpg',
  '20260819_143049.jpg',
  '20261108_160729.jpg',
  'IMG-20260409-WA0019.jpg',
  'IMG-20261118-WA0050.jpg',
  '20251218_154928 (1).jpg',
];

const publicUrl = (path) => `${import.meta.env.BASE_URL}${path}`;
const photoUrl = (name) => publicUrl(`memories/${encodeURIComponent(name)}`);const fireworkPalette = ['#c65d4b', '#e67d45', '#d39a25', '#a84958', '#f0b84a'];
const fireworkBursts = [
  { x: '10%', y: '20%' },
  { x: '30%', y: '42%' },
  { x: '50%', y: '16%' },
  { x: '70%', y: '42%' },
  { x: '90%', y: '20%' },
  { x: '24%', y: '68%' },
  { x: '76%', y: '68%' },
  { x: '50%', y: '52%' },
].map((origin, burstIndex) => ({
  ...origin,
  sparks: Array.from({ length: 32 }, (_, index) => {
    const angle = (index / 32) * Math.PI * 2 + burstIndex * 0.31;
    const distance = 150 + Math.random() * 280;
    return {
      dx: `${Math.cos(angle) * distance}px`,
      dy: `${Math.sin(angle) * distance}px`,
      delay: `${burstIndex * 360 + (index % 4) * 45}ms`,
      color: fireworkPalette[(index + burstIndex) % fireworkPalette.length],
    };
  }),
}));

function App() {
  const [screen, setScreen] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [openingWindow, setOpeningWindow] = useState(false);
  const [showMobileContinue, setShowMobileContinue] = useState(false);
  const audioRef = useRef(null);
  const windowTimerRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play().then(() => {
      setPlaying(true);
      setNeedsTap(false);
    }).catch(() => setNeedsTap(true));
  }, []);

  useEffect(() => {
    const startFromFirstGesture = () => {
      const audio = audioRef.current;
      if (!audio || !audio.paused) return;
      audio.play().then(() => {
        setPlaying(true);
        setNeedsTap(false);
      }).catch(() => setNeedsTap(true));
    };
    window.addEventListener('pointerdown', startFromFirstGesture, { once: true });
    window.addEventListener('keydown', startFromFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startFromFirstGesture);
      window.removeEventListener('keydown', startFromFirstGesture);
    };
  }, []);

  useEffect(() => {
    if (screen !== 2) return undefined;
    const cards = document.querySelectorAll('.gallery-item');
    if (!('IntersectionObserver' in window)) {
      cards.forEach((card) => card.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -30px 0px' });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [screen]);

  useEffect(() => {
    setShowMobileContinue(false);
    if (screen !== 2 || !window.matchMedia('(max-width: 760px)').matches) return undefined;
    const galleryEnd = document.querySelector('.gallery-end');
    if (!galleryEnd || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setShowMobileContinue(entry.isIntersecting);
    }, { threshold: 0.35 });
    observer.observe(galleryEnd);
    return () => observer.disconnect();
  }, [screen]);

  const playSong = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
      setNeedsTap(false);
    } catch {
      setPlaying(false);
      setNeedsTap(true);
    }
  };

  const navigate = (destination) => {
    window.clearTimeout(windowTimerRef.current);
    setScreen(destination);
    setOpeningWindow(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    windowTimerRef.current = window.setTimeout(() => setOpeningWindow(false), 900);
  };
  const next = () => navigate(Math.min(3, screen + 1));
  const back = () => navigate(Math.max(0, screen - 1));

  return <main className="site-shell">
    <div className="grain" aria-hidden="true" />
    {openingWindow && <div className="window-transition" aria-hidden="true"><div className="window-panel window-panel-left"><span className="window-handle"/></div><div className="window-panel window-panel-right"><span className="window-handle"/></div><span className="window-spark">♡</span></div>}
    <header className="topbar">
      <button className="wordmark" onClick={() => navigate(0)} aria-label="Go to beginning"><span className="wordmark-heart">♡</span><img className="cake-mark" src={publicUrl('birthday-cake.png')} alt=""/> a little something</button>
      <div className="top-right"><span className="date-label">MADE WITH LOVE · 2026</span><button className="sound-toggle" onClick={playSong} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? <Pause size={15}/> : <Music2 size={15}/>}<span>{playing ? 'PAUSE' : 'OUR SONG'}</span></button></div>
    </header>

    <section className="stage" aria-live="polite">
      {screen === 0 && <div className="hero screen-in">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> A NOTE FOR MY FAVOURITE PERSON <Heart size={13} fill="currentColor"/></div>
          <h1>Today is all<br/>about <em>you,</em><br/><span className="name-line">Manikh<span className="period">.</span></span></h1>
          <p className="hero-note">A tiny corner of the internet, made to remind you how very loved you are.</p>
          <button className="primary-button" onClick={next}>Open your little surprise <ArrowRight size={17}/></button>
          <div className="hero-foot"><span>TAKE YOUR TIME</span><span className="foot-rule"/><span>THERE'S A LITTLE LOVE IN EVERY PAGE</span></div>
        </div>
        <div className="hero-left-memory photo-frame"><img src={photoUrl('01_selfie-2.png')} onError={(event) => { event.currentTarget.style.display = 'none'; }} alt="A little illustrated portrait of us"/><span className="hero-memory-note">us, always ♡</span></div>
        <div className="hero-visual"><div className="photo-frame hero-photo"><img src={photoUrl('FB_IMG_1736817879911 (1).jpg')} onError={(event) => { event.currentTarget.style.display = 'none'; }} alt="Manikh's favourite portrait"/><span className="photo-fallback"><span className="fallback-icon">♡</span><b>our favourite photo</b><small>a little memory of us</small></span></div><span className="birthday-date">2003.12.26</span><div className="photo-caption"><span className="caption-star">✳</span><span>my favourite<br/><i>view in the world</i></span></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/></div>
        <div className="hero-milestone" aria-label="23 years completed"><div className="milestone-candles" aria-hidden="true"><span className="number-candle">2</span><span className="number-candle">3</span></div><span className="milestone-label">years completed</span></div>
        <span className="birthday-date mobile-birthday-date">2003.12.26</span>
        <div className="scroll-hint" onClick={next}><span>A LITTLE SURPRISE AWAITS</span><ArrowDown size={14}/></div>
      </div>}

      {screen === 1 && <div className="intro-screen screen-in">
        <div className="intro-art"><div className="sun-disc"/><div className="intro-photo photo-frame"><img src={photoUrl('IMG-20240127-WA0021 (1).jpg')} onError={(event) => { event.currentTarget.style.display = 'none'; }} alt="Our first date"/><span className="photo-fallback"><span className="fallback-icon">✿</span><b>just us, being us</b><small>one of my favourites</small></span></div><span className="floating-heart">♡</span><span className="handwritten">our first date</span></div>
        <div className="intro-copy"><div className="eyebrow"><span className="eyebrow-line"/> CHAPTER ONE · A LITTLE REMINDER</div><h2>Before we begin,<br/>just know <em>this:</em></h2><p>Getting to know you has been one of my life's loveliest surprises. So I saved a few little moments here — the ones that make me smile every time.</p><p className="muted-copy">Tap through. They're all yours.</p><button className="text-button" onClick={next}>See all our photos <span aria-hidden="true"><ArrowRight size={18}/></span></button><div className="screen-index">01 <span>/</span> 03</div></div>
        <div className="intro-now-art"><div className="now-disc"/><div className="now-photo photo-frame"><img src={photoUrl('20261219_154912 (1).jpg')} onError={(event) => { event.currentTarget.style.display = 'none'; }} alt="A recent photo of us"/><span className="photo-fallback"><span className="fallback-icon">♡</span><b>us, now</b></span></div><span className="now-caption">this is now</span></div>
      </div>}

      {screen === 2 && <div className="gallery-page screen-in">
        <div className="gallery-heading"><div className="eyebrow centered"><span className="eyebrow-line"/> OUR LITTLE COLLECTION <span className="eyebrow-line"/></div><h2>All these little <em>moments.</em></h2><p>Every photo holds a piece of us. Take your time and scroll through, my love.</p><span className="gallery-count">{photoNames.length} MEMORIES · KEEP SCROLLING ↓</span></div>
        <div className="gallery-list">{photoNames.map((name, index) => <figure className={`gallery-item ${index % 2 ? 'tilt-left' : 'tilt-right'} ${name === '20261108_160729.jpg' ? 'show-her-more' : ''}`} key={name}>
          <div className="gallery-image"><span className="gallery-placeholder">♡</span><img src={photoUrl(name)} alt={`Our memory ${index + 1}`} loading={index < 2 ? 'eager' : 'lazy'} onError={(event) => { event.currentTarget.style.display = 'none'; }}/></div>
          <figcaption><div className="gallery-caption-copy"><span>{name === 'IMG-20240127-WA0021 (1).jpg' ? 'OUR FIRST DATE' : `MEMORY ${String(index + 1).padStart(2, '0')}`}</span><small>{name === 'IMG-20240127-WA0021 (1).jpg' ? 'The day our story began.' : 'one for keeps'}</small></div><span className="gallery-caption-heart">♡</span></figcaption>
        </figure>)}</div>
        <div className="gallery-end"><span className="gallery-end-flower">✿</span><p>And every day with you gives me another one to keep.</p><button className="primary-button desktop-gallery-next" onClick={next}>One more thing <ArrowRight size={17}/></button></div>
      </div>}

      {screen === 3 && <div className="ending-screen screen-in"><div className="fireworks" aria-hidden="true">{fireworkBursts.map((burst, burstIndex) => <div className="firework-burst" key={burstIndex} style={{ '--origin-x': burst.x, '--origin-y': burst.y }}>{burst.sparks.map((spark, sparkIndex) => <i key={sparkIndex} style={{ '--spark-x': spark.dx, '--spark-y': spark.dy, '--spark-delay': spark.delay, '--spark-color': spark.color }}/>)}</div>)}</div><div className="ending-spark">✳</div><div className="eyebrow centered"><span className="eyebrow-line"/> THE BEST PART IS STILL AHEAD <span className="eyebrow-line"/></div><h2>Happy birthday,<br/><em>my Manikh.</em></h2><p className="ending-message">I hope this next trip around the sun brings you the gentlest mornings, the loudest laughs, and all the little things your heart has been wishing for.</p><img className="ending-kiss" src={photoUrl('kiss.png')} alt="A little kiss for you"/><div className="signature">I love you, always <span>♡</span></div><p className="sudu-note">Oyage sudu oyata godak adarei.</p><button className="primary-button replay-button" onClick={() => navigate(0)}>Read it all again <Heart size={16}/></button><div className="ending-decoration">✿ &nbsp; ✳ &nbsp; ♡</div></div>}
    </section>

    {screen > 0 && <button className="back-link" onClick={back}><ArrowLeft size={14}/> BACK</button>}
    {screen === 2 && showMobileContinue && <button className="mobile-next-fab" onClick={next}>Continue to birthday note <ArrowRight size={16}/></button>}
    <footer className="footer"><span>FOR MANIKH, WITH ALL MY HEART</span><span className="footer-heart">♥</span><span>SCROLL LESS, LOVE MORE</span></footer>
    <button className={`music-fab ${playing ? 'is-playing' : ''}`} onClick={playSong} aria-label={playing ? 'Pause birthday song' : 'Play birthday song'}>{playing ? <Volume2 size={18}/> : <Play size={17}/>}<span>{playing ? 'happy birthday ♡' : needsTap ? 'tap to play birthday song' : 'happy birthday ♡'}</span><span className="music-bars"><i/><i/><i/><i/></span></button>
    <audio ref={audioRef} src={publicUrl('song.wav')} autoPlay loop preload="auto" onCanPlay={(event) => { const audio = event.currentTarget; if (audio.paused) audio.play().catch(() => setNeedsTap(true)); }} onPause={() => setPlaying(false)} onPlay={() => { setPlaying(true); setNeedsTap(false); }} />
  </main>;
}

export default App;
