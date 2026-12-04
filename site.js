// Grab & Drag showcase.
// Fill these in at release. An empty fabUrl shows a disabled "Coming to Fab" button in the hero and hides
// the other Fab links; an empty demoUrl hides demo links.
const CONFIG = {
  fabUrl: '',            // Fab listing URL (fill in once published)
  demoUrl: 'https://github.com/davidlespada/grab-and-drag/releases/latest',
  supportEmail: 'davidlespada@gmail.com',
  engines: 'UE 5.6–5.9', // keep in sync with the versions actually uploaded to Fab
  enginesLong: 'Unreal Engine 5.6, 5.7, 5.8 and 5.9',
  showRecordingNotes: false, // flip to true locally while recording clips; keep false in production
};

// Clips: drop media/<name>.mp4 next to this page (see the recording sheet).
// Until a file exists, its slot shows the filename and the shot note.
const CLIP_DIR = 'media/';

/* ---------- links ---------- */
for (const a of document.querySelectorAll('[data-link]')) {
  const kind = a.dataset.link;
  if (kind === 'mail') {
    a.href = `mailto:${CONFIG.supportEmail}`;
    if (a.hasAttribute('data-show-address')) a.textContent = CONFIG.supportEmail;
    continue;
  }
  const url = kind === 'fab' ? CONFIG.fabUrl : CONFIG.demoUrl;
  if (url) {
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
  } else if (kind === 'fab' && 'soon' in a.dataset) {
    // Main Fab button stays visible as a disabled state; secondary Fab links are hidden.
    a.textContent = a.dataset.soon;
    a.classList.add('is-soon');
    a.removeAttribute('href');
    a.setAttribute('aria-disabled', 'true');
  } else {
    a.hidden = true;
  }
}
// Without a demo, the Fab button is the main hero action.
if (!CONFIG.demoUrl) {
  const heroFab = document.querySelector('.hero [data-link="fab"]');
  heroFab?.classList.replace('btn-secondary', 'btn-primary');
}
for (const el of document.querySelectorAll('[data-engines]')) el.textContent = CONFIG.engines;
for (const el of document.querySelectorAll('[data-engines-long]')) el.textContent = CONFIG.enginesLong;

/* ---------- clips ---------- */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const watcher = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting && !reduceMotion && !v.dataset.userPaused) v.play().catch(() => {});
        else v.pause();
      }
    }, { threshold: 0.25 })
  : null;

for (const box of document.querySelectorAll('[data-clip]')) {
  const name = box.dataset.clip;

  // Placeholder for slots without a still image.
  if (!box.querySelector('.still')) {
    box.classList.add('is-slot');
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (CONFIG.showRecordingNotes) {
      const file = document.createElement('span');
      file.className = 'slot-file';
      file.textContent = `${CLIP_DIR}${name}.mp4`;
      slot.append(file);
      if (box.dataset.note) {
        const note = document.createElement('span');
        note.className = 'slot-note';
        note.textContent = box.dataset.note;
        slot.append(note);
      }
    } else {
      const note = document.createElement('span');
      note.className = 'slot-note';
      note.textContent = 'Preview clip coming soon';
      slot.append(note);
    }
    box.append(slot);
  }

  const v = document.createElement('video');
  v.muted = true;
  v.loop = true;
  v.playsInline = true;
  v.preload = name === 'hero' ? 'auto' : 'metadata';
  v.setAttribute('aria-hidden', 'true');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'play';
  toggle.textContent = 'Pause';
  toggle.setAttribute('aria-label', `Pause ${name} clip`);
  toggle.addEventListener('click', () => {
    if (v.paused) { delete v.dataset.userPaused; v.play().catch(() => {}); }
    else { v.dataset.userPaused = '1'; v.pause(); }
  });
  const sync = () => {
    toggle.textContent = v.paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', `${v.paused ? 'Play' : 'Pause'} ${name} clip`);
  };
  v.addEventListener('play', sync);
  v.addEventListener('pause', sync);

  v.addEventListener('loadeddata', () => {
    box.classList.remove('is-slot');
    box.classList.add('has-video');
    box.append(toggle);
    sync();
    if (watcher) watcher.observe(v);
    else if (!reduceMotion) v.play().catch(() => {});
  }, { once: true });
  v.addEventListener('error', () => v.remove(), { once: true });
  v.src = `${CLIP_DIR}${name}.mp4`;
  box.prepend(v);
}

/* ---------- setup tabs ---------- */
const tabs = [...document.querySelectorAll('[role="tab"]')];
const selectTab = tab => {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }
};
for (const t of tabs) {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
    const next = tabs[(i + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
}
