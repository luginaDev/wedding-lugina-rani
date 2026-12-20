import { $, $$ } from './utils.js';

const FADE = 260; // ms, same as the .is-jumping transition in the stylesheet

/** The button at the top left: jump to a page, automatic turning, language. */
export function initMenu({ reducedMotion }) {
  const menu = $('#menu');
  const button = $('#menu-toggle');
  const panel = $('#menu-panel');
  const links = $$('[data-page]', panel);

  function setOpen(open) {
    panel.hidden = !open;
    menu.classList.toggle('is-expanded', open); // automatic turning waits while open
    button.setAttribute('aria-expanded', String(open));
    if (open) {
      links.forEach((link) => {
        const r = $(link.hash).getBoundingClientRect();
        const here = r.top <= innerHeight / 2 && r.bottom > innerHeight / 2;
        if (here) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }

  // The pages can be far apart, so the content fades over instead of racing past
  function jump(target) {
    const go = () => target.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (reducedMotion) return go();
    const main = $('#main');
    main.classList.add('is-jumping');
    setTimeout(() => {
      go();
      main.classList.remove('is-jumping');
    }, FADE);
  }

  button.addEventListener('click', () => setOpen(panel.hidden));
  panel.addEventListener('click', (e) => {
    const link = e.target.closest('[data-page]');
    if (!link) return;
    e.preventDefault();
    setOpen(false);
    button.focus({ preventScroll: true });
    jump($(link.hash));
  });
  // A tap outside only closes the menu; it doesn't also open the photo behind it
  document.addEventListener(
    'click',
    (e) => {
      if (panel.hidden || menu.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    },
    { capture: true },
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      button.focus();
    }
  });
}
