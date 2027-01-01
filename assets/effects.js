/* Restores the motion from the original React build (repo commit 3cfbf7c).
   The components are the original code, vendored unchanged except for their exports. */
import { j as JSX, r as React, createRoot, Aurora, ProfileCard, Dock, e as WhatsAppIcon, f as GitHubIcon, g as InstagramIcon, h as FacebookIcon } from '../vendor/index-BwokqsxA.js';
const jsx = JSX.jsx;
import { BorderGlow } from '../vendor/Below-DDvndGVr.js';

const narrow = () => window.matchMedia('(max-width: 767px)').matches;
const lang = (document.documentElement.lang || 'ar').slice(0, 2);
const WA = (document.querySelector('.hero-actions .btn-solid') || {}).href ||
  'https://wa.me/201011762205';

const T = {
  ar: {
    name: 'عبد الله عادل',
    title: 'مبرمج واجهات ومونتير فيديو',
    status: 'متاح للشغل',
    contact: 'كلّمني',
    badge: 'بطاقة عبد الله عادل'
  },
  en: {
    name: 'Abdallah Adel',
    title: 'Front-end developer & video editor',
    status: 'Available',
    contact: 'Message me',
    badge: 'Abdallah Adel badge'
  }
}[lang === 'en' ? 'en' : 'ar'];

/* ---- hero: aurora waves (desktop only, as before) ---- */
const auroraMount = document.getElementById('aurora-mount');
if (auroraMount && !narrow()) {
  createRoot(auroraMount).render(jsx(Aurora, {
    colorStops: ['#214A67', '#84ADD3', '#01192D'],
    amplitude: 0.85, blend: 0.62, speed: 0.55, height: 0.6,
    glow: 0.7, brightness: 1.05, scale: 1.1, dpr: 2
  }));
}

/* ---- hero: the moving profile card ---- */
const cardMount = document.getElementById('hero-card-mount');
if (cardMount) {
  const n = narrow();
  createRoot(cardMount).render(jsx(ProfileCard, {
    avatarUrl: './assets/profile.jpg',
    name: T.name,
    title: T.title,
    handle: 'javo.prg',
    status: T.status,
    contactText: T.contact,
    onContactClick: () => window.open(WA, '_blank', 'noopener,noreferrer'),
    theme: 'dark',
    backdropColor: '#01192D',
    radius: 20,
    holo: 0.75,
    glare: 0.45,
    enableTilt: !n,
    enableMobileTilt: false,
    interactive: !n,
    tiltStrength: 10,
    parallax: 6
  }));
}

/* ---- about: the BorderGlow panel (the edge light that sweeps, then follows the cursor) ---- */
const panel = document.querySelector('.about-panel');
if (panel) {
  const inner = panel.innerHTML;
  const holder = document.createElement('div');
  holder.className = 'about-glow';
  panel.replaceWith(holder);
  createRoot(holder).render(jsx(BorderGlow, {
    className: 'about-glow-card',
    backgroundColor: '#01192D',
    borderRadius: 26,
    glowColor: '85 145 182',
    colors: ['#84add3', '#adcff0', '#5591b6'],
    glowRadius: 46,
    glowIntensity: 0.85,
    fillOpacity: 0.32,
    interactive: !narrow(),
    children: jsx('div', {
      className: 'about-inner',
      dangerouslySetInnerHTML: { __html: inner }
    })
  }));
}

/* ---- about: the 3D lanyard badge (desktop), static badge image on phones ---- */
function whenPresent(id, cb, tries) {
  const el = document.getElementById(id);
  if (el) return cb(el);
  if ((tries || 0) > 240) return;
  requestAnimationFrame(() => whenPresent(id, cb, (tries || 0) + 1));
}

whenPresent('lanyard-mount', (lanyardMount) => {
  // The 3D badge renders zoomed and clipped inside this static page's column; until its framing is
  // sorted the badge is the static image on every width, so nothing cropped ever ships.
  // The 3D path below is kept, unreached, for that pass.
  if (true) {
    lanyardMount.innerHTML =
      '<div class="badge-static"><img src="./assets/badge.png" alt="' + T.badge + '"></div>';
  } else {
    import('../vendor/Lanyard-CHA3R1Ci.js').then(({ default: Lanyard }) => {
      createRoot(lanyardMount).render(jsx(Lanyard, {
        frontImage: './assets/badge.png',
        backImage: './assets/badge.png',
        orientation: 'landscape',
        imageFit: 'cover',
        cardColor: '#01192D',
        finish: 'glossy',
        metal: 'silver',
        cornerRadius: 0.22,
        size: 0.6,
        strapColor: '#214A67',
        strapWidth: 0.7,
        gravity: 1,
        damping: 0.55,
        breeze: 0.25,
        dpr: 2,
        interactive: true
      }));
      // the scene frames itself before the wrap has its final width: re-frame once the width settles
      let lastW = -1;
      const settle = new ResizeObserver((entries) => {
        const w = Math.round(entries[0].contentRect.width);
        if (w > 0 && w === lastW) { window.dispatchEvent(new Event('resize')); settle.disconnect(); }
        lastW = w;
      });
      settle.observe(lanyardMount);
    }).catch((e) => console.error('lanyard failed', e));
  }
});


/* ---- floating social dock (desktop, as before) ---- */
const dockMount = document.getElementById('dock-mount');
if (dockMount && !narrow()) {
  const open = (u) => () => window.open(u, '_blank', 'noopener,noreferrer');
  const items = [
    { icon: jsx(WhatsAppIcon, {}), label: T.contact, onClick: open(WA) },
    { icon: jsx(GitHubIcon, {}), label: 'GitHub', onClick: open('https://github.com/boda57-hup') },
    { icon: jsx(InstagramIcon, {}), label: 'Instagram', onClick: open('https://instagram.com/javo.prg') },
    { icon: jsx(FacebookIcon, {}), label: 'Facebook', onClick: open('https://www.facebook.com/share/1Co6K7S14R/') }
  ];
  const sync = () => dockMount.classList.toggle('dock-wrap--tucked', window.scrollY < 140);
  window.addEventListener('scroll', sync, { passive: true });
  sync();
  createRoot(dockMount).render(jsx(Dock, {
    items, position: 'bottom', theme: 'dark', baseItemSize: 46, magnification: 64,
    distance: 170, panelHeight: 62, gap: 8, showLabels: true, showIndicators: false, bounce: true
  }));
}


/* ---- scroll reveal: sections fade up as they come into view ---- */
const revealTargets = Array.from(document.querySelectorAll('.sec > .wrap > *'))
  .filter((el) => !el.closest('#dock-mount'));
revealTargets.forEach((el) => el.classList.add('rv'));
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('rv-in'); io.unobserve(entry.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -20px 0px' });
  revealTargets.forEach((el) => io.observe(el));
  // safety: nothing stays hidden for long, even if the observer never fires
  setTimeout(() => revealTargets.forEach((el) => el.classList.add('rv-in')), 2500);
} else {
  revealTargets.forEach((el) => el.classList.add('rv-in'));
}
