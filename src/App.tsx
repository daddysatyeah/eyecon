import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { AudioLines, Award, BookOpen, Compass, Focus, Github, House, ImagePlus, Info, Linkedin, Maximize, Minimize, ScanEye, Video, X } from 'lucide-react';
import { asset, categories, perspectives, srcSet } from './library';
import { addedSceneCredits, photoCredits } from './credits';
import { useMedia } from './useMedia';
import { PreparedIllustration } from './vision/PreparedIllustration';
import { animalPortraitCredits } from './phase32-animal-portrait-credits';
import { birdPortraitCredits } from './phase32-bird-portrait-credits';
import { fishPortraitCredits } from './phase32-fish-portrait-credits';
import { readRoute, routeHash, type Destination, type Route } from './experiences/routes';
import { clearVisitedMedia } from './experiences/offline';

const LiveVision = lazy(() => import('./experiences/LiveVision').then(module => ({ default: module.LiveVision })));
const Studio = lazy(() => import('./experiences/Studio').then(module => ({ default: module.Studio })));
const BeyondSight = lazy(() => import('./experiences/BeyondSight').then(module => ({ default: module.BeyondSight })));
const Simulator = lazy(() => import('./Simulator').then(module => ({ default: module.Simulator })));

class ExperienceBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="experience-loading" id="main-content">
      <div className="experience-recovery">
        <h1 tabIndex={-1}>This experience could not open.</h1>
        <p>Check your connection and reload EYECON to try again.</p>
        <button className="primary-button" type="button" onClick={() => window.location.reload()}>Reload EYECON</button>
      </div>
    </main>;
  }
}

const portraitCredits: Record<string, readonly [string, string, string, string, string]> = {
  ...animalPortraitCredits,
  ...birdPortraitCredits,
  ...fishPortraitCredits,
};

const destinations = [
  { id: 'home', title: 'Home', icon: House }, { id: 'explore', title: 'Explore', icon: Compass }, { id: 'live', title: 'Live', icon: Video },
  { id: 'studio', title: 'Studio', icon: ImagePlus }, { id: 'beyond-sight', title: 'Beyond Sight', icon: AudioLines },
] satisfies { id: Destination; title: string; icon: typeof House }[];

function IconButton({ label, children, onClick }: {
  label: string; children: ReactNode; onClick: () => void;
}) {
  return <button className="icon-button glass" type="button" title={label} aria-label={label} onClick={onClick}>{children}</button>;
}

function Modal({ title, eyebrow, children, onClose }: { title: string; eyebrow?: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => { element.close(); };
  }, []);

  return <dialog ref={dialog} className="modal" aria-labelledby="modal-title" onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === dialog.current) onClose(); }}>
    <div className="modal-content">
      <div className="modal-heading">
        <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 id="modal-title">{title}</h2></div>
        <IconButton label="Close dialog" onClick={onClose}><X /></IconButton>
      </div>
      {children}
    </div>
  </dialog>;
}

function Brand({ onClick }: { onClick: () => void }) {
  return <button className="brand" type="button" onClick={onClick} aria-label="EYECON home">
    <Iris size={24} /> <span>EYECON<span className="brand-dot">.</span></span>
  </button>;
}

function Iris({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="11 11 42 42" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
    <circle cx="32" cy="32" r="19" /><circle cx="32" cy="32" r="4.5" fill="currentColor" />
    <path d="M25 14.3l5 11m16-5.5-10 7.7m14.9 8-12.7-.7m2.3 14.3-5.8-11.3m-16.4 6.7 9.7-8.5M13 28.8l12.7.5" />
  </svg>;
}

function Dock({ route, navigate }: { route: Route; navigate: (route: Route) => void }) {
  return <nav className="dock glass" aria-label="Main navigation">
    {destinations.map(({ id, title, icon: Icon }) => {
      const current = id === route.screen || (id === 'explore' && route.screen === 'vision');
      return <button type="button" key={title} aria-current={current ? 'page' : undefined}
        onClick={() => navigate({ screen: id })}>
        <Icon size={18} strokeWidth={1.55} aria-hidden="true" /><span>{title}</span>
      </button>;
    })}
  </nav>;
}

export function App() {
  const [route, setRoute] = useState(readRoute);
  const [entering, setEntering] = useState(false);
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState<'about' | 'science' | 'creator'>();
  const creatorCredit = useRef<HTMLButtonElement>(null);
  const [cameraPhoto, setCameraPhoto] = useState<Blob>();
  const [immersed, setImmersed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const focusTitle = useRef(false);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const immersiveRoot = useRef<HTMLDivElement>(null);
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const perspective = route.screen === 'vision' ? perspectives.find(item => item.id === route.id)! : undefined;
  const sceneCredit = perspective && Object.hasOwn(addedSceneCredits, perspective.scene)
    ? addedSceneCredits[perspective.scene as keyof typeof addedSceneCredits] : undefined;
  const portraitCredit = perspective ? portraitCredits[perspective.id] : undefined;

  function navigate(next: Route) {
    const hash = routeHash(next);
    if (window.location.hash === hash) return;
    if (route.screen !== next.screen || (immersed && next.screen !== 'vision')) focusTitle.current = true;
    window.history.pushState({}, '', hash || `${window.location.pathname}${window.location.search}`);
    setRoute(next);
    if (next.screen !== 'studio') setCameraPhoto(undefined);
    setModal(undefined);
    if (next.screen !== 'vision') setImmersed(false);
  }

  useEffect(() => {
    const routeChanged = () => {
      const next = readRoute();
      if (route.screen !== next.screen) focusTitle.current = true;
      setRoute(next);
      if (next.screen !== 'studio') setCameraPhoto(undefined);
      setModal(undefined);
      setImmersed(false);
      setEntering(false);
      window.clearTimeout(timer.current);
    };
    const fullscreenChanged = () => setFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener('popstate', routeChanged);
    window.addEventListener('hashchange', routeChanged);
    document.addEventListener('fullscreenchange', fullscreenChanged);
    return () => {
      window.removeEventListener('popstate', routeChanged);
      window.removeEventListener('hashchange', routeChanged);
      document.removeEventListener('fullscreenchange', fullscreenChanged);
    };
  }, [route.screen]);

  useEffect(() => {
    if (!focusTitle.current) return;
    const root = immersiveRoot.current;
    if (!root) return;
    const focus = () => {
      const heading = root.querySelector<HTMLElement>('main:not(.experience-loading) h1');
      if (!heading) return false;
      heading.focus({ preventScroll: true });
      focusTitle.current = false;
      return true;
    };
    if (focus()) return;
    const observer = new MutationObserver(() => { if (focus()) observer.disconnect(); });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [route.screen]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 4800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!immersed) return;
    restoreButton.current?.focus({ preventScroll: true });
    const restore = (event: KeyboardEvent) => { if (event.key === 'Escape') restoreControls(); };
    window.addEventListener('keydown', restore);
    return () => window.removeEventListener('keydown', restore);
  }, [immersed]);

  useEffect(() => {
    if (route.screen !== 'home') return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return;
    const preload = window.setTimeout(() => {
      categories.forEach(category => {
        const preview = new Image();
        preview.fetchPriority = 'low';
        preview.src = asset(`eye-${category.id}-640.webp`);
      });
    }, 850);
    return () => window.clearTimeout(preload);
  }, [route.screen]);

  async function toggleFullscreen(quiet = false) {
    try {
      if (document.fullscreenElement) {
        if (!quiet) await document.exitFullscreen();
      } else if (document.fullscreenEnabled && immersiveRoot.current?.requestFullscreen) {
        await immersiveRoot.current.requestFullscreen();
      } else if (!quiet) {
        setNotice('Browser fullscreen is unavailable. EYECON is using the full browser viewport.');
      }
    } catch {
      if (!quiet) setNotice('Browser fullscreen is unavailable. EYECON is using the full browser viewport.');
    }
  }

  function enter(skip: boolean) {
    if (!entering) void toggleFullscreen(true);
    if (skip || reducedMotion) {
      window.clearTimeout(timer.current);
      setEntering(false);
      navigate({ screen: 'explore' });
      return;
    }
    if (entering) return;
    setEntering(true);
    timer.current = window.setTimeout(() => {
      setEntering(false);
      navigate({ screen: 'explore' });
    }, 1140);
  }

  function restoreControls() {
    setImmersed(false);
    requestAnimationFrame(() => immersiveRoot.current?.querySelector<HTMLButtonElement>('[aria-label="Hide controls"]')?.focus({ preventScroll: true }));
  }

  const header = <header className="topbar">
    <div className="header-start">
      <div className="brand-lockup"><Brand onClick={() => navigate({ screen: 'home' })} />
        {route.screen === 'home' && <button ref={creatorCredit} className="creator-credit" type="button" onClick={() => setModal('creator')}>
          by SATYEAH
        </button>}
      </div>
      {route.screen === 'vision' && <button className="header-location" type="button" onClick={() => navigate({ screen: 'explore' })}>Explore</button>}
      {(route.screen === 'studio' || route.screen === 'live' || route.screen === 'beyond-sight') && <span className="header-location">
        {route.screen === 'studio' ? 'Studio' : route.screen === 'live' ? 'Live Vision' : 'Beyond Sight'}
      </span>}
    </div>
    <div className="header-end">
      {perspective && <IconButton label="Hide controls" onClick={() => setImmersed(true)}><Focus /></IconButton>}
      <IconButton label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={() => void toggleFullscreen()}>
        {fullscreen ? <Minimize /> : <Maximize />}
      </IconButton>
      {perspective && <IconButton label="Perspective information" onClick={() => setModal('science')}><BookOpen /></IconButton>}
      <IconButton label="About EYECON" onClick={() => setModal('about')}><Info /></IconButton>
    </div>
  </header>;

  return <div className={`app app--${route.screen}`} ref={immersiveRoot}>
    {!immersed && <a className="skip-link" href="#main-content" onClick={event => {
      event.preventDefault();
      immersiveRoot.current?.querySelector<HTMLElement>('#main-content h1')?.focus();
    }}>Skip to content</a>}
    {!immersed && header}
    {route.screen === 'home' && <Home entering={entering} enter={enter} motion={!reducedMotion} />}
    {route.screen === 'explore' && <main className="gallery" id="main-content">
      <div className="gallery-heading">
        <h1 tabIndex={-1}>Explore</h1>
      </div>
      <div className="gallery-grid">
        {categories.map(category => <button key={category.id} className={`category-card category-card--${category.id}`} type="button"
          onClick={() => navigate({ screen: 'vision', id: category.initial })}>
          <img src={asset(`eye-${category.id}-640.webp`)} srcSet={srcSet(`eye-${category.id}`, [640, 1280])}
            alt="" sizes="(max-width: 760px) 50vw, 28vw" style={{ objectPosition: category.focalPoint }} />
          <span className="category-index"><span>{category.number}</span><span className="category-rule" /></span>
          <span className="category-name">{category.name}</span>
          <span className="category-caption">{category.description}</span>
          <span className="category-icon" aria-hidden="true"><ScanEye size={19} strokeWidth={1.4} /></span>
        </button>)}
      </div>
    </main>}
    <ExperienceBoundary key={route.screen}>
      <Suspense fallback={<main className="experience-loading" id="main-content"><p role="status">Opening experience…</p></main>}>
        {perspective && <Simulator perspective={perspective} immersed={immersed} onSelect={id => navigate({ screen: 'vision', id })} />}
        {route.screen === 'live' && <LiveVision onExit={() => navigate({ screen: 'explore' })} onCapture={image => {
          setCameraPhoto(image); navigate({ screen: 'studio' });
        }} />}
        {route.screen === 'studio' && <Studio cameraPhoto={cameraPhoto} />}
        {route.screen === 'beyond-sight' && <BeyondSight environment={route.environment}
          onEnvironment={environment => navigate({ screen: 'beyond-sight', environment })} onExit={() => navigate({ screen: 'explore' })} />}
      </Suspense>
    </ExperienceBoundary>
    {immersed && <button ref={restoreButton} className="restore-ui glass" type="button" onClick={restoreControls}><Focus size={18} /> Show controls</button>}
    {route.screen !== 'home' && !immersed && <Dock route={route} navigate={navigate} />}
    {notice && <p className="notice glass" role="status">{notice}</p>}
    {modal === 'about' && <Modal title="About EYECON." onClose={() => setModal(undefined)}>
      <p>EYECON is an interactive museum of vision. Each demonstration isolates one visual characteristic and pairs it with a photographic reference.</p>
      <h3>Method and controls</h3>
      <p>Use the perspective notes to see the research, implementation and limitations. Explore supports keyboard controls, reduced motion, viewport fullscreen and a comparison of the same photograph.</p>
      <h3>Privacy</h3>
      <p>Live Vision requests camera permission when you start it. Studio processes photos on your device. EYECON uses no accounts, analytics or photo uploads.</p>
      <h3>Offline media</h3>
      <p>On supported browsers, the site can keep recently visited public photographs and recordings for offline use. Studio files and camera frames stay outside that cache.</p>
      {'caches' in window && <button type="button" className="primary-button modal-action" onClick={async () => {
        try { await clearVisitedMedia(); setNotice('Cached photographs and recordings cleared.'); setModal(undefined); }
        catch { setNotice('This browser could not clear cached media.'); setModal(undefined); }
      }}>Clear offline media</button>}
      <h3>Photographic credits</h3>
      <p>Photographs were prepared with resizing, cropping and grading as appropriate. ShareAlike derivatives retain their source licenses.</p>
      <ul className="credit-list">{photoCredits.map(([label, author, source, license, link]) => <li key={label}>
        {label} · <a href={source} target="_blank" rel="noreferrer">{author}</a> · <a href={link} target="_blank" rel="noreferrer">{license}</a>
      </li>)}</ul>
      <h3>Interface assets</h3>
      <p><a href={`${import.meta.env.BASE_URL}licenses/manrope.txt`}>Manrope</a>, <a href={`${import.meta.env.BASE_URL}licenses/instrument-serif.txt`}>Instrument Serif</a> and <a href={`${import.meta.env.BASE_URL}licenses/space-mono.txt`}>Space Mono</a> use the SIL Open Font License. The interface uses <a href={`${import.meta.env.BASE_URL}licenses/lucide.txt`}>Lucide icons</a> under the ISC license.</p>
      <p>The mobile link uses Kazuhiko Arase’s <a href={`${import.meta.env.BASE_URL}licenses/qrcode-generator.txt`}>QR Code Generator</a> under the MIT license.</p>
      <p><a href={`${import.meta.env.BASE_URL}licenses/react.txt`}>React, React DOM and Scheduler</a> and the <a href={`${import.meta.env.BASE_URL}licenses/eyecon.txt`}>EYECON code</a> use the MIT license.</p>
      <p>Studio uses <a href={`${import.meta.env.BASE_URL}licenses/studio-codecs.txt`}>libheif and TIFF decoder notices</a> for local format fallbacks.</p>
    </Modal>}
    {modal === 'creator' && <Modal title="SATYEAH." onClose={() => {
      setModal(undefined);
      requestAnimationFrame(() => creatorCredit.current?.focus({ preventScroll: true }));
    }}>
      <p className="creator-role">Creator of EYECON</p>
      <img className="creator-portrait" src={asset('creator-full.webp')} width="600" height="800" alt="Portrait of SATYEAH" />
      <ul className="creator-links" aria-label="Creator profiles">
        <li><a aria-label="LinkedIn" href="https://www.linkedin.com/in/daddysatyeah" target="_blank" rel="noreferrer"><Linkedin size={19} aria-hidden="true" /></a></li>
        <li><a aria-label="GitHub" href="https://github.com/daddysatyeah" target="_blank" rel="noreferrer"><Github size={19} aria-hidden="true" /></a></li>
        <li><a aria-label="Credly" href="https://www.credly.com/users/daddysatyeah" target="_blank" rel="noreferrer"><Award size={19} aria-hidden="true" /></a></li>
      </ul>
    </Modal>}
    {modal === 'science' && perspective && <Modal eyebrow={perspective.illustration === 'bee' ? 'Paired photographic evidence' : perspective.illustration || perspective.otherwiseIllustrative ? 'Educational illustration' : perspective.effect === 'reference' ? 'Photographic reference' : 'Visual model'} title={perspective.name} onClose={() => setModal(undefined)}>
      {perspective.taxon && <p className="science-taxon"><i>{perspective.taxon}</i></p>}
      <p>{perspective.description}</p>
      <h3>What to notice</h3><p>{perspective.observation}</p>
      <h3>How the demonstration works</h3><p>{perspective.method}</p>
      <h3>Limitations</h3><p>{perspective.limitation}</p>
      {perspective.illustration && perspective.adjustment && <PreparedIllustration key={perspective.id} kind={perspective.illustration} adjustment={perspective.studyAdjustment ?? perspective.adjustment} />}
      <h3>Sources</h3><ul className="source-list">{perspective.sources.map(source => <li key={source.url}>
        <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
      </li>)}</ul>
      {sceneCredit && <><h3>Photographic source</h3><p><a href={sceneCredit[2]} target="_blank" rel="noreferrer">{sceneCredit[0]} · {sceneCredit[1]}</a> · <a href={sceneCredit[4]} target="_blank" rel="noreferrer">{sceneCredit[3]}</a></p></>}
      {portraitCredit && <><h3>Selector photograph</h3><p><a href={portraitCredit[2]} target="_blank" rel="noreferrer">{portraitCredit[0]} · {portraitCredit[1]}</a> · <a href={portraitCredit[4]} target="_blank" rel="noreferrer">{portraitCredit[3]}</a>. Cropped and resized for the selector.</p></>}
    </Modal>}
  </div>;
}

function Home({ entering, enter, motion }: { entering: boolean; enter: (skip: boolean) => void; motion: boolean }) {
  const shot = useRef<HTMLElement>(null);
  const mobile = useMedia('(max-aspect-ratio: 4/5)');

  return <main ref={shot} id="main-content" className={`opening${entering ? ' opening--entering' : ''}`}
    onPointerMove={event => {
      if (!motion || entering || mobile || event.pointerType !== 'mouse') return;
      const element = shot.current!;
      element.style.setProperty('--mx', `${(event.clientX / element.clientWidth - .5) * -19}px`);
      element.style.setProperty('--my', `${(event.clientY / element.clientHeight - .5) * -15}px`);
    }} onPointerLeave={() => {
      shot.current?.style.setProperty('--mx', '0px');
      shot.current?.style.setProperty('--my', '0px');
    }}>
    <div className="opening-media">
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet={asset('hero-eye-mobile-900.webp')} />
        <img src={asset('hero-eye-1280.webp')} srcSet={srcSet('hero-eye', [1280, 2400, 3840])} sizes="100vw"
          alt="Black-and-white macro photograph of a human eye, with sharply detailed iris and eyelashes" fetchPriority="high" />
      </picture>
    </div>
    <div className="opening-scrim" />
    <div className="opening-content">
      <div className="opening-kicker eyebrow"><span /> An interactive museum of vision</div>
      <h1 tabIndex={-1}>Not everyone sees<br /><em>what you see.</em></h1>
      <p>One world. Infinite perspectives.</p>
      <div className="opening-actions">
        <button className="primary-button" type="button" disabled={entering} onClick={() => enter(false)}><Iris size={17} /> Enter experience</button>
      </div>
    </div>
    <div className="opening-footer"><span className="opening-credit eyebrow">Human iris <i /> Macro photograph</span>
      <button className="text-button" type="button" onClick={() => enter(true)}>Skip transition</button>
    </div>
  </main>;
}
