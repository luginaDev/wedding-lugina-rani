// The invitation in two languages: Indonesian (default) and English.
// Wedding content lives in config.js as { id: '…', en: '…' }; the fixed page text is below.
// A guest link can open in English straight away with  ?lang=en
import { $$ } from './utils.js';

const STRINGS = {
  id: {
    pageTitle: 'Pernikahan Lugina & Rani · 28.12.2026',
    coverLabel: 'Undangan',
    kicker: 'Undangan Pernikahan',
    withFamilies: 'Bersama Keluarga Besar',
    dear: 'Kepada Yth.',
    guest: 'Bapak/Ibu/Saudara/i',
    apology: 'Mohon maaf bila ada kesalahan nama atau gelar.',
    open: 'Buka Undangan',
    scrollDown: 'Gulir ke bawah',
    saveTheDate: 'Catat Tanggalnya',
    skyCaption: 'Langit sesungguhnya di atas {place} pada {date} pukul {time}, di hari kami menjadi suami istri.',
    skyLabel: 'Peta bintang langit malam',
    compass: 'U T S B',
    untilWedding: 'Waktu menuju hari pernikahan',
    days: 'Hari',
    hours: 'Jam',
    minutes: 'Menit',
    seconds: 'Detik',
    today: 'Hari bahagia itu telah tiba 🤍',
    married: 'Alhamdulillah, kami telah menikah 🤍',
    addCalendar: 'Simpan ke Kalender',
    story: 'Kisah Kami',
    storyHint: 'Gulir terus untuk menyusuri perjalanan kami.',
    events: 'Hari Bahagia',
    until: 'sampai {time}',
    untilDone: '{zone} sampai selesai',
    gallery: 'Momen Kami',
    photoAlt: 'Lugina dan Rani, foto {n}',
    openPhoto: 'Buka foto {n}',
    rsvp: 'Kehadiran',
    rsvpLead: 'Mohon kabari kami apakah dapat hadir.',
    name: 'Nama',
    willAttend: 'Apakah akan hadir?',
    yes: 'Insyaallah Hadir',
    no: 'Maaf, Berhalangan',
    guests: 'Jumlah Tamu',
    person: '{n} orang',
    people: '{n} orang',
    message: 'Ucapan dan Doa',
    messageHint: 'Tulis ucapan dan doa untuk kami…',
    send: 'Kirim Konfirmasi',
    demo: 'Mode demo: jawaban hanya tersimpan di browser ini sampai Google Sheet terhubung.',
    wishes: 'Ucapan',
    wishesLead: 'Doa dan ucapan hangat dari keluarga dan sahabat.',
    moreWishes: 'Lihat Ucapan Lainnya',
    attending: 'Hadir',
    notAttending: 'Tidak Hadir',
    justNow: 'Baru saja',
    needName: 'Mohon isi nama terlebih dahulu 🙏',
    needAttendance: 'Mohon pilih hadir atau tidak hadir',
    thanks: 'Terima kasih, {name}! 🤍',
    sendFailed: 'Konfirmasi belum terkirim. Periksa koneksi internet, lalu coba lagi.',
    gift: 'Hadiah Pernikahan',
    giftLead:
      'Kehadiran dan doa restu adalah hadiah terindah bagi kami. Jika ingin memberikan tanda kasih, silakan kirim melalui rekening berikut.',
    holder: 'Atas Nama',
    copyNumber: 'Salin Nomor',
    copied: 'Nomor rekening {bank} tersalin ✓',
    copyFailed: 'Gagal menyalin. Silakan salin nomornya secara manual.',
    coupleAlt: 'Lugina dan Rani',
    location: 'Lokasi Acara',
    openMapLabel: 'Buka lokasi di Google Maps',
    mapTitle: 'Peta lokasi pernikahan',
    openMap: 'Buka di Google Maps',
    couple: 'Mempelai',
    menuRsvp: 'Kehadiran',
    autoplay: 'Jalan Otomatis',
    autoStarted: 'Undangan berjalan otomatis',
    autoStopped: 'Jalan otomatis dihentikan',
    autoHint: 'Undangan berjalan sendiri. Tahan layar untuk membaca.',
    play: 'Putar musik',
    pause: 'Jeda musik',
    chooseSong: 'Pilih lagu',
    music: 'Musik',
    songPosition: 'Posisi lagu',
    prevSong: 'Lagu sebelumnya',
    nextSong: 'Lagu berikutnya',
    photoViewer: 'Penampil foto',
    close: 'Tutup',
    prevPhoto: 'Foto sebelumnya',
    nextPhoto: 'Foto berikutnya',
  },
  en: {
    pageTitle: 'The Wedding of Lugina & Rani · 28.12.2026',
    coverLabel: 'Invitation',
    kicker: 'The Wedding of',
    withFamilies: 'Together with Their Families',
    dear: 'Dear',
    guest: 'Our Beloved Family and Friends',
    apology: 'We apologise for any misspelling of your name or title.',
    open: 'Open the Invitation',
    scrollDown: 'Scroll down',
    saveTheDate: 'Save the Date',
    skyCaption: 'The real sky above {place} at {time} on {date}, the night we become husband and wife.',
    skyLabel: 'Star chart of the night sky',
    compass: 'N E S W',
    untilWedding: 'Time until the wedding',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    today: 'Today is the day! 🤍',
    married: 'Happily married, Alhamdulillah 🤍',
    addCalendar: 'Add to Calendar',
    story: 'Our Story',
    storyHint: 'Keep scrolling to travel through the years with us.',
    events: 'The Wedding Day',
    until: 'until {time}',
    untilDone: '{zone} onwards',
    gallery: 'Our Moments',
    photoAlt: 'Lugina and Rani, photo {n}',
    openPhoto: 'Open photo {n}',
    rsvp: 'Will You Join Us?',
    rsvpLead: 'Let us know if you can come.',
    name: 'Your Name',
    willAttend: 'Will you attend?',
    yes: 'Joyfully Attending',
    no: 'Sadly Can’t Make It',
    guests: 'Number of Guests',
    person: '{n} person',
    people: '{n} people',
    message: 'Your Wishes',
    messageHint: 'Write your wishes and prayers for us…',
    send: 'Send RSVP',
    demo: 'Demo mode: replies are saved in this browser only until the Google Sheet is connected.',
    wishes: 'Wishes',
    wishesLead: 'Prayers and kind words from family and friends.',
    moreWishes: 'Show More Wishes',
    attending: 'Attending',
    notAttending: 'Not Attending',
    justNow: 'Just now',
    needName: 'Please write your name first 🙏',
    needAttendance: 'Please let us know if you can attend',
    thanks: 'Thank you, {name}! 🤍',
    sendFailed: 'Your RSVP was not sent. Check your internet connection, then try again.',
    gift: 'Wedding Gift',
    giftLead:
      'Your presence and prayers are the greatest gift of all. If you would also like to send a token of love, you can use the accounts below.',
    holder: 'Account Holder',
    copyNumber: 'Copy Number',
    copied: '{bank} account number copied ✓',
    copyFailed: 'Could not copy. Please copy the number manually.',
    coupleAlt: 'Lugina and Rani',
    location: 'Find Us',
    openMapLabel: 'Open the location in Google Maps',
    mapTitle: 'Map of the wedding venue',
    openMap: 'Open in Google Maps',
    couple: 'Bride & Groom',
    menuRsvp: 'RSVP',
    autoplay: 'Auto Scroll',
    autoStarted: 'Pages now turn by themselves',
    autoStopped: 'Pages no longer turn by themselves',
    autoHint: 'The pages turn by themselves. Hold the screen to keep reading.',
    play: 'Play music',
    pause: 'Pause music',
    chooseSong: 'Choose a song',
    music: 'Music',
    songPosition: 'Song position',
    prevSong: 'Previous song',
    nextSong: 'Next song',
    photoViewer: 'Photo viewer',
    close: 'Close',
    prevPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
  },
};

const KEY = 'lr-wedding-lang';
const LOCALES = { id: 'id-ID', en: 'en-GB' };
const listeners = [];
let lang = firstLanguage();

function firstLanguage() {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // private window: the choice simply isn't remembered
  }
  const wanted = new URLSearchParams(location.search).get('lang') || saved;
  return wanted in STRINGS ? wanted : 'id';
}

/** Fixed page text by key, with {placeholders} filled in. */
export const ui = (key, vars = {}) => STRINGS[lang][key].replace(/\{(\w+)\}/g, (_, k) => vars[k]);

/** Wedding content: a plain string, or { id, en }. */
export const tr = (value) => (value && typeof value === 'object' ? (value[lang] ?? value.id) : value);

export const currentLang = () => lang;

export function formatDate(iso, timeZone, opts) {
  return new Intl.DateTimeFormat(LOCALES[lang], { timeZone, ...opts }).format(new Date(iso));
}

/** 09.00 in Indonesian, 09:00 in English. */
export function formatTime(iso, timeZone) {
  const time = formatDate(iso, timeZone, { hour: '2-digit', minute: '2-digit', hour12: false });
  return lang === 'id' ? time.replace(':', '.') : time;
}

export function timeAgo(date) {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const diff = (new Date(date).getTime() - Date.now()) / 1000;
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, sec] of units) {
    if (Math.abs(diff) < sec) continue;
    const text = rtf.format(Math.round(diff / sec), unit);
    return text[0].toUpperCase() + text.slice(1); // it stands on a line of its own
  }
  return ui('justNow');
}

/** Runs `fn` now and again every time the guest switches language. */
export function onLanguage(fn) {
  listeners.push(fn);
  fn();
}

export function setLanguage(next) {
  if (next === lang || !(next in STRINGS)) return;
  lang = next;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // private window
  }
  listeners.forEach((fn) => fn());
}

// Text written in index.html:  data-i18n="key"  and  data-i18n-attr="aria-label:key"
onLanguage(() => {
  document.documentElement.lang = lang;
  document.title = ui('pageTitle');
  $$('[data-i18n]').forEach((el) => (el.textContent = ui(el.dataset.i18n)));
  $$('[data-i18n-attr]').forEach((el) => {
    const [attr, key] = el.dataset.i18nAttr.split(':');
    el.setAttribute(attr, ui(key));
  });
  $$('[data-lang]').forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
});
$$('[data-lang]').forEach((btn) => btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));
