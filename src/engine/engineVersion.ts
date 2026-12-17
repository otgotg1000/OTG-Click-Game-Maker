export const ENGINE_VERSION = '2.75.0';
export const ENGINE_SHORT_VERSION = 'v2.75';
export const ENGINE_RELEASE_SUMMARY = 'On Variable Change Trigger, Probability Chance Branch, Deduplicate Array & Clear Dictionary, Switch Language & Delete Save Slot Actions, Between / Starts / Ends Conditions & Divider / Callout Widgets';
export const ENGINE_RELEASE_LABEL = `${ENGINE_SHORT_VERSION} · ${ENGINE_RELEASE_SUMMARY}`;

export const ENGINE_LAST_SEEN_VERSION_KEY = 'otg_engine_last_seen_version_v1';
export const ENGINE_UI_LOCALE_STORAGE_KEY = 'otg_engine_ui_locale_v1';
export const MAX_UPDATE_POPUP_VERSIONS = 3;

export type EngineUiLocale = 'en' | 'id';

export interface EngineVersionManifest {
  version: string;
  buildId: string;
  releaseLabel: string;
}

export interface EngineChangelogEntry {
  version: string;
  shortVersion: string;
  title: string;
  highlights: string[];
  titleId?: string;
  highlightsId?: string[];
}

export interface EngineUpdateModalCopy {
  heading: string;
  subtitle: string;
  latestBadge: string;
  confirmButton: string;
  closeAriaLabel: string;
  openButtonLabel: string;
}

export function normalizeLocaleTag(tag: string | null | undefined): EngineUiLocale | null {
  const cleaned = (tag ?? '').trim().toLowerCase();
  if (!cleaned) return null;
  if (
    cleaned === 'id' ||
    cleaned.startsWith('id-') ||
    cleaned.startsWith('id_') ||
    cleaned === 'in' ||
    cleaned.startsWith('in-') ||
    cleaned.startsWith('in_') ||
    cleaned.includes('indonesia')
  ) {
    return 'id';
  }
  if (cleaned === 'en' || cleaned.startsWith('en-') || cleaned.startsWith('en_') || cleaned.includes('english')) {
    return 'en';
  }
  return null;
}

export function resolveEngineUiLocale(options?: {
  savedLocale?: string | null;
  projectLanguage?: string | null;
  browserLanguage?: string | null;
  browserLanguages?: readonly string[] | null;
}): EngineUiLocale {
  const fromSaved = normalizeLocaleTag(options?.savedLocale);
  if (fromSaved) return fromSaved;

  const fromProject = normalizeLocaleTag(options?.projectLanguage);
  if (fromProject === 'id') return 'id';

  const browserList: string[] = [];
  if (options?.browserLanguage) browserList.push(options.browserLanguage);
  if (options?.browserLanguages && Array.isArray(options.browserLanguages)) {
    browserList.push(...options.browserLanguages);
  }
  for (const candidate of browserList) {
    const parsed = normalizeLocaleTag(candidate);
    if (parsed) return parsed;
  }

  if (fromProject) return fromProject;
  return 'en';
}

export function getEngineUpdateModalCopy(
  locale: EngineUiLocale = 'en',
  shortVersion = ENGINE_SHORT_VERSION,
): EngineUpdateModalCopy {
  if (locale === 'id') {
    return {
      heading: `Game Engine Diperbarui (${shortVersion})`,
      subtitle:
        'Ringkasan pembaruan terbaru (maksimal 3 versi terakhir). Semua proyek offline Anda tetap aman.',
      latestBadge: 'Terbaru',
      confirmButton: 'Mengerti & Lanjutkan',
      closeAriaLabel: 'Tutup catatan pembaruan',
      openButtonLabel: `Pembaruan (${shortVersion})`,
    };
  }
  return {
    heading: `Game Engine Updated (${shortVersion})`,
    subtitle:
      'Summary of the latest engine updates (up to the 3 most recent versions). All your offline projects remain safe.',
    latestBadge: 'Latest',
    confirmButton: 'Got It & Continue',
    closeAriaLabel: 'Close update notes',
    openButtonLabel: `What's New (${shortVersion})`,
  };
}

export const ENGINE_CHANGELOG: EngineChangelogEntry[] = [
  {
    version: '2.75.0',
    shortVersion: 'v2.75',
    title: 'On Variable Change Trigger, Probability Chance Branch, Deduplicate Array & Clear Dictionary, Switch Language & Delete Save Slot Actions, Between / Starts / Ends Conditions & Divider / Callout Widgets',
    titleId: 'Trigger Saat Variabel Berubah, Cabang Peluang (%), Hapus Duplikat Array & Kosongkan Dictionary, Ganti Bahasa & Hapus Save Slot, Kondisi Between/Starts/Ends & Widget Divider / Callout',
    highlights: [
      'New Trigger — When Variable Changes (Reactive Watcher): automatically watch any variable (e.g. variables.hp or Any Variable) and react with {{@changedVar}}, {{@previousValue}}, and {{@newValue}}—ideal for instant Game Over on HP <= 0, auto level-ups, or live stat alerts.',
      'New Action — Probability Chance Roll (% → Success / Fail Event): roll any static or variable percentage (e.g. {{variables.critRate}}%) and immediately trigger a Success or Fail custom event for critical hits, persuasion checks, and drop rates.',
      'New Data Actions — Deduplicate Array & Clear Dictionary: remove duplicate records by any key field (keep first or latest occurrence) and wipe all keys from a dictionary in a single step.',
      'New System Actions — Switch Game Language & Delete Save Slot / Clear Auto-Save: let players toggle localization languages from any button or event, and erase any Save Slot (1–12) or Auto-Save slot (0) for permadeath or checkpoint resets.',
      '3 New Condition Operators — Between (min..max), Starts With & Ends With: check numeric ranges like 80..100 or -10..10 and case-insensitive text prefixes/suffixes across Event Sheets, widget visibility, disabled rules, choices, and achievements.',
      '2 New Basic Widgets — Section Divider (Labeled) & Callout / Alert Box: add clean solid/dashed/dotted section rules with optional centered labels and color-coded Info/Success/Warning/Danger callout banners with full Playtest and HTML5 Export parity.',
    ],
    highlightsId: [
      'Trigger Baru — Saat Variabel Berubah (Reactive Watcher): pantau perubahan variabel apa pun (mis. variables.hp atau Semua Variabel) secara otomatis dengan token {{@changedVar}}, {{@previousValue}}, dan {{@newValue}}—cocok untuk Game Over otomatis saat HP <= 0 atau naik level instan.',
      'Aksi Baru — Cabang Peluang (% → Event Sukses / Gagal): undi persentase tetap atau dinamis (mis. {{variables.critRate}}%) lalu langsung picu custom event Sukses atau Gagal untuk critical hit, peluang gacha, atau negosiasi.',
      'Aksi Data Baru — Hapus Duplikat Array & Kosongkan Dictionary: bersihkan data ganda berdasarkan field unik (simpan yang pertama atau terbaru) serta hapus semua key dictionary dalam satu langkah.',
      'Aksi Sistem Baru — Ganti Bahasa Game & Hapus Save Slot / Auto-Save: ubah bahasa lokalisasi langsung dari tombol/event apa pun, serta hapus Save Slot (1–12) atau Auto-Save (0) untuk mode permadeath atau reset checkpoint.',
      '3 Operator Kondisi Baru — Between (min..max), Starts With & Ends With: cek rentang angka seperti 80..100 atau -10..10 serta awalan/akhiran teks di Event Sheet, visibilitas widget, tombol nonaktif, pilihan, dan achievement.',
      '2 Widget Dasar Baru — Section Divider (Berlabel) & Callout / Alert Box: tambahkan garis pemisah solid/dashed/dotted dengan label tengah opsional serta kotak informasi Info/Success/Warning/Danger lengkap di Studio, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.74.0',
    shortVersion: 'v2.74',
    title: 'Ask Text Input Popup, Slice Array, Transform Text / Join Array, New Conditions, On Game Start & Achievement Triggers & Activity Feed Widget',
    titleId: 'Popup Input Teks, Potong Array (Slice), Ubah Teks / Gabung Array, Kondisi Baru, Trigger Game Start & Achievement & Widget Activity Feed',
    highlights: [
      'New Action — Ask Text Input Popup (Prompt & Save to Variable): display a themed text input dialog (zero browser prompt()), save the player answer directly to a variable or @inputValue, and continue remaining actions—perfect for naming agencies, redeeming gift codes, or renaming characters.',
      'New Action — Slice / Trim Array (First N / Last N / Range): keep the Top N leaderboard entries, trim activity logs to the latest N rows, or slice any start+count range in-place or into a new destination array.',
      'New Action — Transform Text / Join Array into Text: convert text to UPPERCASE, lowercase, Title Case, trim spaces, find & replace, or join any array field into a formatted string (e.g. "Luna, Kai, Sora").',
      '4 New Condition Operators: check if an array has (or lacks) any item matching field=value, check if a dictionary is missing a key, or check whether a specific achievement ID is unlocked across Event Sheets, widget visibility, disabled rules, and choices.',
      '2 New Event Triggers — When New Game Starts (Runs Once) & When Achievement is Unlocked: run initialization once on fresh start/reset (never re-firing on save load), and automatically chain bonus rewards, confetti, or news entries with {{@achievementId}} and {{@achievementTitle}} whenever any achievement unlocks.',
      'New Widget — Activity Feed / News Log: scrollable timeline feed with accent rail, tag badges, timestamps, newest-first ordering, and support for either custom arrays or the built-in game history log across Studio, Playtest, and HTML5 Export.',
    ],
    highlightsId: [
      'Aksi Baru — Popup Input Teks (Prompt & Simpan ke Variabel): tampilkan dialog ketik teks bertema game (tanpa prompt() bawaan browser), simpan jawaban pemain langsung ke variabel atau @inputValue, lalu lanjutkan aksi di bawahnya—cocok untuk ganti nama, kode redeem, atau nama karakter.',
      'Aksi Baru — Potong Array / Slice (First N / Last N / Rentang): ambil Top N klasemen, batasi log aktivitas ke N entri terbaru, atau ambil rentang indeks tertentu secara langsung maupun ke array tujuan baru.',
      'Aksi Baru — Ubah Teks / Gabung Array ke Teks: ubah teks ke HURUF BESAR, huruf kecil, Kapital Awal Kata, rapikan spasi, cari & ganti teks, atau gabungkan isi field array menjadi teks rapi (mis. "Luna, Kai, Sora").',
      '4 Operator Kondisi Baru: cek apakah array memiliki (atau tidak memiliki) item dengan field=value tertentu, cek dictionary tidak memiliki key, atau cek apakah sebuah Achievement sudah terbuka di Event Sheet, visibilitas widget, maupun pilihan.',
      '2 Trigger Event Baru — Saat Game Baru Dimulai (Sekali) & Saat Achievement Terbuka: jalankan inisialisasi sekali saja saat game baru/reset (tidak terulang saat load save), serta otomatis memicu hadiah bonus atau log berita dengan {{@achievementId}} dan {{@achievementTitle}} saat achievement terbuka.',
      'Widget Baru — Activity Feed / Log Berita: tampilan linimasa scrollable dengan titik aksen, lencana tag, waktu, urutan terbaru di atas, dan pilihan sumber data dari array kustom maupun riwayat game bawaan di Studio, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.73.0',
    shortVersion: 'v2.73',
    title: 'Filter & Bulk Remove Array Rows, Toggle Boolean, Scroll to Widget, Copy to Clipboard, Control Countdown & Multi-Line Text Area',
    titleId: 'Filter & Hapus Massal Baris Array, Toggle Boolean, Scroll ke Widget, Salin ke Clipboard, Kontrol Countdown & Text Area Multi-Baris',
    highlights: [
      '2 New Array Filtering Actions — Filter Array → New Array & Remove All Matching Rows: build filtered subsets (equals, not equals, contains, >=, <=) into a target array or purge all rows matching a rule (e.g. hp <= 0 or status = eliminated) in one step.',
      'New Action — Toggle Boolean (True ↔ False): flip any boolean variable or dictionary flag in one click without writing separate IF/ELSE branches.',
      'New Action — Smooth Scroll to Widget / Top of Scene: smoothly scroll directly to any widget or back to the top of long scenes.',
      'New Action — Copy Text / Code to Clipboard: copy resolved text or share codes with {{variables.*}} and optional toast notice feedback, with full iframe fallback support.',
      'New Action — Control Countdown Timer: Start, Pause, Reset, or Restart any Countdown Timer widget from the Event Sheet, with optional duration override.',
      'New Widget — Text Area (Multi-Line): multi-line input box with configurable visible rows, optional live character counter (max length), On Value Change events, and full Playtest & HTML5 Export parity.',
    ],
    highlightsId: [
      '2 Aksi Filter Array Baru — Filter Array → Array Baru & Hapus Semua Baris Cocok: salin baris yang memenuhi aturan (=, !=, berisi, >=, <=) ke array tujuan baru atau hapus massal semua baris cocok (mis. hp <= 0 atau status = eliminated) dalam 1 langkah.',
      'Aksi Baru — Toggle Boolean (True ↔ False): balik nilai variabel boolean atau flag dictionary dalam satu klik tanpa perlu membuat cabang IF/ELSE terpisah.',
      'Aksi Baru — Smooth Scroll ke Widget / Atas Scene: gulir layar secara halus langsung menuju widget tertentu atau kembali ke bagian paling atas scene.',
      'Aksi Baru — Salin Teks / Kode ke Clipboard: salin teks dinamis atau kode share dengan {{variables.*}} beserta notifikasi opsional dan fallback aman di iframe.',
      'Aksi Baru — Kontrol Countdown Timer: jalankan Start, Pause, Reset, atau Restart pada widget Countdown Timer langsung dari Event Sheet, lengkap dengan opsi ubah durasi detik.',
      'Widget Baru — Text Area (Multi-Baris): kotak ketik multi-baris untuk bio, catatan, atau jurnal dengan pengaturan jumlah baris, batas & penghitung karakter otomatis, event On Value Change, serta dukungan penuh di Playtest dan Export HTML5.',
    ],
  },
  {
    version: '2.72.0',
    shortVersion: 'v2.72',
    title: 'Lookup / Reset / Clone Array, Repeat Event N Times, Array Empty Conditions, Number Stepper, Star Rating & Copy/Paste Style',
    titleId: 'Lookup / Reset / Clone Array, Repeat Event N Kali, Kondisi Array Kosong, Number Stepper, Star Rating & Salin/Tempel Gaya Widget',
    highlights: [
      'New Array Actions — Lookup Item, Reset Array & Clone Array: look up any record by ID/field to save a field or full record into a dictionary, restore any array back to its default rows, or deep-clone an entire roster into a fresh working pool.',
      'New Action — Repeat Event N Times: loop any custom event N times (static or from a variable, safely capped at 100) with @repeatIndex (1..N) for instant 10× gacha pulls, batch simulations, and multi-draw mechanics.',
      '3 New Array Condition Operators: check array length <=, array is empty (0 items), and array is NOT empty (> 0 items) across Event Sheets, widget visibility, disabled conditions, and achievements.',
      '2 New Interactive Widgets — Number Stepper (- / +) & Star Rating: clean min/max/step quantity controls and interactive or read-only 1–10 star displays with full Playtest and HTML5 Export parity.',
      'Copy & Paste Widget Style: one-click Copy Style / Paste Style buttons in the Scene Editor Inspector to transfer colors, fonts, borders, shadows, padding, and animations between widgets.',
    ],
    highlightsId: [
      'Aksi Array Baru — Lookup Item, Reset Array & Clone Array: cari item berdasarkan ID/field lalu simpan nilainya atau seluruh record ke dictionary, reset array kembali ke data awal bawaan, atau kloning seluruh array ke array tujuan baru.',
      'Aksi Baru — Repeat Event N Times: ulangi Custom Event sebanyak N kali (angka tetap atau dari variabel, batas aman 100) dengan token @repeatIndex (1..N) untuk gacha 10×, simulasi batch, dan undian beruntun.',
      '3 Operator Kondisi Array Baru: cek jumlah array <=, array kosong (0 item), dan array tidak kosong (> 0 item) di Event Sheet, kondisi tampil/nonaktif widget, dan achievement.',
      '2 Widget Interaktif Baru — Number Stepper (- / +) & Star Rating: kontrol jumlah minus/plus dengan batas min/max/step serta tampilan bintang 1–10 (interaktif maupun read-only) lengkap di Playtest dan Export HTML5.',
      'Copy & Paste Gaya Widget: tombol satu klik Copy Style / Paste Style di Inspector Scene Editor untuk menyalin warna, font, border, bayangan, padding, dan animasi antar widget.',
    ],
  },
  {
    version: '2.71.0',
    shortVersion: 'v2.71',
    title: 'Array Exclusion Pool, Move Item Between Arrays & List / Dropdown Exclude Filter',
    titleId: 'Pengecualian Undian & Pilihan Array, Aksi Pindah Item Antar Array & Filter Pengecualian List/Dropdown',
    highlights: [
      'Pick Random Item Exclusion & Move Mode: added an explicit "Exclude Items Already in Array" selector and a "Remove picked item from Source Array" toggle directly in the Event Sheet so drawn items cannot be picked again randomly or manually.',
      'New Action — Move Item Between Arrays: transfer an item from a source array into a target/exclusion array and remove it from the source in a single step.',
      'Exclude Array Filter on Data Lists, Item Grids, Data Tables & Dropdowns: hide any record whose ID already appears in a chosen exclusion array across Studio Preview, Playtest, and HTML5 Export.',
    ],
    highlightsId: [
      'Mode Pengecualian & Pindah di Pick Random Item: kini tersedia pemilih "Exclude Items Already in Array" dan centang "Remove picked item from Source Array" di Event Sheet agar item yang sudah terambil tidak bisa terpilih lagi baik secara acak maupun manual.',
      'Aksi Baru — Move Item Between Arrays: pindahkan item dari array sumber ke array tujuan/pengecualian sekaligus menghapusnya dari array asal dalam 1 langkah.',
      'Filter Pengecualian di Data List, Item Grid, Data Table & Dropdown: sembunyikan otomatis item yang ID-nya sudah masuk di array pengecualian di seluruh tampilan Studio, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.70.0',
    shortVersion: 'v2.70',
    title: 'Go Back Scene, Clickable Data Tables, Confirm Popups, Advanced Array Actions, Toggle Switch & Status Badge',
    titleId: 'Kembali ke Scene Sebelumnya, Baris Tabel Klik, Popup Konfirmasi, Aksi Array Lanjutan, Toggle Switch & Status Badge',
    highlights: [
      'Go Back to Previous Scene Action: add a universal Back button in the Event Sheet that returns to the previous scene in history, with an optional fallback scene when no history exists.',
      'Clickable Data Table Rows: click any Data Table row to save a field into a variable, navigate to a detail scene, or fire On Data List / Table Row Click events with @clickedItem.',
      'Themed Confirmation Dialogs (Zero Browser Alerts): protect destructive actions with per-Button Confirmation Popups in the Inspector or a Confirmation Dialog action in the Event Sheet that pauses remaining actions until confirmed.',
      'Advanced Array Actions: added Pick Random Item from Array (with optional filter & duplicate prevention), Compute Array Stat (Sum, Average, Min, Max, Count), Shuffle Array, and Clear Array.',
      'Quick Responsive Screen Visibility: one-click All Screens / Desktop Only / Mobile Only visibility control per widget without overwriting variable visibility conditions.',
      '2 New Widgets & Upgraded Studio Quick Find: added Toggle Switch (On/Off) and dynamic Status Badge / Tag widgets, plus a top-bar Quick Find (Ctrl+K) modal with category filters across Scenes, Widgets, Events, and Data.',
    ],
    highlightsId: [
      'Aksi Go Back to Previous Scene: buat tombol Kembali universal di Event Sheet yang otomatis pulang ke scene sebelumnya dalam riwayat, lengkap dengan scene cadangan (fallback) opsional.',
      'Baris Data Table Bisa Diklik: klik baris mana pun di Data Table untuk menyimpan field ke variabel, pindah ke scene detail, atau memicu event On Data List / Table Row Click dengan @clickedItem.',
      'Popup Konfirmasi Bertema Game: lindungi aksi penting seperti hapus data atau pembelian mahal lewat toggle Konfirmasi di Inspector Button atau aksi Confirmation Dialog di Event Sheet.',
      'Aksi Array Lanjutan: tambahan Pick Random Item from Array (gacha/undian dengan filter & anti-duplikat), Compute Array Stat (Sum, Average, Min, Max, Count), Shuffle Array, dan Clear Array.',
      'Kontrol Visibilitas Layar Cepat (Desktop Only / Mobile Only): sembunyikan atau tampilkan widget berdasarkan ukuran layar cukup sekali klik tanpa menimpa kondisi variabel.',
      '2 Widget Baru & Quick Find (Ctrl+K) Lebih Cepat: hadir widget Toggle Switch (On/Off) dan Status Badge / Tag dinamis, serta tombol Quick Find di header Studio lengkap dengan filter kategori.',
    ],
  },
  {
    version: '2.69.0',
    shortVersion: 'v2.69',
    title: 'Strict Primary Filter Enforcement with Built-In Search Bar',
    titleId: 'Perbaikan Filter Utama Data List saat Search Bar Bawaan Aktif',
    highlights: [
      'Strict Primary Equals Filter on Data List, Item Grid & Data Table: when a list filters by a parent variable (e.g. groupId == {{variables.selectedGroupId}}) and the variable is empty because a scene was played directly without selecting a group first, the list now strictly displays 0 matching items—whether Show Built-In Search Bar Above List is enabled or disabled.',
      'Consistent Parity Across Playtest & Standalone HTML5 Export: primary equals filters stay strictly enforced while optional Additional Filters (Multi-Filter) keep their Show All behavior when blank.',
    ],
    highlightsId: [
      'Filter Utama Data List, Item Grid & Data Table Tetap Ketat: saat daftar difilter berdasarkan variabel grup/induk (mis. groupId == {{variables.selectedGroupId}}) dan variabelnya masih kosong karena scene langsung diputar tanpa memilih grup lebih dulu, daftar kini tetap menampilkan 0 item—baik saat Show Built-In Search Bar Above List aktif maupun tidak aktif.',
      'Konsisten di Playtest & Ekspor HTML5 Mandiri: filter utama tetap ketat sementara Additional Filters (Multi-Filter) opsional tetap mendukung Show All saat kosong.',
    ],
  },
  {
    version: '2.68.0',
    shortVersion: 'v2.68',
    title: 'Smooth Radio/Collapsible Interactions, Portrait Resolutions & Mobile Data Tables',
    titleId: 'Perbaikan Animasi Radio/Collapsible, Resolusi Portrait & Data Table Responsif Mobile',
    highlights: [
      'No Re-Played Scene Animations on Radio & Collapsible Clicks: scene transitions, widget entrance animations, and open sidebar/modal animations now run only when entering a new scene or opening a new overlay—never when clicking Radio options or toggling Collapsible Containers on the same scene.',
      'Portrait Screen Resolutions in Reading, Auto-Play & Accessibility: added 540p, 720p, 1080p, and 2K Portrait presets alongside Landscape presets across Playtest, Studio Default Settings, and standalone HTML5 / itch.io exports.',
      'Mobile & Portrait Responsive Data Tables: wrapped Data Tables in bounded scrollable containers with compact mobile cell padding, readable typography, and automatic text wrapping so tables never overflow narrow screens.',
    ],
    highlightsId: [
      'Animasi Scene Tidak Terulang saat Klik Radio & Collapsible: transisi scene, animasi masuk widget, serta animasi sidebar/modal yang sudah terbuka kini hanya berjalan saat benar-benar pindah scene atau membuka overlay baru—tidak lagi terulang saat memilih Radio button atau membuka/tutup Collapsible Container.',
      'Pilihan Resolusi Portrait di Reading, Auto-Play & Accessibility: menambahkan preset ukuran Portrait (540p, 720p, 1080p, dan 2K) berdampingan dengan Landscape di Playtest, pengaturan default Studio, dan ekspor HTML5 / itch.io.',
      'Data Table Responsif di Mobile / Portrait: membungkus Data Table dalam wadah responsif dengan padding ringkas, ukuran teks adaptif, dan pemotongan kata otomatis agar tabel selalu pas di dalam layar tanpa melebar melebihi layar.',
    ],
  },
  {
    version: '2.67.0',
    shortVersion: 'v2.67',
    title: 'Live Search, Multi-Filter, Pagination, Mobile Columns, Save Transfer & CSV Suite',
    titleId: 'Pencarian Live, Multi-Filter, Paginasi, Kolom Mobile, Transfer Save & CSV Lengkap',
    highlights: [
      'Live Search & Multi-Filter on Data List, Item Grid & Data Table: enable a built-in Search Bar (or bind to a search variable), choose match operators (Equals, Not Equals, Contains, Not Contains, >=, <=, >, <), and stack unlimited Extra Filters.',
      'Pagination & Load More: split large rosters or leaderboards cleanly with Page Controls (Prev / Next) or a Load More button and configurable Items Per Page.',
      'Mobile / Portrait Columns & On Screen/Orientation Change Trigger: set a dedicated Mobile Columns override directly in the Inspector and react automatically to Desktop ↔ Mobile switches in the Event Sheet.',
      'Variable-Bound Sort Direction & New Condition Operators: bind Sort Direction to a variable (e.g. {{variables.sortDir}}), use Contains / Not Contains in Event Sheet and Widget Conditions, and discover ELSE branches more easily.',
      'Player Save Backup & Transfer + Complete CSV Suite: players can Export/Import .json save files or Copy/Paste portable OTGSAVE1 save codes; creators get CSV Templates, Merge-by-ID (preserving existing photos), Append/Replace imports for Arrays, and CSV Export/Import for Variables and Dictionaries.',
    ],
    highlightsId: [
      'Live Search & Multi-Filter pada Data List, Item Grid & Data Table: aktifkan Search Bar bawaan (atau tautkan ke variabel pencarian), pilih operator filter (Equals, Not Equals, Contains, Not Contains, >=, <=, >, <), dan tumpuk Extra Filter tanpa batas.',
      'Paginasi & Load More: tampilkan ratusan item/member dengan rapi menggunakan tombol Prev / Next atau Load More dengan jumlah item per halaman yang bisa diatur.',
      'Kolom Khusus Mobile / Portrait & Trigger On Screen/Orientation Change: atur jumlah kolom Mobile terpisah di Inspector serta jalankan event otomatis saat layar berubah antara Desktop ↔ Mobile.',
      'Sort Direction via Variabel & Operator Kondisi Baru: tautkan Sort Direction ke variabel (mis. {{variables.sortDir}}), gunakan operator Contains / Not Contains di Event Sheet dan Visibilitas Widget, serta tampilan cabang ELSE yang lebih jelas.',
      'Backup & Transfer Save Pemain + CSV Lengkap: pemain dapat Export/Import file .json atau Copy/Paste kode save OTGSAVE1; kreator mendapat Template CSV, impor Merge by ID (menjaga foto yang sudah ada), Append/Replace di Arrays, serta Export/Import CSV di Variables dan Dictionaries.',
    ],
  },
  {
    version: '2.66.0',
    shortVersion: 'v2.66',
    title: 'Portrait Card Name & Subtitle Font Size Swap',
    titleId: 'Tukar Ukuran Font Nama & Subtitle pada Portrait Card',
    highlights: [
      'Portrait Card Font Size Swap: swapped font sizes between the Name (top Badge pill, now larger at 16px in Playtest / 15px in HTML5 export / 11px in Studio) and the Subtitle (now compact at 10px in Playtest & HTML5 export / 9px in Studio).',
    ],
    highlightsId: [
      'Tukar Ukuran Font Portrait Card: menukar ukuran font antara Nama (di Badge atas kini lebih besar) dan Subtitle (kini lebih ringkas) pada pratinjau Studio, Playtest, dan ekspor HTML5 / itch.io.',
    ],
  },
  {
    version: '2.65.0',
    shortVersion: 'v2.65',
    title: 'Borderless Card Thumbnails & Portrait Card Slot Swap',
    titleId: 'Thumbnail Kartu Tanpa Border & Penyesuaian Slot Portrait Card',
    highlights: [
      'Borderless Photo Thumbnails: removed photo thumbnail borders on Horizontal Row, Square Grid, and Card Grid across Studio preview, Playtest runtime, and standalone HTML5 / itch.io exports.',
      'Portrait Card Field Remap & Typography: the top Badge / Tag pill now displays the item Name, the middle Name slot displays the Subtitle, and the bottom Subtitle slot displays the Badge / Tag using the same accent color, size, and monospace font as the Badge.',
    ],
    highlightsId: [
      'Thumbnail Foto Tanpa Border: menghilangkan garis border pada thumbnail foto di Horizontal Row, Square Grid, dan Card Grid pada Studio, Playtest, dan ekspor HTML5 / itch.io.',
      'Pembaruan Slot & Font Portrait Card: bagian Badge / Tag kini menampilkan Nama, bagian Nama menampilkan Subtitle, dan bagian Subtitle menampilkan Badge / Tag dengan warna, ukuran, dan tipe font yang disamakan dengan Badge.',
    ],
  },
  {
    version: '2.64.0',
    shortVersion: 'v2.64',
    title: 'Borderless Horizontal Row, Portrait Card, Square Grid & Card Grid',
    titleId: 'Horizontal Row, Portrait Card, Square Grid & Card Grid Tanpa Border',
    highlights: [
      'Borderless Card Layouts: removed outer card borders from Horizontal Row, Portrait Card, Square Grid (Square Profile Grid), and Card Grid across Studio preview, Playtest runtime (including glassmorphism and active-highlight states), and standalone HTML5 / itch.io exports.',
    ],
    highlightsId: [
      'Kartu Tanpa Border: menghilangkan garis border luar pada tipe kartu Horizontal Row, Portrait Card, Square Grid, dan Card Grid di pratinjau Studio, Playtest (termasuk saat glassmorphism atau highlight aktif), serta ekspor HTML5 / itch.io.',
    ],
  },
  {
    version: '2.63.0',
    shortVersion: 'v2.63',
    title: 'Permanent Lora Font on Vertical Poster, Borderless Gradient Row & Card Type Cleanup',
    titleId: 'Font Permanen Lora pada Vertical Poster, Gradient Row Tanpa Border & Pembersihan Tipe Kartu',
    highlights: [
      'Permanent Lora Typography on Vertical Typography Poster: Lora is now locked as the default and permanent typeface for Vertical Typography Poster cards (title, subtitle, and badge/tag), overriding any different Inspector or Theme font across Studio preview, Playtest, and HTML5 / itch.io exports.',
      'Borderless Gradient Fade Banner Row: removed the outer border from Gradient Fade Banner Row cards across Studio preview, Playtest, and standalone HTML5 / itch.io exports for a cleaner editorial look.',
      'Permanent Card Type Cleanup: permanently removed Tall Poster (tall_poster_bars) and Compact (compact) from Data List & Item Grid card layout presets.',
    ],
    highlightsId: [
      'Font Lora Permanen pada Vertical Typography Poster: Lora kini menjadi font default dan permanen pada kartu Vertical Typography Poster (nama, subtitle, dan badge/tag) meskipun pengaturan font di Inspector atau Tema berbeda, berlaku di Studio, Playtest, dan ekspor HTML5 / itch.io.',
      'Gradient Fade Banner Row Tanpa Border: menghilangkan garis border luar pada kartu Gradient Fade Banner Row di pratinjau Studio, Playtest, maupun hasil ekspor HTML5 / itch.io agar tampil lebih bersih.',
      'Hapus Permanen Tall Poster & Compact: menghapus permanen opsi Tall Poster dan Compact dari pilihan tipe kartu Data List & Item Grid.',
    ],
  },
  {
    version: '2.62.0',
    shortVersion: 'v2.62',
    title: 'Vertical Typography Poster: Horizontal Subtitle above Badge / Tag',
    titleId: 'Vertical Typography Poster: Subtitle Horizontal di Atas Badge / Tag',
    highlights: [
      'Cleaner Vertical Typography Poster Layout: only the Member Name (Title) stays upright vertical along the right edge, while Subtitle now sits horizontally directly above Badge / Tag at the bottom-left corner with matching font size and crisp legibility across Studio preview, Playtest, and standalone HTML5 / itch.io exports.',
    ],
    highlightsId: [
      'Penyempurnaan Layout Vertical Typography Poster: kini hanya Nama Member (Title) yang ditampilkan vertikal tegak di sisi kanan, sedangkan Subtitle dipindahkan menjadi horizontal tepat di atas Badge / Tag pada pojok kiri bawah dengan ukuran font yang sama di pratinjau Studio, Playtest, dan ekspor HTML5 / itch.io.',
    ],
  },
  {
    version: '2.61.0',
    shortVersion: 'v2.61',
    title: '2 New Data List Card Designs: Split Photo Banner Row & Vertical Typography Poster',
    titleId: '2 Desain Kartu Data List Baru: Split Photo Banner Row & Vertical Typography Poster',
    highlights: [
      'Split Photo Banner Row (split_banner_row): editorial wide horizontal layout featuring a separated square portrait tile on the left and a matte charcoal info bar on the right with an uppercase "GROUP | POSITION" eyebrow above a large bold title—fully customizable via Card Background Color, Columns (1–9), and variable-bound Card Layout Style.',
      'Vertical Typography Poster (vertical_typo_poster): full-bleed 2:3 editorial portrait poster with upright stacked vertical right-edge typography (Member Name + adjacent Group Name), bottom-left horizontal Position label, adaptive container-query font sizing, and full Studio, Playtest, Event Sheet, and HTML5 / itch.io export parity.',
    ],
    highlightsId: [
      'Split Photo Banner Row (split_banner_row): tampilan baris horizontal editorial dengan foto kotak terpisah di sebelah kiri dan panel gelap di sebelah kanan berisi label atas "GROUP | POSITION" serta nama besar di bawahnya—mendukung ganti warna latar kartu, jumlah kolom 1–9, dan binding variabel Card Layout Style.',
      'Vertical Typography Poster (vertical_typo_poster): poster foto potret 2:3 penuh dengan tipografi vertikal tegak di sisi kanan (Nama Member + Nama Grup sejajar di sampingnya), label Posisi horizontal di pojok kiri bawah, ukuran huruf otomatis menyesuaikan lebar kartu, serta paritas penuh di Studio, Playtest, Event Sheet, dan ekspor HTML5 / itch.io.',
    ],
  },
  {
    version: '2.60.0',
    shortVersion: 'v2.60',
    title: 'Linked / Nested Variable References ({{variables.otherVar}})',
    titleId: 'Referensi Variabel Bertingkat / Tertaut ({{variables.otherVar}})',
    highlights: [
      'Live Linked Variable Values: you can now set any variable or dictionary value in Data & Arrays to reference another variable (for example, variables.cardlisttypeColumn = {{variables.columnNumber}})—with automatic recursive resolution (up to 6 hops, cycle-safe), numeric type preservation, and live sync across Data List Columns, Sidebar Width, Text widgets, Event Sheet conditions, Studio Playtest, and standalone HTML5 / itch.io exports.',
      'Data Manager Link Picker & Live Preview: added a quick {} Insert Variable button next to new and existing variables in Data & Arrays plus an inline resolved preview badge (→ value) and circular-reference warning.',
    ],
    highlightsId: [
      'Nilai Variabel Bisa Diisi Variabel Lain Secara Live: kini Anda dapat mengisi value variabel atau dictionary di tab Data & Arrays dengan variabel lain (misalnya variables.cardlisttypeColumn = {{variables.columnNumber}}). Nilai akan otomatis mengikuti perubahan variabel sumber secara langsung di Data List Columns, Sidebar Width, teks, kondisi Event Sheet, Playtest Studio, hingga ekspor HTML5 / itch.io (aman dari loop melingkar).',
      'Tombol Pilih Variabel {} & Pratinjau Nilai Live di Data & Arrays: menambahkan tombol {} di samping kolom nilai variabel baru maupun yang sudah ada beserta badge pratinjau hasil nilai (→ hasil) dan peringatan jika terjadi tautan melingkar.',
    ],
  },
  {
    version: '2.59.0',
    shortVersion: 'v2.59',
    title: 'Foldable / Collapsible Container & Dynamic Sidebar Width',
    titleId: 'Container Foldable / Collapsible & Lebar Sidebar Dinamis (Input / Variabel)',
    highlights: [
      'New Collapsible / Foldable Box Container: add nestable accordion/foldable sections to any scene or sidebar with customizable header title, optional subtitle, Expanded/Folded default state, and Event Sheet actions (Expand / Collapse / Toggle Collapsible Box) across Studio, Playtest, and standalone HTML5 / itch.io exports.',
      'Direct Input & Variable-Driven Sidebar Width: Sidebar Width (200–600px) now includes a numeric input box alongside the slider, a "Use Variable" binding mode (e.g. {{variables.sidebarWidth}}), and a new Event Sheet "Change Widget Property → Sidebar Width" action so players or events can resize sidebars live.',
    ],
    highlightsId: [
      'Widget Baru Collapsible / Foldable Box: tambahkan container yang bisa dilipat/dibuka (accordion) lengkap dengan judul header, subjudul opsional, status awal terbuka/terlipat, serta aksi Event Sheet (Expand / Collapse / Toggle Collapsible Box) di Studio, Playtest, dan ekspor HTML5 / itch.io.',
      'Ubah Ukuran Sidebar Lewat Input Angka & Variabel: Sidebar Width (200–600px) kini dilengkapi kolom input angka di samping slider, mode "Use Variable" (misal {{variables.sidebarWidth}}), serta opsi Event Sheet "Change Widget Property → Sidebar Width" agar lebar sidebar bisa diubah langsung dari kolom input pemain atau variabel.',
    ],
  },
  {
    version: '2.58.0',
    shortVersion: 'v2.58',
    title: 'Desktop / Landscape & Mobile / Portrait Event Conditions',
    titleId: 'Condition Event Sheet untuk Mode Desktop / Landscape & Mobile / Portrait',
    highlights: [
      'New Screen / Device Event Conditions: added "playing on Desktop / Landscape" and "playing on Mobile / Portrait" condition operators (plus 1-click quick-add buttons) in the Event Sheet and Widget Conditional Visibility—automatically adapting layouts, Data List columns, or UI visibility between desktop/landscape and mobile/portrait play.',
      'Full Playtest & HTML5 Export Parity: detects the live game viewport across Studio Playtest device frames (Desktop, Phone, Portrait 9:16, Original) as well as standalone HTML5 / itch.io exports, reacting automatically when resizing or rotating the screen.',
    ],
    highlightsId: [
      'Condition Baru untuk Desktop / Landscape & Mobile / Portrait: menambahkan kondisi "playing on Desktop / Landscape" dan "playing on Mobile / Portrait" (lengkap dengan tombol tambah cepat 1-klik) di Event Sheet serta Conditional Visibility widget agar tampilan, jumlah kolom Data List, atau aksi game bisa otomatis menyesuaikan perangkat.',
      'Paritas Penuh Playtest & Ekspor HTML5 / itch.io: mendeteksi layar aktif secara otomatis baik saat ganti frame Playtest (Desktop, Phone, Portrait 9:16, Original) maupun di game hasil ekspor HTML5 / itch.io saat ukuran layar berubah atau ponsel diputar.',
    ],
  },
  {
    version: '2.57.0',
    shortVersion: 'v2.57',
    title: 'Up to 9 Columns for Card Layout Style',
    titleId: 'Batas Maksimum 9 Kolom pada Card Layout Style',
    highlights: [
      'Expanded Card Layout Style Columns (1–9): raised the maximum column count from 6 to 9 across Data List, Item Grid, Event Sheet actions (Change Widget Property → itemColumns), variable-bound column selectors, Studio Playtest, and standalone HTML5 / itch.io exports.',
    ],
    highlightsId: [
      'Batas Kolom Card Layout Style Diperluas (1–9): batas maksimum jumlah kolom kini naik dari 6 menjadi 9 pada Data List, Item Grid, aksi Event Sheet (Change Widget Property → itemColumns), binding variabel kolom (Dropdown), Playtest Studio, serta hasil ekspor HTML5 / itch.io.',
    ],
  },
  {
    version: '2.56.0',
    shortVersion: 'v2.56',
    title: 'Topmost Dropdown Popups & Modals Inside Sidebar',
    titleId: 'Popup Dropdown & Modal Selalu di Paling Atas Saat Dibuka dari Sidebar',
    highlights: [
      'Fixed Dropdown Popup Layering Inside Sidebar: isolated the game stage stacking context and raised the custom Dropdown selection popup and Modal overlays above the Sidebar drawer and its backdrop so options are always crisp, bright, and clickable on top.',
    ],
    highlightsId: [
      'Perbaikan Urutan Layer Popup Dropdown di Dalam Sidebar: mengisolasi stacking context stage game dan menaikkan layer popup pilihan Dropdown serta Modal di atas Sidebar dan underlay-nya agar daftar pilihan selalu tampil paling atas, jelas, dan mudah diklik.',
    ],
  },
  {
    version: '2.55.0',
    shortVersion: 'v2.55',
    title: 'Stage-Contained Sidebar Drawer in Portrait & Desktop',
    titleId: 'Perbaikan Posisi Sidebar di Dalam Bingkai Layout UI Game',
    highlights: [
      'Stage-Anchored Sidebar Overlay: Sidebar drawers and dimmed backdrops now slide strictly from the left or right edge of the game UI stage frame instead of the outer desktop monitor edge—fixing Portrait mode and smaller Fit Window frames across Studio Playtest and standalone HTML5 / itch.io exports.',
      'Pinned While Scrolling & Responsive Height: the Sidebar remains aligned cleanly to the top and full height of the game stage even when scrolling vertically or resizing the browser window.',
    ],
    highlightsId: [
      'Sidebar Muncul di Dalam Layout UI Game: drawer Sidebar beserta latar gelapnya kini bergeser langsung dari sisi kiri atau kanan bingkai layout UI game (bukan pojok layar monitor), rapi pada mode Portrait maupun jendela desktop yang diperkecil di Playtest dan hasil ekspor HTML5 / itch.io.',
      'Tetap Menempel Saat Scroll & Responsif: tinggi dan posisi Sidebar otomatis mengikuti frame UI game secara real-time meskipun layar sedang di-scroll ke bawah atau ukuran jendela diubah.',
    ],
  },
  {
    version: '2.54.0',
    shortVersion: 'v2.54',
    title: 'Slide-Out Sidebar Drawer Widget (Left or Right)',
    titleId: 'Widget Sidebar / Drawer Geser (Muncul dari Kiri atau Kanan)',
    highlights: [
      'New Sidebar / Slide-Out Drawer Container Widget: nest buttons, menus, stats, or panels inside a smooth full-height drawer with selectable Slide Direction (Left or Right), customizable width (200–600px), optional dimmed backdrop, and optional built-in toggle button.',
      'Event Sheet Sidebar Actions & Full Export Parity: control any Sidebar dynamically with Open Sidebar, Close Sidebar, and Toggle Sidebar actions across Studio Playtest and standalone HTML5 / itch.io exports.',
    ],
    highlightsId: [
      'Widget Kontainer Sidebar / Slide-Out Drawer Baru: susun tombol navigasi, menu, statistik, atau panel di dalam drawer penuh yang dapat diatur muncul dari Kiri atau Kanan, dengan lebar kustom (200–600px), backdrop redup opsional, dan tombol buka bawaan.',
      'Aksi Event Sheet & Paritas Ekspor HTML5: kendalikan Sidebar secara dinamis melalui aksi Open Sidebar, Close Sidebar, dan Toggle Sidebar di Playtest maupun game ekspor HTML5 / itch.io.',
    ],
  },
  {
    version: '2.53.0',
    shortVersion: 'v2.53',
    title: 'Sticky On-Top Widgets on Scroll + Desktop UI & Font Zoom',
    titleId: 'Widget Tetap On Top Saat Scroll + UI & Font Zoom untuk Desktop',
    highlights: [
      'Pin On Scroll (Stay On Top / Bottom) for Any Widget: set Pin On Scroll to Pin to Top or Pin to Bottom (with optional Edge Offset) in the Widget Inspector so headers, resource bars, menus, or action buttons stay visible above scrolled content in both Playtest and HTML5 exports (inside scenes, Panels, VBoxes, Tabs, and Scroll Boxes).',
      'Desktop UI & Font Zoom in Reading, Auto-Play & Accessibility: added a Desktop UI & Font Zoom slider (0.80×–2.20×) right alongside Mobile UI & Font Zoom inside the Reading Controls widget, Aa Reading & Accessibility drawer, and Default Stage Polish Settings, scaling buttons, panels, and typography smoothly across Fit, Fill, Stretch, and Exact Virtual Scale modes.',
    ],
    highlightsId: [
      'Pin On Scroll (Widget Tetap On Top / Bawah Saat Scroll): atur Pin On Scroll menjadi Pin to Top atau Pin to Bottom (plus jarak tepi opsional) di Widget Inspector agar header, bar status, menu, atau tombol tetap tampil di atas konten lain saat layar maupun Scroll Box di-scroll di Playtest maupun game ekspor HTML5.',
      'UI & Font Zoom untuk Desktop di Reading, Auto-Play & Accessibility: menambahkan slider Desktop UI & Font Zoom (0.80×–2.20×) berdampingan dengan Mobile UI & Font Zoom pada widget Reading Controls, menu Aa Settings, serta pengaturan Default Stage Polish agar ukuran UI & teks desktop mudah diperbesar/perkecil.',
    ],
  },
  {
    version: '2.52.0',
    shortVersion: 'v2.52',
    title: 'Variable Data List Columns + Separated Screen Resolution & Screen Scaling',
    titleId: 'Variable Column pada Data List + Pemisahan Screen Resolution & Screen Scaling',
    highlights: [
      'Variable Column Binding on Data List & Item Grid: Columns in Card Layout Style (Data List, Item Grid, and Change Widget Property actions) now supports clicking Use Var or picking "Use Variable / Write Expression…", so players can switch the live column count (1–6) directly from a Dropdown widget or variable.',
      'Separated Screen Resolution & Screen Scaling: inside Reading, Auto-Play & Accessibility (both embedded controls and the top-bar Settings menu) and Default Player Settings, Screen Resolution now focuses strictly on 540p, 720p, 1080p, and 2K (adapting automatically for Landscape and Portrait), while Fit Window, Fill (Full Screen), Stretch (Scale to Fill), and Exact Virtual Scale live in their own Screen Scaling selector.',
    ],
    highlightsId: [
      'Pilih Variable pada Column Data List & Item Grid: pengaturan Columns pada Card Layout Style (Data List, Item Grid, dan Event Change Widget Property) kini mendukung Use Var atau ekspresi variable (mis. {{variables.listColumns}}) sehingga pemain bisa memilih jumlah kolom (1–6) langsung dari Dropdown.',
      'Pemisahan Screen Resolution & Screen Scaling: pada menu Reading, Auto-Play & Accessibility (widget maupun tombol Aa) serta Default Player Settings, Screen Resolution kini khusus menampilkan pilihan 540p, 720p, 1080p, dan 2K (otomatis menyesuaikan Portrait/Landscape), sedangkan Fit Window, Fill (Full Screen), Stretch, dan Exact Virtual Scale dipisah ke dropdown Screen Scaling tersendiri.',
    ],
  },
  {
    version: '2.51.0',
    shortVersion: 'v2.51',
    title: 'Scrollable Fill (Full Screen) Mode for Portrait 540x960 & itch.io Iframes',
    titleId: 'Perbaikan Scroll Layar Mode Fill (Full Screen) di Portrait 540x960 & itch.io',
    highlights: [
      'Fixed Fill Mode Scroll Lock on itch.io: in Fill (Full Screen) mode, the outer page now stays locked to 100% height while #stage-frame stays height-bounded (`height: 100%; max-height: 100%; min-height: 0; overflow-y: auto`), so portrait 540x960 and landscape games scroll smoothly inside itch.io iframes (`scrolling="no"`), mobile touch browsers, and fullscreen overlays—even when switching dynamically from Fit Window to Fill in the Reading Menu.',
    ],
    highlightsId: [
      'Perbaikan Scroll Mode Fill (Full Screen) di itch.io: pada mode Fill, container layar kini mengunci tinggi 100% pada viewport sementara area stage tetap memiliki batas tinggi (`height: 100%; overflow-y: auto`), sehingga game portrait 540x960 maupun landscape tetap bisa di-scroll dengan lancar di dalam iframe itch.io, browser HP, dan mode layar penuh—termasuk saat mengganti dari Fit Window ke Fill langsung dari menu Reading.',
    ],
  },
  {
    version: '2.50.0',
    shortVersion: 'v2.50',
    title: 'Universal Word Wrap Option for Panel, Text & All Widgets',
    titleId: 'Opsi Word Wrap Universal untuk Panel, Text & Semua Widget',
    highlights: [
      'Word Wrap Control & Container Inheritance: added a Word Wrap selector (Default, Word Wrap Multi-line, Break Long Words Anywhere, Single Line / Ellipsis) in the Widget Inspector. Setting Word Wrap on a Panel, VBox, HBox, Grid, Scroll Box, Tabs, Modal, or Banner automatically cascades to all child widgets inside unless overridden individually.',
      'Consistent Preview, Runtime & HTML5 Export: works cleanly across Text, Buttons, Stat Counters, Dialogue Boxes, Choice Menus, Checkboxes, Radios, Select triggers, Item Grids, Data Lists (including auto-fit cards), and Data Tables in both live preview and standalone itch.io HTML5 exports.',
    ],
    highlightsId: [
      'Kontrol Word Wrap & Pewarisan Container: menambahkan opsi Word Wrap (Default, Word Wrap Multi-line, Potong Kata Panjang, Satu Baris / Ellipsis) di Widget Inspector. Mengatur Word Wrap pada Panel, VBox, HBox, Grid, Scroll Box, Tabs, Modal, atau Banner otomatis berlaku ke semua widget teks di dalamnya kecuali diatur ulang per widget.',
      'Konsisten di Canvas, Playtest & Ekspor HTML5: berfungsi rapi untuk Text, Button, Stat Counter, Dialogue Box, Choice Menu, Checkbox, Radio, Select, Item Grid, Data List (termasuk teks auto-fit kartu), dan Data Table di editor maupun ekspor game HTML5.',
    ],
  },
  {
    version: '2.49.0',
    shortVersion: 'v2.49',
    title: 'Scroll-Preserving File Upload Fix in Arrays, Dictionaries & Editor',
    titleId: 'Perbaikan Scroll Melompat ke Bawah Saat Klik Upload Foto di Arrays',
    highlights: [
      'Fixed Upload Scroll Jump: replaced off-screen sr-only <input type="file"> wrappers inside scrollable containers with scroll-safe native <button> + hidden file input triggers (plus scroll position preservation after image loading), so clicking Upload on photo fields in Arrays, Dictionaries, Variables, and Scene Inspector keeps your exact scroll position.',
    ],
    highlightsId: [
      'Perbaikan Scroll Melompat ke Bawah saat Upload Foto: mengganti pemicu file upload sr-only di dalam panel scroll dengan tombol upload yang aman serta menjaga posisi scroll saat memuat gambar, sehingga mengklik Upload pada field photo/banner di Arrays, Dictionaries, Variables, maupun Inspector tidak lagi membuat layar melompat ke paling bawah.',
    ],
  },
  {
    version: '2.48.0',
    shortVersion: 'v2.48',
    title: 'One-Click Clear Photo & None Option Across Data, Inspector & Dialogue',
    titleId: 'Tombol Hapus/Kosongkan Foto di Arrays, Data & Widget Inspector',
    highlights: [
      'Easy Photo Removal Everywhere: added a one-click Clear Photo button and "None (No Image)" option inside Array cells, Dictionaries, Variables, Scene Inspector (Image, Banner, Image Map, Button Custom Icon), and Dialogue Speaker Portraits—making it effortless to remove or reset uploaded images without deleting rows.',
    ],
    highlightsId: [
      'Hapus Foto Lebih Mudah di Mana Saja: menambahkan tombol Clear / Hapus Foto serta opsi "None (No Image)" pada sel Arrays, Dictionaries, Variables, Widget Inspector (Image, Banner, Image Map, Custom Icon Button), dan Speaker Portrait di Dialogue—sehingga foto yang sudah di-upload dapat langsung dihapus tanpa harus menghapus baris data.',
    ],
  },
  {
    version: '2.47.0',
    shortVersion: 'v2.47',
    title: 'Extra Large (XL) Button Size Option',
    titleId: 'Opsi Ukuran Extra Large (XL) untuk Tombol',
    highlights: [
      'Extra Large (XL) Button Size: added an Extra Large (XL) preset to the Button Size selector—delivering bolder hero CTA padding and larger typography (plus matched icon-only sizing and relative hover scaling) across Canvas, Playtest, and HTML5 exports.',
    ],
    highlightsId: [
      'Ukuran Tombol Extra Large (XL): menambahkan pilihan Extra Large (XL) pada pengaturan Button Size—memberikan ukuran tombol, padding, serta teks lebih besar (termasuk tombol khusus ikon dan skala hover) di editor Canvas, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.46.0',
    shortVersion: 'v2.46',
    title: 'Vertical Orientation & Width Control for Spacer / Divider',
    titleId: 'Opsi Vertical & Pengaturan Lebar untuk Spacer / Divider',
    highlights: [
      'Vertical Spacer / Divider: added an Orientation toggle (Horizontal | Vertical) and Width (px) setting to Spacer / Divider—making it easy to add side-to-side horizontal spacing or a crisp vertical hairline divider between widgets inside HBox across Canvas, Playtest, and HTML5 exports.',
    ],
    highlightsId: [
      'Spacer / Divider Vertikal: menambahkan pilihan Orientation (Horizontal | Vertical) dan pengaturan Width (px) pada widget Spacer / Divider—memudahkan menambah jarak ruang ke samping ataupun garis pemisah vertikal di antara widget dalam HBox di Canvas, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.45.0',
    shortVersion: 'v2.45',
    title: 'Grouped Right-Aligned Widgets Inside HBox (No Mid-Row Gap)',
    titleId: 'Rapatkan Beberapa Widget Rata Kanan di Dalam HBox',
    highlights: [
      'Grouped Right-Aligned HBox Children: when multiple right-aligned widgets (such as a Stat Counter and a Dropdown) share an HBox, only the first right-aligned widget pushes from the left—keeping all right-aligned widgets neatly grouped side-by-side on the right edge instead of drifting to the center.',
    ],
    highlightsId: [
      'Widget Rata Kanan Menempel di HBox: saat ada beberapa widget rata kanan di satu HBox (misalnya Stat Counter dan Dropdown), spasi otomatis hanya diterapkan pada widget rata kanan pertama sehingga semua widget rata kanan menempel rapi berdampingan di sisi kanan, bukan terdampar di tengah.',
    ],
  },
  {
    version: '2.44.0',
    shortVersion: 'v2.44',
    title: 'Stat Counter Align & HBox Right/Center Positioning Fix',
    titleId: 'Pengaturan Stat Counter Align & Perbaikan Posisi Kanan/Tengah di Dalam HBox',
    highlights: [
      'Stat Counter Align (Left / Center / Right): added a dedicated Stat Counter Align selector in Metric Counter and fixed Stat Counter positioning inside HBox containers (via both Stat Counter Align and Text Align fallback) across Canvas, Playtest, and HTML5 exports.',
    ],
    highlightsId: [
      'Stat Counter Align (Kiri / Tengah / Kanan): menambahkan pemilih Stat Counter Align khusus di panel Metric Counter dan memperbaiki posisi Stat Counter di dalam HBox (termasuk fallback Text Align Right/Center) di Canvas, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.43.0',
    shortVersion: 'v2.43',
    title: 'Complete Stat Counter Underlay Removal Toggle',
    titleId: 'Opsi Hapus Total Underlay Stat Counter',
    highlights: [
      'Hide Underlay Completely: added a "Show Underlay (Background & Border)" toggle in the Metric Counter Inspector—unchecking removes the Stat Counter background, border, shadow, glass frost, and card padding completely across Canvas, Playtest, and HTML5 exports.',
    ],
    highlightsId: [
      'Hapus Underlay Stat Counter Sepenuhnya: menambahkan toggle "Show Underlay (Background & Border)" di panel Metric Counter—bila dimatikan, kotak kartu, latar belakang, border, shadow, maupun padding Stat Counter dihilangkan total sehingga tampil sebagai teks angka murni tanpa bingkai di Canvas, Playtest, dan Export HTML5.',
    ],
  },
  {
    version: '2.42.0',
    shortVersion: 'v2.42',
    title: 'Stat Counter Underlay Transparency Control',
    titleId: 'Pengaturan Transparansi Underlay Stat Counter',
    highlights: [
      'Stat Counter Underlay Opacity Slider: added an Underlay Opacity (0–100%) slider directly in the Metric Counter Inspector—fading only the Stat Counter background/underlay across Canvas, Playtest, and HTML5 exports while keeping numbers, labels, and subtext 100% crisp.',
    ],
    highlightsId: [
      'Slider Transparansi Underlay Stat Counter: menambahkan pengaturan Underlay Opacity (0–100%) di panel Metric Counter untuk mengatur transparansi latar belakang Stat Counter di Canvas, Playtest, dan Export HTML5—hingga transparan penuh (0%) tanpa memudarkan angka atau teks.',
    ],
  },
  {
    version: '2.41.0',
    shortVersion: 'v2.41',
    title: 'Hideable Stat Counter Label/Subtext & Event Sheet Load Game Actions',
    titleId: 'Sembunyikan Label/Subtext Stat Counter & Action Load Game di Event Sheet',
    highlights: [
      'Stat Counter Visibility Controls: added "Show Metric Label" and "Show Subtext (Live Balance)" toggles (plus an editable Subtext input and blank-to-hide behavior) across the Inspector, Canvas preview, Playtest, and HTML5 export.',
      'Event Sheet Load Game Actions: added "Load Game from Slot" (Slots 1–6) and "Load Auto-Save Game (Silent Slot)" actions with optional post-load scene routing directly alongside Save Game actions.',
    ],
    highlightsId: [
      'Sembunyikan Label & Teks "Live Balance" di Stat Counter: menambah toggle "Show Metric Label" dan "Show Subtext (Live Balance)" serta kolom edit Subtext (mengosongkan atau mematikan centang akan menyembunyikannya sepenuhnya di Canvas, Playtest, dan Export HTML5).',
      'Action Load Game di Event Sheet: menambahkan action "Load Game from Slot" (Slot 1–6) dan "Load Auto-Save Game (Silent Slot)" lengkap dengan opsi pindah scene setelah load langsung di bawah action Save Game.',
    ],
  },
  {
    version: '2.40.0',
    shortVersion: 'v2.40',
    title: 'Removed 6 Legacy Themes Completely (9 Curated Themes Remaining)',
    titleId: 'Hapus Total 6 Theme Lama (Tersisa 9 Theme Pilihan)',
    highlights: [
      'Permanent Theme Cleanup: completely removed Neon Cyan, Forest Emerald, Deep Ocean, Velvet Noir & Gold, Amber Sunset, and Sakura Bloom from Systems, Multiple In-Game Color Themes, Event Sheet actions, Starter Templates, Studio UI Theme switcher, and HTML5 exports.',
    ],
    highlightsId: [
      'Pembersihan Theme Permanen: menghapus sepenuhnya Neon Cyan, Forest Emerald, Deep Ocean, Velvet Noir & Gold, Amber Sunset, dan Sakura Bloom dari tab Systems, Multiple In-Game Color Themes, Event Sheet, Starter Template, tema Studio, hingga hasil export HTML5—kini tersisa 9 theme inti yang bersih.',
    ],
  },
  {
    version: '2.39.0',
    shortVersion: 'v2.39',
    title: 'Show All 15 Built-In Theme Presets in Systems',
    titleId: 'Tampilkan Seluruh 15 Preset Theme di Tab Systems',
    highlights: [
      'All 15 Color Themes Visible in Systems: added Neon Cyan, Forest Emerald, and Deep Ocean directly to the Game Theme & Visual Palette Customizer preset bar so all 15 built-in themes match Multiple In-Game Color Themes.',
    ],
    highlightsId: [
      'Seluruh 15 Theme Bawaan Muncul di Systems: menambahkan tombol preset Neon Cyan, Forest Emerald, dan Deep Ocean ke deretan Game Theme & Visual Palette Customizer sehingga cocok dengan daftar 15 theme di Multiple In-Game Color Themes.',
    ],
  },
  {
    version: '2.38.0',
    shortVersion: 'v2.38',
    title: 'One-Click Add All 15 Themes & Selective Theme Picker',
    titleId: 'Tombol Tambah Semua 15 Theme Sekaligus & Pilihan Theme Satuan',
    highlights: [
      'Add All 15 Themes in One Click: added an "Add All 15 Themes" button under Multiple In-Game Color Themes (only ~3 KB raw / ~0.6 KB zipped) without overwriting your custom themes.',
      'Selective Multi-Theme Picker: added a "Pick Specific Themes" grid so you can toggle just the exact themes you want on or off individually, plus Clear All.',
    ],
    highlightsId: [
      'Tambah Semua 15 Theme Sekaligus: tombol "+ Add All 15 Themes" di bagian Multiple In-Game Color Themes menambah seluruh theme bawaan dalam 1 klik (hanya ~3 KB / ~0,6 KB saat ZIP) tanpa menimpa theme custom Anda.',
      'Pilih Theme Tertentu Secara Bebas: tersedia panel "Pick Specific Themes" agar Anda tetap bisa mencentang/memilih beberapa theme tertentu saja sesuai keinginan, lengkap dengan tombol Clear All.',
    ],
  },
  {
    version: '2.37.0',
    shortVersion: 'v2.37',
    title: 'Scroll Box 1100px Max Height & Custom Max Width',
    titleId: 'Batas Max Height Scroll Box 1100px & Opsi Max Width',
    highlights: [
      'Higher Scroll Box Max Height Limit: raised the Scroll Box Max Height ceiling from 800 px to 1100 px across the Widget Inspector, Canvas preview, Playtest, and HTML5 export.',
      'New Scroll Box Max Width Option: added an optional Max Width (120–2400 px, or blank for 100% Auto) setting for both Vertical and Horizontal Scroll Boxes.',
    ],
    highlightsId: [
      'Batas Max Height Scroll Box Lebih Tinggi: menaikkan batas maksimal Max Height pada Scroll Box dari 800 px menjadi 1100 px di Inspector, Canvas, Playtest, dan hasil export HTML5.',
      'Opsi Max Width Baru pada Scroll Box: menambahkan pengaturan Max Width opsional (120–2400 px, atau kosongkan untuk 100% Auto) baik untuk Scroll Box Vertikal maupun Horizontal.',
    ],
  },
  {
    version: '2.36.0',
    shortVersion: 'v2.36',
    title: 'Mobile UI & Font Zoom Slider + Variable Card Layout Style',
    titleId: 'Slider Mobile UI & Font Zoom + Opsi Variable untuk Card Layout Style',
    highlights: [
      'Mobile Screen UI & Font Zoom Slider: replaced fixed preset cards in Projects & Export and in-game Reading Controls with a smooth 1.00×–2.50× slider (step 0.05×) plus Reset to Auto so you can fine-tune mobile button and text size freely.',
      'Variable Card Layout Style: Card Layout Style on Data List, Item Grid, and Event Sheet actions now lets you write or insert a variable expression (e.g. {{variables.cardStyle}}) so Dropdowns and Buttons can switch card layouts live.',
    ],
    highlightsId: [
      'Slider Mobile Screen UI & Font Zoom: mengganti pilihan preset tetap di Projects & Export serta menu Reading Controls (Aa) dalam game menjadi slider halus 1.00×–2.50× (langkah 0.05×) lengkap dengan tombol Reset ke Auto.',
      'Card Layout Style dengan Variable: pilihan Card Layout Style pada Data List, Item Grid, dan aksi Event Sheet kini mendukung input variable (mis. {{variables.cardStyle}}) agar style kartu bisa diganti otomatis lewat Dropdown atau Tombol.',
    ],
  },
  {
    version: '2.35.0',
    shortVersion: 'v2.35',
    title: 'Slim Edge Scrollbar, HBox-Aligned Compact Dropdown & Themed Landscape Choice Popup',
    titleId: 'Scrollbar Ramping Bebas Tutup Teks, Align Dropdown Sesuai HBox & Popup Pilihan Mengikuti Tema + Landscape',
    highlights: [
      'Slim Non-Overlapping Scrollbar: shrunk the custom mobile scrollbar pill to an ultra-slim 4 px translucent edge track so it never covers scene text or table scores.',
      'HBox Dropdown Alignment Fix: Dropdown widgets inside HBox containers now stay compact and obey HBox Horizontal Justify / Align on mobile instead of stretching full-width.',
      'Themed Landscape Dropdown Popup: replaced OS-native portrait <select> pickers with a custom theme-matched dropdown menu (using your active theme colors, borders, radius, and font) that opens in Landscape on rotated mobile devices.',
    ],
    highlightsId: [
      'Scrollbar Lebih Ramping & Rapi: memperkecil scrollbar mobile menjadi garis tipis transparan di tepi luar layar agar tidak lagi menutupi teks maupun angka di tabel.',
      'Perbaikan Lebar & Posisi Dropdown di HBox Mobile: widget Dropdown di dalam HBox kini tidak lagi melebar full width di HP dan tetap mengikuti pengaturan align/justify dari HBox seperti di desktop & Playtest.',
      'Popup Pilihan Dropdown Mengikuti Tema & Tampil Landscape: mengganti picker bawaan browser yang portrait dengan popup pilihan custom yang tampil Landscape di HP serta mengikuti warna tema, radius, dan font game Anda.',
    ],
  },
  {
    version: '2.34.0',
    shortVersion: 'v2.34',
    title: 'Readable Mobile UI & Font Zoom + Smooth Rotated Touch Scrolling & Draggable Scrollbar',
    titleId: 'Perbesaran Teks/Tombol di HP (Mobile UI Zoom) + Scrollbar & Geser Sentuh Landscape yang Lancar',
    highlights: [
      'Mobile Screen UI & Font Zoom: new Auto / 1.35× / 1.65× / 2.0× boost in Projects & Export (and in-game Reading Controls) automatically enlarges fonts, buttons, dropdowns, and widgets on mobile phones while keeping 16:9 desktop layouts sharp and intact.',
      'Direct File Manager Scrollbar & Touch Swipe Fix: fixed stage positioning and added smooth 1-finger touch-swipe scrolling (with momentum) plus a large, directly draggable scrollbar thumb when playing exported index.html files directly on mobile browsers.',
    ],
    highlightsId: [
      'Mobile Screen UI & Font Zoom: opsi Auto / 1.35× / 1.65× / 2.0× di Projects & Export (dan pengaturan Aa dalam game) memperbesar ukuran font, tombol, dan widget saat dibuka di HP agar nyaman dibaca dan ditekan.',
      'Perbaikan Scroll & Scrollbar di HP (Buka Langsung dari File Manager): memperbaiki posisi kanvas terputar 90° serta menambahkan scroll sentuh 1 jari yang mulus dan scrollbar interaktif yang bisa langsung digeser saat memainkan file index.html langsung tanpa itch.io.',
    ],
  },
  {
    version: '2.33.0',
    shortVersion: 'v2.33',
    title: 'Exact Virtual Scale (1920×1080 Fit), Mobile Auto-Rotate Landscape & Larger Table Thumbnails',
    titleId: 'Exact Scale (Pas 1920×1080 di HP), Auto-Rotate 90° Landscape & Thumbnail Tabel Lebih Besar',
    highlights: [
      'Exact Scale (Keep Ratio): new Screen Display & Scaling Mode in Projects & Export scales your full 1920×1080 desktop layout proportionally to fit any mobile or desktop screen with identical widget sizing and zero scrolling.',
      'Mobile Browser Orientation (Direct index.html Export): added Auto-Rotate 90° (Landscape) and Rotate Device Prompt modes so standalone index.html exports open sideways in Landscape on mobile browsers without needing itch.io.',
      'Data Table: slightly enlarged row photo thumbnails across Canvas, Playtest, and HTML5 exports (Portrait 42×56 px, Landscape 64×40 px, Square 48×48 px) for clearer character portraits.',
    ],
    highlightsId: [
      'Exact Scale (Keep Ratio): mode baru di Projects & Export agar tampilan game 1920×1080 diperkecil secara proporsional pas di layar HP maupun desktop dengan tata letak persis sama dan bebas scroll.',
      'Mobile Browser Orientation (Export index.html Langsung): tambah pilihan Auto-Rotate 90° (Landscape) dan Rotate Device Prompt supaya file index.html yang dibuka langsung di browser HP tetap tampil Landscape tanpa perlu itch.io.',
      'Data Table: ukuran thumbnail foto pada baris tabel diperbesar sedikit di Canvas, Playtest, maupun HTML5 Export (Portrait 42×56 px, Landscape 64×40 px, Square 48×48 px) agar foto member lebih jelas.',
    ],
  },
  {
    version: '2.32.0',
    shortVersion: 'v2.32',
    title: 'Built-in Min/Max Point Limits, Variable Leaderboard Sort & Auto-Localized Update Popup',
    titleId: 'Batas Min/Max Poin Built-in, Sort Leaderboard via Variable & Popup Update Sesuai Bahasa',
    highlights: [
      'Event Sheet Actions: built-in Min Limit and Max Limit fields added directly to Set Value, Add / Subtract Number, Math Formula, For Each Array Item, and Update Matching Array Items—cap points for variables, dictionaries, and arrays without writing manual formulas.',
      'Leaderboard Sort & Top-N Limit: Sort By Field now accepts variable values (e.g., {{variables.sortBy}}) with an Insert Variable picker so choosing from a Dropdown immediately re-sorts Data Tables, Data Lists, and Item Grids.',
      'Engine Update Popup: automatically matches the active language currently used by the user (English or Bahasa Indonesia).',
    ],
    highlightsId: [
      'Event Sheet Actions: tersedia kolom Min Limit dan Max Limit built-in langsung pada action Set Value, Add / Subtract Number, Math Formula, For Each Array Item, dan Update Matching Array Items untuk membatasi poin variables, dictionaries, dan arrays tanpa rumus manual.',
      'Leaderboard Sort & Top-N Limit: kolom Sort By Field kini mendukung value Variable (misal {{variables.sortBy}}) lengkap dengan tombol Insert Variable sehingga pilihan Dropdown langsung mengurutkan tabel/list secara otomatis.',
      'Popup Info Update Engine: bahasa pada popup konfirmasi update kini otomatis menyesuaikan dengan bahasa yang sedang digunakan oleh user.',
    ],
  },
  {
    version: '2.31.0',
    shortVersion: 'v2.31',
    title: 'Dynamic Variable Sort By Field for Live Leaderboards',
    titleId: 'Dynamic Variable Sort By Field untuk Leaderboard',
    highlights: [
      'Leaderboard Sort & Top-N Limit: Sort By Field supports variable references (such as {{variables.sortBy}} or variables.sortBy) with live preview feedback in the Inspector.',
      'When linked to a Dropdown widget, Data Table, Data List, and Item Grid rankings re-sort automatically across Canvas, Playtest, and standalone HTML5 export.',
    ],
    highlightsId: [
      'Leaderboard Sort & Top-N Limit: kolom Sort By Field mendukung referensi Variable (misal {{variables.sortBy}} atau variables.sortBy) lengkap dengan pratinjau langsung di Inspector.',
      'Jika dihubungkan dengan Dropdown, urutan Data Table, Data List, dan Item Grid langsung berubah otomatis secara live di Canvas, Playtest, dan HTML5 Export.',
    ],
  },
  {
    version: '2.30.0',
    shortVersion: 'v2.30',
    title: 'Data Table Thumbnails, Duplicate Array & Cleaner Workspace',
    titleId: 'Thumbnail Foto Data Table, Duplicate Array & Workspace Lebih Rapi',
    highlights: [
      'Data Table: added photo thumbnail option next to the name column (Portrait, Landscape, Square) plus Rounded Image Corners.',
      'Data & Arrays: added a Duplicate Array button to clone an entire array along with its rows and folder groups in one click.',
      'Workspace: separated Offline Multi-Project Manager & Host on itch.io into a dedicated "Projects & Export" tab, and removed the extra Export itch.io ZIP button from the Visual Layout toolbar.',
      'Home Screen: automatic "What\'s New" confirmation popup after engine updates (showing up to the 3 latest versions).',
    ],
    highlightsId: [
      'Data Table: tambah opsi thumbnail foto di sebelah nama (Portrait, Landscape, Square) lengkap dengan pilihan Rounded Image Corners.',
      'Data & Arrays: tambah tombol Duplicate Array untuk menyalin seluruh array beserta data dan grup barisnya dalam satu klik.',
      'Workspace: pisahkan Offline Multi-Project Manager & Host on itch.io ke tab baru "Projects & Export", serta hilangkan tombol Export itch.io ZIP dari toolbar Visual Layout.',
      'Home Screen: popup konfirmasi info update otomatis muncul setelah update engine (maksimal 3 versi terbaru).',
    ],
  },
  {
    version: '2.29.0',
    shortVersion: 'v2.29',
    title: 'Data Table Column Picker & Leaderboard Score Sync',
    titleId: 'Pemilih Kolom Data Table & Sinkronisasi Skor Leaderboard',
    highlights: [
      'Data Table: pick any array field for each table column (e.g., stageName vs fullName), customize headers, number/currency formatting, and column order.',
      'Leaderboard: score columns automatically sync with the active Sort By field across Canvas, Playtest, and HTML5 Export.',
    ],
    highlightsId: [
      'Data Table: pilih sendiri field array untuk setiap kolom tabel (misal namaPanggung vs namaLengkap), header, format angka/uang, dan urutan kolom.',
      'Leaderboard: kolom score otomatis sinkron dengan field Sort By sehingga nilai skor tampil akurat di Canvas, Playtest, dan HTML5 Export.',
    ],
  },
];

export function getLatestEngineChangelog(
  limit = MAX_UPDATE_POPUP_VERSIONS,
  locale: EngineUiLocale = 'en',
): EngineChangelogEntry[] {
  const safeLimit = Math.max(1, Math.min(MAX_UPDATE_POPUP_VERSIONS, Math.floor(limit)));
  return ENGINE_CHANGELOG.slice(0, safeLimit).map((entry) => ({
    ...entry,
    title: locale === 'id' && entry.titleId ? entry.titleId : entry.title,
    highlights: locale === 'id' && entry.highlightsId ? entry.highlightsId : entry.highlights,
  }));
}

export function shouldShowEngineUpdatePopup(
  currentVersion: string,
  lastSeenVersion: string | null | undefined,
  search = '',
): boolean {
  try {
    const params = new URLSearchParams(search);
    if (params.get('engine_updated') === '1') {
      return true;
    }
  } catch {
    // Ignore malformed query strings
  }
  const normalizedCurrent = currentVersion.trim();
  const normalizedLastSeen = (lastSeenVersion ?? '').trim();
  if (!normalizedCurrent || !normalizedLastSeen) {
    return false;
  }
  return normalizedLastSeen !== normalizedCurrent;
}

export function getCurrentEngineVersion(): EngineVersionManifest {
  const version =
    typeof __OTG_ENGINE_VERSION__ === 'string' && __OTG_ENGINE_VERSION__
      ? __OTG_ENGINE_VERSION__
      : ENGINE_VERSION;
  const buildId =
    typeof __OTG_ENGINE_BUILD_ID__ === 'string' && __OTG_ENGINE_BUILD_ID__
      ? __OTG_ENGINE_BUILD_ID__
      : version;
  const releaseLabel =
    typeof __OTG_ENGINE_RELEASE_LABEL__ === 'string' && __OTG_ENGINE_RELEASE_LABEL__
      ? __OTG_ENGINE_RELEASE_LABEL__
      : ENGINE_RELEASE_LABEL;

  return {
    version,
    buildId,
    releaseLabel,
  };
}
