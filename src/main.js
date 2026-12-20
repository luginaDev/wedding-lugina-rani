import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { config } from './config.js';
import { photo } from './photos.js';
import { initGallery } from './gallery.js';
import { initRsvp } from './rsvp.js';
import { initAutoplay } from './autoplay.js';
import { initMenu } from './menu.js';
import { skyChart } from './sky.js';
import { $, $$, esc, clamp, copyText, toast } from './utils.js';
import { ui, tr, currentLang, onLanguage, formatDate, formatTime } from './i18n.js';

gsap.registerPlugin(ScrollTrigger);

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const guestName = (params.get('to') || '').trim().slice(0, 60);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode = pick3DMode();

root.classList.add(mode === 'off' ? 'no3d' : 'has3d');
if (!reducedMotion) root.classList.add('motion');

const scroll = { hero: 0, pre: 0, story: 0, outro: 0 };
let scene = null;

// ===================================================================
//  Content
// ===================================================================
const { groom, bride, venue, timezone: tz } = config;
const firstEvent = config.events[0];

const binds = () => ({
  'groom-nick': groom.nickname,
  'bride-nick': bride.nickname,
  'groom-full': groom.fullName,
  'bride-full': bride.fullName,
  'groom-parents': tr(groom.parents),
  'bride-parents': tr(bride.parents),
  'groom-initial': groom.nickname[0],
  'bride-initial': bride.nickname[0],
  monogram: config.monogram.join(' '),
  'date-dots': formatDate(firstEvent.start, tz, { day: '2-digit', month: '2-digit', year: 'numeric' }).replaceAll('/', ' · '),
  'date-long': formatDate(firstEvent.start, tz, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  'date-medium': formatDate(firstEvent.start, tz, { day: 'numeric', month: 'long', year: 'numeric' }),
  'salam-open': config.opening.salam,
  'opening-text': tr(config.opening.text),
  'verse-text': tr(config.verse.text),
  'verse-source': config.verse.source,
  'closing-text': tr(config.closing.text),
  'salam-close': config.closing.salam,
  'venue-name': tr(venue.name),
  'venue-address': tr(venue.address),
});
onLanguage(() => {
  for (const [key, value] of Object.entries(binds())) {
    $$(`[data-bind="${key}"]`).forEach((el) => (el.textContent = value));
  }
  const guest = $('#guest-name'); // gone once the cover is opened
  if (guest) guest.textContent = guestName || ui('guest');
});

for (const who of ['groom', 'bride']) {
  if (config[who].photo) {
    const portrait = $(`[data-portrait="${who}"]`);
    const img = document.createElement('img');
    img.loading = 'lazy'; // before src, or the photo is fetched right away
    img.decoding = 'async';
    img.alt = config[who].fullName;
    img.src = photo(config[who].photo).full; // shown enlarged, so it needs the large file
    portrait.replaceChildren(img);
  }

  const ig = config[who].instagram;
  const a = $(`[data-ig="${who}"]`);
  if (ig) {
    a.href = `https://instagram.com/${encodeURIComponent(ig)}`;
    a.textContent = `@${ig}`;
    a.hidden = false;
  }
}

$('#closing-photo').src = photo(config.closing.photo).full;

// Location page: the map is a preview; tapping it opens Google Maps
$$('[data-maps-link]').forEach((a) => (a.href = venue.mapsUrl));
$('#venue-map').src = `https://maps.google.com/maps?q=${venue.lat},${venue.lon}&z=16&hl=${currentLang()}&output=embed`;

const timeFmt = (iso) => formatTime(iso, tz);

function calendarLink(ev) {
  const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${tr(ev.title)} ${groom.nickname} & ${bride.nickname}`,
    dates: `${stamp(ev.start)}/${stamp(ev.end)}`,
    details: `${tr(ev.title)} ${groom.fullName} & ${bride.fullName}\n${venue.mapsUrl}`,
    location: `${tr(venue.name)}, ${tr(venue.address)}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function eventUntil(ev) {
  const zone = config.timezoneLabel;
  return ev.openEnd ? ui('untilDone', { zone }) : ui('until', { time: `${timeFmt(ev.end)} ${zone}` });
}

function renderEvents() {
  $('#save-date').href = calendarLink(firstEvent);
  $('#events-grid').innerHTML = config.events
    .map(
      (ev) => `
      <li class="event reveal">
        <p class="event__time"><span>${esc(timeFmt(ev.start))}</span><span class="event__until">${esc(eventUntil(ev))}</span></p>
        <div class="event__body">
          <h3 class="event__title">${esc(tr(ev.title))}</h3>
          <p class="event__subtitle">${esc(tr(ev.subtitle))}</p>
          <p class="event__actions">
            <a class="link" href="${esc(calendarLink(ev))}" target="_blank" rel="noopener">${esc(ui('addCalendar'))}</a>
          </p>
        </div>
      </li>`,
    )
    .join('');
}
onLanguage(renderEvents);

$('#gift-grid').innerHTML = config.gifts
  .map(
    (g, i) => `
    <article class="gift reveal" data-bank="${esc(g.provider.toLowerCase())}">
      <div class="gift__top">
        <p class="gift__bank">${esc(g.provider)}</p>
        <p class="gift__label">${esc(g.label)}</p>
      </div>
      <span class="gift__chip" aria-hidden="true"></span>
      <p class="gift__number">${esc(g.number.replace(/(\d{4})(?=\d)/g, '$1 '))}</p>
      <div class="gift__bottom">
        <p class="gift__holder"><span data-i18n="holder">${esc(ui('holder'))}</span>${esc(g.holder)}</p>
        <button class="gift__copy" type="button" data-copy="${i}" data-i18n="copyNumber">${esc(ui('copyNumber'))}</button>
      </div>
    </article>`,
  )
  .join('');

$('#gift-grid').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  const g = config.gifts[Number(btn.dataset.copy)];
  const ok = await copyText(g.number);
  toast(ok ? ui('copied', { bank: g.provider }) : ui('copyFailed'));
});

// ---------------- Story ----------------
let chapterEls = [];

function renderStory() {
  const chapters = config.story;
  const is3d = mode !== 'off';
  $('#story-track').style.setProperty('--chapters', chapters.length);
  $('#story-chapters').innerHTML = chapters
    .map((c, i) => {
      const p = photo(c.photo);
      const img = is3d
        ? ''
        : `<img class="chapter__photo" src="${p.full}" width="${p.width}" height="${p.height}" alt="" loading="lazy" decoding="async" />`;
      return `
      <article class="chapter ${is3d ? '' : 'reveal'}" data-side="${i % 2 === 0 ? 'left' : 'right'}">
        ${img}
        <div class="chapter__body">
          <p class="chapter__year">${esc(c.year)}</p>
          <h3 class="chapter__title">${esc(tr(c.title))}</h3>
          <p class="chapter__text">${esc(tr(c.text))}</p>
        </div>
      </article>`;
    })
    .join('');
  // One snap point per chapter, so each swipe lands on the next chapter
  $$('.story__snap', $('#story-track')).forEach((el) => el.remove());
  if (is3d) {
    $('#story-track').insertAdjacentHTML(
      'beforeend',
      chapters.map((_, i) => `<i class="story__snap" style="--n:${i + 1}" aria-hidden="true"></i>`).join('')
    );
  }
  chapterEls = $$('#story-chapters .chapter');
  if (is3d) updateChapters(scroll.story);
}
onLanguage(renderStory);

function updateChapters(p) {
  const n = config.story.length;
  const s = p * (n + 1);
  chapterEls.forEach((el, i) => {
    const d = s - (i + 1);
    const o = clamp((0.42 - Math.abs(d)) / 0.27, 0, 1);
    el.style.opacity = o;
    el.style.transform = `translate3d(0, ${(-d * 40).toFixed(1)}px, 0)`;
    el.style.visibility = o > 0 ? 'visible' : 'hidden';
  });
}

// ===================================================================
//  Star chart: the real sky above the venue on the wedding night
// ===================================================================
(function starChart() {
  const { sky } = config;
  if (!sky) return;
  const when = new Date(sky.time);
  $('#sky-chart').innerHTML = skyChart({ date: when, lat: sky.lat, lon: sky.lon, compass: ui('compass').split(' '), label: ui('skyLabel') });
  onLanguage(() => {
    $('#sky-caption').textContent = ui('skyCaption', {
      place: sky.place,
      date: formatDate(sky.time, tz, { day: 'numeric', month: 'long', year: 'numeric' }),
      time: `${timeFmt(sky.time)} ${config.timezoneLabel}`,
    });
    const letters = ui('compass').split(' ');
    $$('.sky__compass').forEach((el, i) => (el.textContent = letters[i]));
    $('#sky-chart svg').setAttribute('aria-label', ui('skyLabel'));
  });
  if (reducedMotion) return;

  // The constellations draw themselves the first time the chart comes into view
  const svg = $('#sky-chart svg');
  const stars = $$('.sky__star', svg);
  const lines = $$('.sky__line', svg);
  const labels = $$('.sky__labels text, .sky__compass, .sky__grid', svg);
  gsap.set(stars, { autoAlpha: 0, scale: 0.2, transformOrigin: 'center', transformBox: 'fill-box' });
  gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(labels, { autoAlpha: 0 });
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      gsap
        .timeline()
        .to(stars, { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'power2.out', stagger: { each: 0.025, from: 'random' } })
        .to(lines, { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut', stagger: 0.03 }, 0.8)
        .to(labels, { autoAlpha: 1, duration: 1.2, stagger: 0.04 }, 1.6);
    },
    { threshold: 0.25 },
  );
  io.observe(svg);
})();

// ===================================================================
//  Countdown
// ===================================================================
(function countdown() {
  const target = new Date(firstEvent.start).getTime();
  const units = {
    days: $('[data-unit="days"]'),
    hours: $('[data-unit="hours"]'),
    minutes: $('[data-unit="minutes"]'),
    seconds: $('[data-unit="seconds"]'),
  };
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      clearInterval(timer);
      $('#countdown-grid').hidden = true;
      const done = $('#countdown-done');
      done.hidden = false;
      done.dataset.i18n = diff > -864e5 ? 'today' : 'married';
      done.textContent = ui(done.dataset.i18n);
      return;
    }
    const v = {
      days: Math.floor(diff / 864e5),
      hours: Math.floor(diff / 36e5) % 24,
      minutes: Math.floor(diff / 6e4) % 60,
      seconds: Math.floor(diff / 1e3) % 60,
    };
    for (const k in v) {
      const text = pad(v[k]);
      if (units[k].textContent !== text) units[k].textContent = text;
    }
  }
  const timer = setInterval(tick, 1000);
  tick();
})();

// ===================================================================
//  Gallery, RSVP
// ===================================================================
let refreshQueued = 0;
const queueRefresh = () => {
  clearTimeout(refreshQueued);
  refreshQueued = setTimeout(() => ScrollTrigger.refresh(), 250);
};
onLanguage(queueRefresh);

initGallery(config.gallery.map(photo), { onLayoutChange: queueRefresh });
initRsvp({ endpoint: config.rsvp.endpoint, guestName, maxGuests: config.rsvp.maxGuests, onLayoutChange: queueRefresh });

// ===================================================================
//  Music
// ===================================================================
const music = (() => {
  const player = $('#player');
  const tracks = config.music.tracks.map((t) => ({
    title: t.title,
    artist: t.artist || '',
    src: t.src,
    opening: Boolean(t.opening),
    broken: false,
  }));
  if (!tracks.length) return { play() {} };

  const audio = new Audio();
  audio.preload = 'none';
  const panel = $('#player-panel');
  const openBtn = $('#player-open');
  const list = $('#player-list');
  const fill = $('#player-progress-fill');
  const bar = $('#player-progress');
  const playBtns = [$('#music-toggle'), $('#player-toggle')];
  let current = -1;
  let wanted = false;

  const fmt = (s) => (Number.isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00');

  list.innerHTML = tracks
    .map(
      (t, i) =>
        '<li><button type="button" data-track="' + i + '">' +
        '<span class="player__num">' + (i + 1) + '</span>' +
        '<span class="player__name">' + esc(t.title) + (t.artist ? '<small>' + esc(t.artist) + '</small>' : '') + '</span>' +
        '</button></li>',
    )
    .join('');
  // A single song needs no skip buttons or list
  if (tracks.length < 2) player.classList.add('is-single');

  function load(i) {
    current = (i + tracks.length) % tracks.length;
    const t = tracks[current];
    audio.src = t.src;
    $('#player-now').textContent = t.title;
    $('#player-title').textContent = t.title;
    $('#player-artist').textContent = t.artist;
    $$('[data-track]', list).forEach((btn, k) => {
      btn.classList.toggle('is-current', k === current);
      btn.toggleAttribute('aria-current', k === current);
    });
    fill.style.scale = '0 1';
    $('#player-time').textContent = '0:00';
    $('#player-duration').textContent = '0:00';
  }

  function start(i) {
    if (i !== undefined && i !== current) load(i);
    wanted = true;
    audio.play().catch(() => {});
  }

  function step(dir) {
    // skip songs that failed to load
    for (let n = 1; n <= tracks.length; n++) {
      const i = (current + dir * n + tracks.length * n) % tracks.length;
      if (!tracks[i].broken) return start(i);
    }
  }

  audio.addEventListener('error', () => {
    if (current < 0) return;
    tracks[current].broken = true;
    list.querySelector('[data-track="' + current + '"]')?.setAttribute('disabled', '');
    if (tracks.every((t) => t.broken)) {
      player.hidden = true;
      return;
    }
    if (wanted) step(1);
  });
  function showState() {
    player.classList.toggle('is-playing', !audio.paused);
    playBtns.forEach((btn) => btn.setAttribute('aria-label', ui(audio.paused ? 'play' : 'pause')));
  }
  audio.addEventListener('play', showState);
  audio.addEventListener('pause', showState);
  onLanguage(showState);
  audio.addEventListener('ended', () => (tracks.length > 1 ? step(1) : start()));
  audio.addEventListener('loadedmetadata', () => ($('#player-duration').textContent = fmt(audio.duration)));
  audio.addEventListener('timeupdate', () => {
    const p = audio.duration ? audio.currentTime / audio.duration : 0;
    fill.style.scale = p + ' 1';
    bar.setAttribute('aria-valuenow', Math.round(p * 100));
    $('#player-time').textContent = fmt(audio.currentTime);
  });

  playBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (audio.paused) start();
      else {
        wanted = false;
        audio.pause();
      }
    }),
  );
  $('#player-prev').addEventListener('click', () => (audio.currentTime > 4 ? (audio.currentTime = 0) : step(-1)));
  $('#player-next').addEventListener('click', () => step(1));
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-track]');
    if (btn) start(Number(btn.dataset.track));
  });

  // Seek by tapping or dragging the progress line
  const seek = (e) => {
    if (!audio.duration) return;
    const r = bar.getBoundingClientRect();
    audio.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * audio.duration;
  };
  bar.addEventListener('pointerdown', (e) => {
    seek(e);
    bar.setPointerCapture(e.pointerId);
    bar.addEventListener('pointermove', seek);
    bar.addEventListener('pointerup', () => bar.removeEventListener('pointermove', seek), { once: true });
  });
  bar.addEventListener('keydown', (e) => {
    if (!audio.duration) return;
    if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
    if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
  });

  // The panel with the song list
  function setOpen(open) {
    panel.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    player.classList.toggle('is-expanded', open);
  }
  openBtn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !player.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      openBtn.focus();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
    else if (wanted) audio.play().catch(() => {});
  });

  load(Math.max(0, tracks.findIndex((t) => t.opening)));
  return {
    play() {
      player.hidden = false;
      start();
    },
  };
})();

// ===================================================================
//  3D scene (loaded in the background while the envelope is shown)
// ===================================================================
if (mode !== 'off') {
  import('./scene.js')
    .then(({ createScene }) => {
      const framePhotos = config.story.map((c) => {
        const p = photo(c.photo);
        return { src: p.full, crop: c.crop };
      });
      scene = createScene($('#scene'), { framePhotos, quality: mode, scroll, comets: !reducedMotion });
      if (!root.classList.contains('is-locked-cover')) scene.intro();
    })
    .catch((err) => {
      console.warn('3D disabled:', err);
      fallbackTo2D();
    });
}

function fallbackTo2D() {
  mode = 'off';
  root.classList.replace('has3d', 'no3d');
  renderStory();
  setupRevealFor('#story-chapters .reveal');
  queueRefresh();
}

// ===================================================================
//  Scroll animations
// ===================================================================
ScrollTrigger.create({
  trigger: '#home',
  start: 'top top',
  end: 'bottom top',
  onUpdate: (self) => (scroll.hero = self.progress),
});

// Countdown + couple: the camera glances at the golden planet
ScrollTrigger.create({
  trigger: '#countdown',
  start: 'top bottom',
  endTrigger: '#story-track',
  end: 'top top',
  onUpdate: (self) => (scroll.pre = self.progress),
});

// Everything after the story: fly towards the galaxy
ScrollTrigger.create({
  trigger: '#events',
  start: 'top bottom',
  endTrigger: 'body',
  end: 'bottom bottom',
  onUpdate: (self) => (scroll.outro = self.progress),
});

ScrollTrigger.create({
  trigger: '#story-track',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (self) => {
    scroll.story = self.progress;
    if (mode !== 'off') updateChapters(self.progress);
  },
  onRefresh: (self) => mode !== 'off' && updateChapters(self.progress),
});

function setupRevealFor(selector) {
  if (reducedMotion) return;
  const els = $$(selector);
  if (!els.length) return;
  // A quiet fade: content surfaces from the dark like stars at dusk.
  // The browser reports when each element is really on screen, so a reveal can't
  // be missed when the layout shifts (fonts, photos, the map loading late).
  gsap.set(els, { autoAlpha: 0 });
  const io = new IntersectionObserver(
    (entries) => {
      const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!batch.length) return;
      batch.forEach((el) => io.unobserve(el));
      gsap.to(batch, { autoAlpha: 1, duration: 1.4, ease: 'power2.out', stagger: 0.15, overwrite: true });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  els.forEach((el) => io.observe(el));
}
setupRevealFor('.reveal');

document.fonts?.ready.then(queueRefresh);
window.addEventListener('load', queueRefresh);

// ===================================================================
//  Envelope / cover
// ===================================================================
root.classList.add('is-locked-cover');
const envelope = $('#envelope');
const heroContent = $$('.hero__names > *, .hero__date, .scroll-hint, .hero__rings-fallback');
if (!reducedMotion) gsap.set(heroContent, { autoAlpha: 0, y: 30 });

if (!reducedMotion && !matchMedia('(pointer: coarse)').matches) {
  const rx = gsap.quickTo(envelope, 'rotationX', { duration: 0.8, ease: 'power3' });
  const ry = gsap.quickTo(envelope, 'rotationY', { duration: 0.8, ease: 'power3' });
  gsap.set(envelope, { transformPerspective: 900 });
  $('#cover').addEventListener('pointermove', (e) => {
    rx(((e.clientY / innerHeight) * 2 - 1) * -9);
    ry(((e.clientX / innerWidth) * 2 - 1) * 12);
  });
}

const autoplay = initAutoplay({ reducedMotion });
initMenu({ reducedMotion });
let opened = false;
function openInvitation() {
  if (opened) return;
  opened = true;
  music.play();

  const finish = () => {
    $('#cover').remove();
    document.body.classList.remove('is-locked');
    root.classList.remove('is-locked-cover');
    root.classList.add('is-open');
    scene?.intro();
    ScrollTrigger.refresh();
    if (config.autoplay) autoplay.start();
    if (!reducedMotion) {
      gsap.to(heroContent, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power3.out', stagger: 0.18, delay: 0.25 });
    }
  };

  if (reducedMotion) {
    gsap.to('#cover', { autoAlpha: 0, duration: 0.5, onComplete: finish });
    return;
  }

  gsap.set('.envelope__flap', { transformPerspective: 900, transformOrigin: '50% 0%' });
  gsap
    .timeline({ onComplete: finish })
    .to(envelope, { rotationX: 0, rotationY: 0, duration: 0.4, ease: 'power2.out' })
    .to('.cover__fade', { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.04 }, 0)
    .to('.envelope__seal', { scale: 1.18, duration: 0.18, ease: 'power1.out' }, 0.15)
    .to('.envelope__seal', { scale: 0, autoAlpha: 0, rotation: -30, duration: 0.4, ease: 'back.in(2)' })
    .to('.envelope__flap', { rotationX: 180, duration: 0.85, ease: 'power2.inOut' }, '-=0.1')
    .set('.envelope__flap', { zIndex: 2 }, '-=0.42')
    .to('.envelope__letter', { yPercent: -58, duration: 1.05, ease: 'power3.out' }, '-=0.1')
    .to('.envelope-wrap', { scale: 1.12, duration: 1.2, ease: 'power1.inOut' }, '<')
    .to('.envelope-wrap', { scale: 2.4, autoAlpha: 0, duration: 0.9, ease: 'power2.in' }, '+=0.35')
    .to('#cover', { autoAlpha: 0, duration: 0.7 }, '-=0.5');
}

$('#open-invitation').addEventListener('click', openInvitation);
envelope.addEventListener('click', openInvitation);

// ===================================================================
//  Helpers
// ===================================================================
function pick3DMode() {
  if (params.has('lite')) return 'off';
  const forced = params.has('3d');
  if (reducedMotion && !forced) return 'off';
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return 'off';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  if (!forced && (mem <= 2 || cores <= 2)) return 'off';
  const coarse = matchMedia('(pointer: coarse)').matches;
  return coarse || mem <= 4 ? 'medium' : 'high';
}
