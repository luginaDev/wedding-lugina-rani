// =====================================================================
//  ✏️  EVERYTHING ABOUT THE WEDDING LIVES IN THIS FILE.
//  Lines marked  // DEMO  are placeholders — replace them with real data.
// =====================================================================

const base = import.meta.env.BASE_URL;

export const config = {
  groom: {
    nickname: 'Lugina',
    fullName: 'Muhamad Lugina Nurhuda',
    parents: 'Putra dari Bapak Nurwahyudin & Ibu Tini Suhartini',
    instagram: '', // optional, e.g. 'lugina.nh' (without @)
    photo: 11, // portrait in the couple section
  },

  bride: {
    nickname: 'Rani',
    fullName: 'Rani Rantika',
    parents: 'Putri dari Bapak Casmin & Ibu Cuheti',
    instagram: '',
    photo: 10,
  },

  monogram: ['L', 'R'],

  timezone: 'Asia/Jakarta',
  timezoneLabel: 'WIB',

  opening: {
    salam: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
    text: 'Dengan rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ke hari pernikahan kami.',
  },

  verse: {
    text: 'Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya. Dia menjadikan di antaramu rasa cinta dan kasih sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.',
    source: 'QS. Ar-Rum : 21',
  },

  // The countdown counts to the FIRST event.
  // Time format: 'YYYY-MM-DDTHH:MM:SS+07:00'  (+07:00 = WIB)
  events: [
    {
      title: 'Akad Nikah',
      subtitle: 'Janji suci pernikahan',
      start: '2026-12-28T08:00:00+07:00', // DEMO time
      end: '2026-12-28T10:00:00+07:00', // DEMO time
    },
    {
      title: 'Resepsi',
      subtitle: 'Perayaan bersama keluarga dan sahabat',
      start: '2026-12-28T11:00:00+07:00', // DEMO time
      end: '2026-12-28T15:00:00+07:00', // DEMO time
    },
  ],

  // Where both events take place. Shown once under the schedule, and on the
  // last page as a map that opens Google Maps. lat/lon place the map's pin.
  venue: {
    name: 'Kediaman Rani Rantika',
    address: 'Rumah keluarga mempelai wanita', // DEMO — put the full address here
    mapsUrl: 'https://maps.app.goo.gl/cuT8GoZoH7TdSDkC7',
    lat: -6.8185,
    lon: 108.5814,
  },

  // The star chart shows the real sky above this place at this moment.
  // lat/lon come from the venue's Google Maps pin.
  sky: {
    place: 'Gumulung Tonggoh',
    lat: -6.8185,
    lon: 108.5814,
    time: '2026-12-28T21:00:00+07:00',
  },

  // Love story — each chapter floats in the 3D star corridor.
  // `photo` = photo number (1 = photos/01.webp, …)
  // `crop` (optional) = which part of it to show in the moon: [left, top, width], each 0–1
  story: [
    {
      year: '2022', // DEMO
      title: 'Satu Kampus, Beda Jalan',
      text: 'Kami melewati lorong kampus yang sama jauh sebelum benar-benar saling mengenal. Satu sapaan sederhana menjadi obrolan yang tak ingin kami akhiri.',
      photo: 3,
      crop: [0.18, 0.18, 0.80],
    },
    {
      year: '2022', // DEMO
      title: 'Awal Kisah Kami',
      text: 'Yang bermula dari pertemanan perlahan tumbuh menjadi sesuatu yang lebih. Tahun itu, kami memutuskan untuk melangkah bersama.',
      photo: 1,
      crop: [0.10, 0.24, 0.83],
    },
    {
      year: '2022 — 2026', // DEMO
      title: 'Empat Tahun, Satu Hati',
      text: 'Tugas kuliah, obrolan larut malam, hingga wisuda. Empat tahun mengajarkan kami bahwa cinta adalah pilihan setiap hari.',
      photo: 7,
      crop: [0.08, 0.205, 0.915],
    },
    {
      year: '2026', // DEMO
      title: 'Sebuah Janji',
      text: 'Dengan restu kedua keluarga, kami berjanji membawa kisah dari kampus ini menjadi kebersamaan seumur hidup.',
      photo: 2,
      crop: [0.10, 0.25, 0.83],
    },
    {
      year: '28 . 12 . 2026',
      title: 'Selamanya Dimulai',
      text: 'Kini, di bawah langit yang sama yang menyaksikan kami bertumbuh, kami memulai perjalanan selamanya. Bismillah.',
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
      number: '0000000000', // DEMO — put the real account number here
      holder: 'Muhamad Lugina Nurhuda', // DEMO — check the account holder name
    },
    {
      provider: 'BCA',
      label: 'Bank Central Asia',
      number: '0000000000', // DEMO — put the real BCA account number here
      holder: 'Nama pemilik rekening', // DEMO — put the BCA account holder name here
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
    endpoint: '',
    maxGuests: 4,
  },

  closing: {
    text: 'Suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu. Terima kasih.',
    salam: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh',
    photo: 8,
  },
};
