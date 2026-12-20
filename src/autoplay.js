import { $, $$, clamp, toast } from './utils.js';
import { ui } from './i18n.js';

const IDLE = 220; // ms without scroll events before we call the page "at rest"
const AFTER_HOLD = 4000; // ms a page stays at least, once the guest lets go

/**
 * The invitation turns its own pages: each part stays long enough to be read,
 * then glides to the next one. Guests stay in charge:
 *  - holding the screen keeps the page where it is,
 *  - scrolling works as always, and the timer starts over on the new page,
 *  - it waits while a photo, the menu, the song list or a form field is in use,
 *  - the switch in the menu turns it off and on.
 */
export function initAutoplay({ reducedMotion }) {
  const page = document.documentElement;
  const button = $('#auto-toggle');
  const ring = $('.menu__ring');
  let on = false;
  let held = false;
  let timer = null; // the ring's own animation doubles as the reading timer
  let frame = 0; // running glide
  let goal = null; // where the running (or interrupted) glide is heading
  let stoppedAt = null; // set when the guest interrupts a glide
  let restY = 0;
  let idle = 0;
  let watch = 0; // checks what the guest is doing, only while switched on

  // ---------------- Pages ----------------
  function stops() {
    const max = page.scrollHeight - innerHeight;
    const list = [];
    $$('.hero, .section, .story__snap, .no3d .chapter').forEach((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top + scrollY;
      const centred = el.matches('.chapter');
      list.push({ el, y: centred ? top + (r.height - innerHeight) / 2 : top });
      // a part taller than the screen (a phone held sideways) is read in steps
      if (!centred) {
        const end = top + r.height - innerHeight;
        for (let y = top; end - y > 40; ) list.push({ el, y: (y = Math.min(end, y + innerHeight * 0.8)) });
      }
    });
    return list.map((s) => ({ ...s, y: clamp(Math.round(s.y), 0, max) })).sort((a, b) => a.y - b.y);
  }
  const nearest = (list) => list.reduce((a, b) => (Math.abs(b.y - scrollY) < Math.abs(a.y - scrollY) ? b : a));
  const nextStop = (list = stops()) => list.find((s) => s.y > scrollY + 8);

  function readingTime({ el }) {
    if (el.id === 'gallery') return 9000;
    const chapter = el.matches('.story__snap') && $$('#story-chapters .chapter')[$$('.story__snap').indexOf(el)];
    const count = (node) => node.textContent.split(/\s+/).filter(Boolean).length;
    // star names and form controls are not reading matter
    const extras = $$('svg, select, button', el).reduce((sum, n) => sum + count(n), 0);
    const words = chapter ? count(chapter) : count(el) - extras;
    return clamp(3500 + words * 270, 6000, 12000);
  }

  // ---------------- Waiting on a page ----------------
  function isBusy() {
    if (held || page.classList.contains('is-modal') || $('.is-expanded')) return true;
    const field = document.activeElement;
    if (!field?.matches('input, select, textarea')) return false;
    const r = field.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }

  function wait() {
    timer?.cancel();
    timer = null;
    restY = scrollY;
    if (!on) return;
    const list = stops();
    if (!nextStop(list)) return setOn(false); // the last page
    timer = ring.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: readingTime(nearest(list)),
      fill: 'both',
    });
    timer.onfinish = () => (isBusy() ? wait() : turn());
    hold();
  }

  // Pause or continue the timer to match what the guest is doing
  function hold() {
    if (!timer) return;
    if (isBusy()) timer.pause();
    else if (timer.playState === 'paused') {
      const { duration } = timer.effect.getTiming();
      timer.currentTime = Math.max(0, Math.min(timer.currentTime, duration - AFTER_HOLD));
      timer.play();
    }
  }

  // ---------------- Turning the page ----------------
  function turn() {
    const next = nextStop();
    if (next) glide(next.y);
  }

  function glide(y) {
    goal = y;
    stoppedAt = null;
    const from = scrollY;
    const time = reducedMotion ? 1 : clamp((Math.abs(y - from) / innerHeight) * 2400, 500, 2800);
    let t0;
    page.classList.add('is-gliding');
    const step = (now) => {
      t0 ??= now;
      const t = Math.min(1, (now - t0) / time);
      window.scrollTo({ top: from + (y - from) * (0.5 - Math.cos(Math.PI * t) / 2), behavior: 'instant' });
      if (t < 1) return (frame = requestAnimationFrame(step));
      frame = 0;
      goal = null;
      page.classList.remove('is-gliding');
      wait();
    };
    frame = requestAnimationFrame(step);
  }

  // The guest touches the page mid-glide: stop right there. Snapping stays off
  // until the page is settled, otherwise the browser would jump.
  function interrupt() {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    stoppedAt = scrollY;
    atRest();
  }

  function atRest() {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (frame) return;
      if (stoppedAt === null) return wait();
      if (held) return; // letting go calls us again
      const moved = scrollY - stoppedAt;
      const list = stops();
      let y = goal;
      if (moved > 10) y = list.find((s) => s.y >= scrollY - 2)?.y ?? list.at(-1).y;
      else if (moved < -10) y = list.findLast((s) => s.y <= scrollY + 2)?.y ?? 0;
      glide(y);
    }, IDLE);
  }

  // ---------------- What the guest does ----------------
  function press() {
    held = true;
    interrupt();
    hold();
  }
  function release() {
    if (!held) return;
    held = false;
    if (stoppedAt !== null) atRest();
    hold();
  }
  const passive = { passive: true };
  addEventListener('touchstart', press, passive);
  addEventListener('touchend', (e) => !e.touches.length && release(), passive);
  addEventListener('touchcancel', release, passive);
  addEventListener('pointerdown', (e) => {
    // not the scrollbar: browsers don't report when it is let go
    if (e.pointerType === 'mouse' && e.clientX < page.clientWidth) press();
  });
  addEventListener('pointerup', (e) => e.pointerType === 'mouse' && release());
  addEventListener('pointercancel', (e) => e.pointerType === 'mouse' && release());
  addEventListener('pointermove', (e) => e.pointerType === 'mouse' && !e.buttons && release(), passive);
  addEventListener('wheel', interrupt, passive);
  addEventListener('keydown', interrupt);
  // Holding the screen to read should not open the text menu (photos keep theirs)
  addEventListener('contextmenu', (e) => {
    if (on && held && !e.target.closest('img, a, input, textarea')) e.preventDefault();
  });
  document.addEventListener(
    'scroll',
    (e) => {
      if (frame || (!on && stoppedAt === null)) return;
      // our own last step reports late; scrolling the wishes list does count
      if (e.target === document && stoppedAt === null && Math.abs(scrollY - restY) < 2) return;
      timer?.pause();
      atRest();
    },
    { capture: true, passive: true },
  );

  // ---------------- Switch ----------------
  function setOn(value) {
    on = value;
    clearInterval(watch);
    if (on) watch = setInterval(hold, 300);
    page.classList.toggle('is-auto', on);
    button.setAttribute('aria-checked', String(on));
    if (!frame && stoppedAt === null) wait();
  }
  button.addEventListener('click', () => {
    if (!on && !nextStop()) window.scrollTo({ top: 0, behavior: 'instant' }); // from the end: start over
    setOn(!on);
    toast(ui(on ? 'autoStarted' : 'autoStopped'));
  });

  return {
    start() {
      if (reducedMotion) return; // these guests can still turn it on themselves
      setOn(true);
      setTimeout(() => on && toast(ui('autoHint'), 5000), 2500);
    },
  };
}
