import { $, toast } from './utils.js';
import { ui, timeAgo, onLanguage } from './i18n.js';

const LOCAL_KEY = 'lr-wedding-wishes';
const PAGE_SIZE = 6;

const DEMO_WISHES = [
  {
    name: 'Tamu Contoh',
    attendance: 'Attending',
    message: 'Selamat Lugina & Rani! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. 🤍',
    time: '2026-10-30T10:00:00+07:00',
  },
  {
    name: 'Teman Kampus',
    attendance: 'Attending',
    message: 'Dari satu kampus ke satu tujuan. Ikut bahagia untuk kalian berdua!',
    time: '2026-10-29T19:30:00+07:00',
  },
];

/**
 * On phones the on-screen keyboard covers the lower half of the page. While a
 * guest is typing, the page-by-page snapping rests and the field moves to the
 * top of whatever part of the screen is still visible.
 */
function keepAboveKeyboard(form) {
  const view = window.visualViewport;
  if (!view || !matchMedia('(pointer: coarse)').matches) return;
  const page = document.documentElement.classList;
  const isText = (el) => el?.matches('input[type="text"], textarea') && form.contains(el);
  let field = null;
  let keyboardOpen = false;

  function place() {
    if (!field) return;
    const top = field.getBoundingClientRect().top - view.offsetTop;
    window.scrollBy({ top: top - 24, behavior: 'instant' });
  }
  function release() {
    field = null;
    keyboardOpen = false;
    page.remove('is-typing');
  }

  form.addEventListener('focusin', (e) => {
    if (!isText(e.target)) return;
    field = e.target.closest('.field');
    page.add('is-typing');
    setTimeout(place, 350); // in case the keyboard was already open
  });
  form.addEventListener('focusout', () => {
    setTimeout(() => !isText(document.activeElement) && release(), 300);
  });
  view.addEventListener('resize', () => {
    if (!field) return;
    const covered = window.innerHeight - view.height > 120;
    if (keyboardOpen && !covered) return release(); // closed with the back button
    keyboardOpen = covered;
    place();
  });
}

export function initRsvp({ endpoint, guestName, maxGuests, onLayoutChange }) {
  const form = $('#rsvp-form');
  const list = $('#wishes-list');
  const more = $('#wishes-more');
  const count = $('#wishes-count');
  const guestsField = $('#guests-field');
  const select = form.elements.guests;

  select.replaceChildren(...Array.from({ length: maxGuests }, (_, i) => new Option('', i + 1)));
  if (guestName) form.elements.name.value = guestName;
  if (!endpoint) $('#rsvp-demo').hidden = false;
  keepAboveKeyboard(form);

  form.addEventListener('change', () => {
    guestsField.hidden = form.elements.attendance.value === 'Not attending';
  });

  let wishes = [];
  let shown = PAGE_SIZE;

  function render() {
    count.textContent = wishes.length;
    list.replaceChildren(
      ...wishes.slice(0, shown).map((w) => {
        const li = document.createElement('li');
        li.className = 'wish';
        const head = document.createElement('div');
        head.className = 'wish__head';
        const name = document.createElement('strong');
        name.textContent = w.name;
        const badge = document.createElement('span');
        badge.className = `wish__badge ${w.attendance === 'Attending' ? 'is-yes' : 'is-no'}`;
        badge.textContent = ui(w.attendance === 'Attending' ? 'attending' : 'notAttending');
        head.append(name, badge);
        const msg = document.createElement('p');
        msg.textContent = w.message;
        const time = document.createElement('time');
        time.textContent = w.time ? timeAgo(w.time) : '';
        li.append(head, msg, time);
        return li;
      }),
    );
    more.hidden = wishes.length <= shown;
    onLayoutChange?.();
  }

  async function load() {
    if (!endpoint) {
      const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
      wishes = [...local, ...DEMO_WISHES];
      return render();
    }
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      wishes = (data.wishes || []).filter((w) => w.message);
      render();
    } catch (err) {
      console.warn('Could not load wishes', err);
    }
  }

  more.addEventListener('click', () => {
    shown += PAGE_SIZE;
    render();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('website')) return; // bot
    const data = {
      name: String(fd.get('name') || '').trim(),
      attendance: fd.get('attendance'),
      guests: fd.get('attendance') === 'Attending' ? fd.get('guests') : '0',
      message: String(fd.get('message') || '').trim(),
    };
    if (!data.name) return toast(ui('needName'));
    if (!data.attendance) return toast(ui('needAttendance'));

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.classList.add('is-loading');
    try {
      if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', body: new URLSearchParams(data) });
        const out = await res.json();
        if (!out.ok) throw new Error(out.error || 'Failed');
      } else {
        const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
        if (data.message) local.unshift({ ...data, time: new Date().toISOString() });
        localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
      }
      toast(ui('thanks', { name: data.name }));
      form.elements.message.value = '';
      await load();
    } catch (err) {
      console.error(err);
      toast(ui('sendFailed'));
    } finally {
      btn.disabled = false;
      btn.classList.remove('is-loading');
    }
  });

  onLanguage(() => {
    [...select.options].forEach((o, i) => (o.text = ui(i ? 'people' : 'person', { n: i + 1 })));
    render();
  });
  load();
}
