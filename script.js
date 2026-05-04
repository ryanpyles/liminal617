/* ────────────────────────────────────────────────────────────────────────────
   Liminal 6:17 — Interactive Script
   ──────────────────────────────────────────────────────────────────────────── */

'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Reading Progress Bar ────────────────────────────────────────────────── */
const progressBar = document.getElementById('progressBar');

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;
}

/* ─── Nav Scroll State ────────────────────────────────────────────────────── */
const nav = document.getElementById('mainNav');

function updateNav() {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}

/* ─── Scroll Listener (debounced) ─────────────────────────────────────────── */
let scrollRaf;

window.addEventListener('scroll', () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    updateProgress();
    updateNav();
    scrollRaf = null;
  });
}, { passive: true });

/* ─── Timestamp Sequencer ─────────────────────────────────────────────────── */
const timestampEl = document.getElementById('timestamp');
const footerTimestampEl = document.getElementById('footerTimestamp');

const TIMESTAMPS = ['18:17:00', '06:17', '18:17:01'];
const DURATIONS  = [2800, 1200, 2800]; // ms each state

let tsIndex = 0;
let tsTimeout;

function advanceTimestamp() {
  tsIndex = (tsIndex + 1) % TIMESTAMPS.length;
  const value = TIMESTAMPS[tsIndex];

  if (timestampEl) {
    timestampEl.textContent = value;
    timestampEl.setAttribute('aria-label', `Timestamp: ${value}`);
  }
  if (footerTimestampEl) {
    footerTimestampEl.textContent = value;
  }

  tsTimeout = setTimeout(advanceTimestamp, DURATIONS[tsIndex]);
}

if (!prefersReducedMotion) {
  tsTimeout = setTimeout(advanceTimestamp, DURATIONS[0]);
} else if (timestampEl) {
  timestampEl.textContent = '18:17';
}

/* ─── Scroll Reveal (Intersection Observer) ───────────────────────────────── */
const revealEls = document.querySelectorAll('.reveal');

if (revealEls.length) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ─── Fragment Wall ───────────────────────────────────────────────────────── */
const fragments = document.querySelectorAll('.fragment');

fragments.forEach((fragment) => {
  fragment.addEventListener('click', () => {
    const isExpanded = fragment.getAttribute('aria-expanded') === 'true';

    if (!isExpanded) {
      // Collapse any currently open fragment
      fragments.forEach((f) => {
        if (f !== fragment && f.getAttribute('aria-expanded') === 'true') {
          collapseFragment(f);
        }
      });
      expandFragment(fragment);
    } else {
      collapseFragment(fragment);
    }
  });

  fragment.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') collapseFragment(fragment);
  });
});

function expandFragment(frag) {
  frag.setAttribute('aria-expanded', 'true');

  const expandText = frag.dataset.expandedText;
  if (!expandText) return;

  const detail = document.createElement('p');
  detail.className = 'fragment-detail';
  detail.textContent = expandText;
  frag.appendChild(detail);
}

function collapseFragment(frag) {
  frag.setAttribute('aria-expanded', 'false');
  const detail = frag.querySelector('.fragment-detail');
  if (detail) detail.remove();
}

/* ─── Mobile Nav Toggle ───────────────────────────────────────────────────── */
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when a nav link is clicked
  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) {
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ─── Easter Egg: type "0617" ─────────────────────────────────────────────── */
const easterEgg      = document.getElementById('easterEgg');
const easterEggClose = document.getElementById('easterEggClose');

let keyBuffer = '';
const TRIGGER = '0617';

document.addEventListener('keypress', (e) => {
  // Only accumulate printable characters, ignore when in inputs
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  keyBuffer += e.key;
  if (keyBuffer.length > TRIGGER.length) {
    keyBuffer = keyBuffer.slice(-TRIGGER.length);
  }

  if (keyBuffer === TRIGGER) {
    keyBuffer = '';
    showEasterEgg();
  }
});

function showEasterEgg() {
  if (!easterEgg) return;
  easterEgg.classList.add('visible');
  easterEgg.removeAttribute('aria-hidden');
  easterEggClose?.focus();
  document.body.style.overflow = 'hidden';
}

function hideEasterEgg() {
  if (!easterEgg) return;
  easterEgg.classList.remove('visible');
  easterEgg.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

easterEggClose?.addEventListener('click', hideEasterEgg);

easterEgg?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideEasterEgg();
});

// Clicking the backdrop (outside inner) closes it
easterEgg?.addEventListener('click', (e) => {
  if (e.target === easterEgg) hideEasterEgg();
});

/* ─── Smooth scroll for anchor links ─────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    const target = href === '#' ? document.body : document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    const navH = nav ? nav.getBoundingClientRect().height : 0;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH - 8;

    if (prefersReducedMotion) {
      window.scrollTo({ top });
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }

    // Update URL without adding history entry
    history.replaceState(null, '', href);
  });
});

/* ─── Stagger loop phase reveals ─────────────────────────────────────────── */
const loopPhases = document.querySelectorAll('.loop-phase');

if (loopPhases.length) {
  const phaseObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          phaseObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  loopPhases.forEach((phase, i) => {
    if (!prefersReducedMotion) {
      phase.style.opacity = '0';
      phase.style.transform = 'translateY(24px)';
      phase.style.transition = `opacity 0.7s ${i * 0.08}s ease, transform 0.7s ${i * 0.08}s ease`;
    }
    phaseObserver.observe(phase);
  });
}

/* ─── Signal card stagger ─────────────────────────────────────────────────── */
const signalCards = document.querySelectorAll('.signal-card');

if (signalCards.length) {
  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          cardObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  signalCards.forEach((card, i) => {
    if (!prefersReducedMotion) {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = `opacity 0.8s ${i * 0.15}s ease, transform 0.8s ${i * 0.15}s ease`;
    }
    cardObserver.observe(card);
  });
}

/* ─── Initial scroll state ─────────────────────────────────────────────────── */
updateProgress();
updateNav();
