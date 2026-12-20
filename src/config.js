// =====================================================================
//  ✏️  EVERYTHING ABOUT THE WEDDING LIVES IN THIS FILE.
//  Text in two languages is written as  { id: 'Indonesian', en: 'English' }.
//  Lines marked  // DEMO  are placeholders — replace them with real data.
// =====================================================================

const base = import.meta.env.BASE_URL;

export const config = {
  groom: {
    nickname: 'Lugina',
    fullName: 'Muhamad Lugina Nurhuda',
    parents: { id: 'Putra dari Bapak Nurwahyudin & Ibu Tini Suhartini', en: 'The son of Mr. Nurwahyudin & Mrs. Tini Suhartini' },
    instagram: '', // optional, e.g. 'lugina.nh' (without @)
    photo: 11, // portrait in the couple section
  },

  bride: {
    nickname: 'Rani',
    fullName: 'Rani Rantika',
    parents: { id: 'Putri dari Bapak Casmin & Ibu Cuheti', en: 'The daughter of Mr. Casmin & Mrs. Cuheti' },
    instagram: '',
    photo: 10,
  },

  monogram: ['L', 'R'],

  // true: the invitation turns its own pages after it is opened.
  // false: guests scroll, and can switch this on in the menu.
  autoplay: true,

  timezone: 'Asia/Jakarta',
  timezoneLabel: 'WIB',

  opening: {
    salam: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
    text: {
      id: 'Dengan rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ke hari pernikahan kami.',
      en: 'By the grace of Allah SWT, we joyfully invite you to share in the happiness of our wedding day.',
    },
  },

  verse: {
    text: {
      id: 'Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya. Dia menjadikan di antaramu rasa cinta dan kasih sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.',
      en: 'And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy. Indeed in that are signs for a people who give thought.',
    },
    source: 'QS. Ar-Rum : 21',
  },

  // The countdown counts to the FIRST event.
  // Time format: 'YYYY-MM-DDTHH:MM:SS+07:00'  (+07:00 = WIB)
  events: [
    {
      title: 'Akad Nikah',
      subtitle: { id: 'Janji suci pernikahan', en: 'The marriage vow' },
      start: '2026-12-28T09:00:00+07:00',
      end: '2026-12-28T10:00:00+07:00',
    },
    {
      title: { id: 'Resepsi', en: 'Reception' },
      subtitle: { id: 'Perayaan bersama keluarga dan sahabat', en: 'A celebration with family and friends' },
      start: '2026-12-28T10:00:00+07:00',
      end: '2026-12-28T15:00:00+07:00', // only used for the calendar entry
      openEnd: true, // the page says "sampai selesai"
    },
  ],

  // Where both events take place. Shown once under the schedule, and on the
  // last page as a map that opens Google Maps. lat/lon place the map's pin.
  venue: {
    name: { id: 'Kediaman Keluarga Mempelai Wanita', en: 'The Home of the Bride’s Family' },
    address: {
      id: 'Dusun Rambut Kasih RT 003/RW 003, Desa Gumulung Tonggoh, Kecamatan Greged, Kabupaten Cirebon',
      en: 'Dusun Rambut Kasih RT 003/RW 003, Gumulung Tonggoh Village, Greged District, Cirebon Regency',
    },
    mapsUrl: 'https://maps.app.goo.gl/DdrY8XrTqikLhGSY8',
    lat: -6.8193869,
    lon: 108.5834592,
  },

  // The star chart shows the real sky above this place at this moment.
  // lat/lon come from the venue's Google Maps pin.
  sky: {
    place: 'Gumulung Tonggoh',
    lat: -6.8193869,
    lon: 108.5834592,
    time: '2026-12-28T21:00:00+07:00',
  },

  // Love story — each chapter floats in the 3D star corridor.
  // `photo` = photo number (1 = photos/01.webp, …)
  // `crop` (optional) = which part of it to show in the moon: [left, top, width], each 0–1
  story: [
    {
      year: '2022',
      title: { id: 'Satu Kampus, Beda Jalan', en: 'Same Campus, Different Paths' },
      text: {
        id: 'Satu datang di 2018, satu lagi di 2020. Kampus kami sama, tetapi langkah kami tak pernah bertemu, sampai sebuah diskusi di luar kampus mempertemukan kami. Diskusinya usai, obrolan kami tidak.',
        en: 'One of us arrived in 2018, the other in 2020. Same campus, yet our paths never crossed, until a discussion elsewhere brought us together. It ended. Our conversation never did.',
      },
      photo: 3,
      crop: [0.18, 0.18, 0.80],
    },
    {
      year: '2023',
      title: { id: 'Awal Kisah Kami', en: 'The Beginning of Us' },
      text: {
        id: 'Tak ada yang tahu persis kapan teman berubah menjadi rumah. Yang kami ingat, tahun itu kami berhenti berjalan sendiri-sendiri.',
        en: 'No one can say exactly when a friend becomes a home. What we remember is that, that year, we stopped walking alone.',
      },
      photo: 1,
      crop: [0.10, 0.24, 0.83],
    },
    {
      year: '2023 — 2026',
      title: { id: 'Tak Selalu Mudah', en: 'Never the Easy Road' },
      text: {
        id: 'Lebih dari sekali, kami hampir berpisah. Kami pernah tertawa sampai lupa waktu, dan menangis sampai kehabisan kata. Namun setiap kali tiba di ambang perpisahan, tangan yang sama kembali menggenggam. Kami memilih untuk tetap tinggal.',
        en: 'More than once, we almost let each other go. We have laughed until we lost track of time, and cried until we ran out of words. But each time we reached the edge of goodbye, the same hand reached back. We chose to stay.',
      },
      photo: 7,
      crop: [0.08, 0.205, 0.915],
    },
    {
      year: '2026',
      title: { id: 'Sebuah Janji', en: 'The Promise' },
      text: {
        id: 'Dua keluarga duduk bersama, dan doa-doa dipanjatkan. Di hadapan mereka, kami menitipkan satu janji: pulang kepada satu sama lain, seumur hidup.',
        en: 'Two families sat down together, and prayers were raised. Before them, we made one promise: to come home to each other, for a lifetime.',
      },
      photo: 2,
      crop: [0.10, 0.25, 0.83],
    },
    {
      year: '28 . 12 . 2026',
      title: { id: 'Selamanya Dimulai', en: 'Forever Begins' },
      text: {
        id: 'Langit yang dulu menyaksikan kami bertemu, kini menyaksikan kami bersatu. Dengan bismillah, kami memulai selamanya.',
        en: 'The sky that once watched us meet now watches us become one. With bismillah, we begin our forever.',
      },
      photo: 9,
      crop: [0.23, 0.36, 0.67],
    },
  ],

  // Photo numbers shown in the gallery (in this order). The first two are the
  // large pair on top (left, right); the other six fill the rows below.
  gallery: [13, 14, 4, 9, 12, 1, 6, 2],

  gifts: [
    {
      provider: 'BNI',
      label: 'Bank Negara Indonesia',
      number: '1937058303',
      holder: 'Muhamad Lugina Nurhuda',
    },
    {
      provider: 'BCA',
      label: 'Bank Central Asia',
      number: '2820575566',
      holder: 'Rani Rantika',
    },
    // Add more, e.g. an e-wallet:
    // { provider: 'DANA', label: 'E-Wallet', number: '08xxxxxxxxxx', holder: 'Rani Rantika' },
  ],

  // Background music. Put the mp3 files in  public/music/  and list them here.
  // Guests can play/pause, skip, and pick a song from the list. The song marked
  // `opening: true` starts when the invitation is opened (otherwise the first one).
  // Songs whose file is missing are skipped, and the player stays hidden until at least one file exists.
  music: {
    tracks: [
      { title: 'Teman Hidup', artist: 'Tulus', src: `${base}music/teman-hidup.mp3` },
      { title: 'A Thousand Years', artist: 'Christina Perri', src: `${base}music/a-thousand-years.mp3` },
      { title: 'Akad', artist: 'Payung Teduh', src: `${base}music/akad.mp3` },
      { title: 'Last Forever', artist: 'LANY', src: `${base}music/last-forever.mp3`, opening: true },
      // Add more songs the same way:
      // { title: 'Song title', artist: 'Artist', src: `${base}music/file-name.mp3` },
    ],
  },

  // Paste your Google Apps Script Web App URL here (see README).
  // While empty, RSVP runs in demo mode (saved only in this browser).
  rsvp: {
    endpoint: 'https://script.google.com/macros/s/AKfycbzB24UfMENeWqe9G0HoBVflCdbV0EriUh1gXFmUiM_Frt6jmrSyPlxkIaZxZL4uOol7/exec',
    maxGuests: 4,
  },

  closing: {
    text: {
      id: 'Suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu. Terima kasih.',
      en: 'It would be a great honour for us if you could attend and give your blessings. Thank you.',
    },
    salam: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh',
    photo: 8,
  },
};
