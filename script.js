// ============================================================
//  SETTINGS
// ============================================================

let use24Hour = false;
let bookmarksData = {};
let workEnd = /^\d\d:\d\d$/.test(localStorage.getItem('workEnd')) ? localStorage.getItem('workEnd') : '17:00';

function setWorkEnd(value) {
  if (!/^\d\d:\d\d$/.test(value)) return;
  workEnd = value;
  localStorage.setItem('workEnd', value);
  updateFlipClock();
}

function loadSettings() {
  const savedFormat    = localStorage.getItem('clockFormat');
  const savedBookmarks = localStorage.getItem('bookmarksData');

  if (savedFormat) {
    use24Hour = savedFormat === '24';
    updateToggleUI();
  }

  if (savedBookmarks) {
    try {
      const parsed = JSON.parse(savedBookmarks);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        bookmarksData = parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved bookmarks:', e);
    }
  }
}

function saveSettings() {
  localStorage.setItem('clockFormat',   use24Hour ? '24' : '12');
  localStorage.setItem('bookmarksData', JSON.stringify(bookmarksData));
}

// Settings ist ein schwebendes Fenster (siehe FLOATING WINDOWS weiter unten)
function openSettings()  { fwToggle('settings'); }
function closeSettings() { fwClose('settings'); }

function toggleClockFormat() {
  use24Hour = !use24Hour;
  updateToggleUI();
  saveSettings();
  updateFlipClock();
}

function updateToggleUI() {
  document.getElementById('clockToggle').classList.toggle('active', use24Hour);
  const we = document.getElementById('workEndInput');
  if (we) we.value = workEnd;
}


// ============================================================
//  SPRACHE / LANGUAGE (de / en)
// ============================================================

const I18N = {
  de: {
    locale: 'de-CH',
    wdShort: ['So','Mo','Di','Mi','Do','Fr','Sa'],
    wdLong:  ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'],
    themeTitle: 'Theme wechseln', settingsTitle: 'Einstellungen',
    games: 'Games', calc: 'Taschenrechner', calcShort: 'Rechner', stopwatch: 'Stoppuhr', words: 'Wortspiele', gravity: 'Schwerkraft',
    motion: 'Bewegung', motionLabel: 'Animationen & Effekte', workEnd: 'Feierabend um',
    pullLabel: 'Cursor-Schwerkraft (Elemente zur Maus ziehen)',
    wThunder: hail => hail ? 'Gewitter mit Hagel' : 'Gewitter', wGust: v => `Windböen bis ${v} km/h`,
    wRain: v => `Starkregen, ${v} mm`, wSnow: v => `Schneefall, ${v} cm`, wFreezingRain: 'Gefrierender Regen – Glatteis',
    wIce: 'Glättegefahr', wHeat: v => `Hitze bis ${v}°C`, wFrost: v => `Strenger Frost, ${v}°C`,
    wSource: 'Aus der Prognose (Open-Meteo) abgeleitet – keine offizielle MeteoSchweiz-Warnung',
    exportBm: 'Bookmarks & Kategorien exportieren',
    importHint: 'Importiert eine exportierte .json-Datei (mit Kategorien und Reihenfolge) oder Lesezeichen aus dem Browser (.html).',
    importInvalid: 'Die Datei enthält keine gültigen Bookmarks.',
    importReplace: (c, n) => `${c} Kategorien mit ${n} Bookmarks gefunden.\n\nOK = bestehende Bookmarks ERSETZEN\nAbbrechen = mit den bestehenden ZUSAMMENFÜHREN`,
    defaultsTitle: 'Standardlayout',
    defaultsHint: 'Speichert Bookmarks, Reihenfolge und Einstellungen als defaults.js. Lege die Datei in den Startseiten-Ordner – dann sieht die Seite in jedem neuen Browser so aus. Notizen und Aufgaben werden nicht exportiert.',
    saveDefaults: 'Aktuelles Layout als Standard speichern', resetDefaults: 'Auf Standard zurücksetzen',
    defaultsSaved: 'defaults.js wurde heruntergeladen. Verschiebe die Datei aus „Downloads“ in den Startseiten-Ordner (neben index.html).',
    confirmReset: 'Bookmarks, Reihenfolge und Einstellungen auf das Standardlayout zurücksetzen? Notizen und Aufgaben bleiben erhalten.',
    linkStatusLabel: 'Status-Ampel bei Bookmarks', stUp: ms => `erreichbar · ${ms} ms`,
    stDown: 'nicht erreichbar (oder Zertifikat ungültig)',
    grMorning: 'Guten Morgen', grDay: 'Guten Tag', grEvening: 'Guten Abend', grNight: 'Gute Nacht',
    grWorkIn: d => `Feierabend in ${d}`, grWeekendIn: d => `Wochenende in ${d}`,
    grAfterWork: 'Schönen Feierabend', grWeekend: 'Schönes Wochenende', grHoliday: 'Schöne Ferien 🌴',
    minimize: 'Minimieren', maximize: 'Maximieren', close: 'Schliessen',
    bmSearch: 'Bookmarks durchsuchen…', loading: 'Lädt…', notes: 'Notizen…',
    tasks: 'Aufgaben', taskInput: 'Neue Aufgabe…', newQuote: 'Neues Sprichwort',
    clockFormat: 'Uhrzeitformat', hour24: '24-Stunden-Format', language: 'Sprache',
    manageBm: 'Bookmarks verwalten', importBm: 'Bookmarks importieren', addCategory: '+ Kategorie hinzufügen',
    edit: 'Bearbeiten', delete: 'Löschen', addBm: 'Hinzufügen', bmName: 'Name',
    promptBmName: 'Bookmark-Name:', promptBmUrl: 'Bookmark-URL:',
    promptCatName: 'Neuer Kategoriename:', promptNewCat: 'Kategoriename (Emoji optional):',
    confirmDelCat: c => `"${c}" und alle Bookmarks darin löschen?`,
    nameExists: 'Name existiert bereits!',
    weatherToday: 'Wetter heute', weatherNA: 'Wetter nicht verfügbar',
    today: 'Heute', tomorrow: 'Morgen', rain: 'Regen', noRain: 'kein Regen',
    noHolidays: 'Keine Feiertage', kw: 'KW',
    inDays: (n, d) => `${n} in ${d} Tagen`,
    busNow: 'jetzt', busNone: 'Keine weiteren Abfahrten',
    busLive: 'Echtzeit (transport.opendata.ch)', busSchedule: 'Fahrplan (offline)', busPlatform: 'Kante',
    swStart: 'Start', swStop: 'Stop', swResume: 'Weiter', swLap: 'Runde', swReset: 'Reset',
    swHint: 'Leertaste = Start/Stop · L = Runde · R = Reset',
    search: 'Suchen… Enter = öffnen · Esc = schliessen',
  },
  en: {
    locale: 'en-US',
    wdShort: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
    wdLong:  ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    themeTitle: 'Change theme', settingsTitle: 'Settings',
    games: 'Games', calc: 'Calculator', calcShort: 'Calculator', stopwatch: 'Stopwatch', words: 'Word games', gravity: 'Gravity',
    motion: 'Motion', motionLabel: 'Animations & effects', workEnd: 'Work ends at',
    pullLabel: 'Cursor gravity (pull elements to the mouse)',
    wThunder: hail => hail ? 'Thunderstorm with hail' : 'Thunderstorm', wGust: v => `Wind gusts up to ${v} km/h`,
    wRain: v => `Heavy rain, ${v} mm`, wSnow: v => `Snowfall, ${v} cm`, wFreezingRain: 'Freezing rain – black ice',
    wIce: 'Risk of ice', wHeat: v => `Heat up to ${v}°C`, wFrost: v => `Severe frost, ${v}°C`,
    wSource: 'Derived from the forecast (Open-Meteo) – not an official MeteoSwiss warning',
    exportBm: 'Export bookmarks & categories',
    importHint: 'Imports an exported .json file (with categories and order) or bookmarks from a browser (.html).',
    importInvalid: 'The file contains no valid bookmarks.',
    importReplace: (c, n) => `Found ${c} categories with ${n} bookmarks.\n\nOK = REPLACE the existing bookmarks\nCancel = MERGE with the existing ones`,
    defaultsTitle: 'Default layout',
    defaultsHint: 'Saves bookmarks, order and settings as defaults.js. Put the file into the startpage folder – then the page looks like this in every new browser. Notes and tasks are not exported.',
    saveDefaults: 'Save current layout as default', resetDefaults: 'Reset to default',
    defaultsSaved: 'defaults.js was downloaded. Move it from "Downloads" into the startpage folder (next to index.html).',
    confirmReset: 'Reset bookmarks, order and settings to the default layout? Notes and tasks are kept.',
    linkStatusLabel: 'Status lights on bookmarks', stUp: ms => `reachable · ${ms} ms`,
    stDown: 'unreachable (or invalid certificate)',
    grMorning: 'Good morning', grDay: 'Good afternoon', grEvening: 'Good evening', grNight: 'Good night',
    grWorkIn: d => `Home time in ${d}`, grWeekendIn: d => `Weekend in ${d}`,
    grAfterWork: 'Enjoy your evening', grWeekend: 'Have a nice weekend', grHoliday: 'Enjoy your holidays 🌴',
    minimize: 'Minimize', maximize: 'Maximize', close: 'Close',
    bmSearch: 'Search bookmarks…', loading: 'Loading…', notes: 'Notes…',
    tasks: 'Tasks', taskInput: 'Add a new task…', newQuote: 'New proverb',
    clockFormat: 'Clock format', hour24: '24-hour format', language: 'Language',
    manageBm: 'Manage bookmarks', importBm: 'Import bookmarks', addCategory: '+ Add category',
    edit: 'Edit', delete: 'Delete', addBm: 'Add bookmark', bmName: 'Bookmark name',
    promptBmName: 'Bookmark name:', promptBmUrl: 'Bookmark URL:',
    promptCatName: 'New category name:', promptNewCat: 'Category name (emoji optional):',
    confirmDelCat: c => `Delete "${c}" and all its bookmarks?`,
    nameExists: 'Name already exists!',
    weatherToday: 'Weather today', weatherNA: 'Weather unavailable',
    today: 'Today', tomorrow: 'Tomorrow', rain: 'Rain', noRain: 'no rain',
    noHolidays: 'No holidays', kw: 'CW',
    inDays: (n, d) => `${n} in ${d} days`,
    busNow: 'now', busNone: 'No more departures',
    busLive: 'Live (transport.opendata.ch)', busSchedule: 'Timetable (offline)', busPlatform: 'Platform',
    swStart: 'Start', swStop: 'Stop', swResume: 'Resume', swLap: 'Lap', swReset: 'Reset',
    swHint: 'Space = start/stop · L = lap · R = reset',
    search: 'Search… Enter = open · Esc = close',
  },
};

let lang = localStorage.getItem('lang') === 'en' ? 'en' : 'de';
function t(key) { return I18N[lang][key]; }

// Statische Texte im HTML: data-i18n (Text), data-i18n-ph (Placeholder), data-i18n-title (Tooltip)
function applyStaticI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('.gwc-min').forEach(b => b.title = t('minimize'));
  document.querySelectorAll('.gwc-max').forEach(b => b.title = t('maximize'));
  document.querySelectorAll('.gwc-close').forEach(b => b.title = t('close'));
  const wd = document.querySelectorAll('.calendar-weekdays > div');
  wd.forEach((el, i) => { el.textContent = t('wdShort')[(i + 1) % 7]; });   // Montag zuerst
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
}

function setLanguage(l) {
  if (!I18N[l] || l === lang) return;
  lang = l;
  localStorage.setItem('lang', lang);
  applyStaticI18n();
  updateFlipClock();
  renderCalendar();
  initBus();
  initWeatherWeek();
  renderBookmarkSettings();
  swRenderControls();
  applyLinkStatus();
  if (fwIsOpen('weather')) loadWeatherDetail(_weatherDayIndex);
}

// Fenster/Overlay stehen im HTML nach dem <script>-Tag → nochmals anwenden, sobald alles geparst ist
document.addEventListener('DOMContentLoaded', applyStaticI18n);


// ============================================================
//  LADE-INTRO — Overlay mit Ring, Uhrzeit und echtem Fortschritt
//  (Bilder, Wetter, Bus). Mind. 0.9 s sichtbar, spätestens nach 2.5 s weg.
//  Danach startet das gestaffelte Einblenden der Widgets (playEntrance).
// ============================================================
const INTRO_MIN = 900, INTRO_MAX = 2500;
const intro = { el: document.getElementById('intro'), steps: ['images', 'weather', 'bus'], pending: null, start: performance.now(), done: false };
intro.pending = new Set(intro.steps);

function introDone(step) {
  if (intro.done || !intro.pending.delete(step)) return;
  const fill = document.getElementById('introBarFill');
  if (fill) fill.style.width = ((intro.steps.length - intro.pending.size) / intro.steps.length * 100) + '%';
  if (intro.pending.size === 0) introFinish();
}

function introFinish() {
  if (intro.done) return;
  intro.done = true;
  const el = intro.el;
  const fill = document.getElementById('introBarFill');
  if (fill) fill.style.width = '100%';
  setTimeout(() => {
    el.classList.add('intro-out');
    playEntrance();
    setTimeout(() => el.remove(), 700);
  }, Math.max(0, INTRO_MIN - (performance.now() - intro.start)));
}

(function () {
  if (!intro.el || document.documentElement.classList.contains('no-intro')) {
    intro.done = true;
    intro.el?.remove();
    return;
  }
  const now = new Date();
  document.getElementById('introTime').textContent =
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  window.addEventListener('load', () => introDone('images'));
  setTimeout(introFinish, INTRO_MAX);
})();


// ============================================================
//  BOOKMARK SETTINGS (modal)
// ============================================================

function renderBookmarkSettings() {
  const container = document.getElementById('bookmarkSettings');
  container.innerHTML = '';

  for (const category in bookmarksData) {
    const id = btoa(encodeURIComponent(category)).replace(/=/g, '');

    const wrap = document.createElement('div');
    wrap.className = 'bookmark-category';

    const header = document.createElement('div');
    header.className = 'category-header';
    // textContent statt innerHTML: Namen können aus importierten Dateien stammen
    const catName = document.createElement('span');
    catName.className = 'category-name';
    catName.textContent = category;
    header.appendChild(catName);

    const actions = document.createElement('div');
    actions.className = 'category-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit-category';
    editBtn.textContent = t('edit');
    editBtn.onclick = () => editCategory(category);

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete-category';
    delBtn.textContent = t('delete');
    delBtn.onclick = () => deleteCategory(category);

    actions.append(editBtn, delBtn);
    header.appendChild(actions);

    const list = document.createElement('div');
    list.className = 'bookmark-list';
    list.id = `list-${id}`;

    bookmarksData[category].forEach((bm, i) => {
      const item = document.createElement('div');
      item.className = 'bookmark-item';
      item.innerHTML = `
        <div class="bookmark-info">
          <div class="bookmark-name"></div>
          <div class="bookmark-url"></div>
        </div>`;
      item.querySelector('.bookmark-name').textContent = bm.name;
      item.querySelector('.bookmark-url').textContent  = bm.url;

      const ia = document.createElement('div');
      ia.className = 'bookmark-actions';

      const eb = document.createElement('button');
      eb.className = 'btn-edit-bookmark';
      eb.textContent = t('edit');
      eb.onclick = () => editBookmark(category, i);

      const db = document.createElement('button');
      db.className = 'btn-delete-bookmark';
      db.textContent = '×';
      db.onclick = () => deleteBookmark(category, i);

      ia.append(eb, db);
      item.appendChild(ia);
      list.appendChild(item);
    });

    const form = document.createElement('div');
    form.className = 'add-bookmark-form';

    const nameIn = document.createElement('input');
    nameIn.type = 'text';
    nameIn.placeholder = t('bmName');
    nameIn.id = `name-${id}`;

    const urlIn = document.createElement('input');
    urlIn.type = 'text';
    urlIn.placeholder = 'URL';
    urlIn.id = `url-${id}`;

    const addBtn = document.createElement('button');
    addBtn.textContent = t('addBm');
    addBtn.onclick = () => addBookmark(category, id);

    form.append(nameIn, urlIn, addBtn);
    wrap.append(header, list, form);
    container.appendChild(wrap);
  }
}

function addBookmark(category, id) {
  const name = document.getElementById(`name-${id}`).value.trim();
  const url  = document.getElementById(`url-${id}`).value.trim();
  if (!name || !url) return;
  bookmarksData[category].push({ name, url });
  document.getElementById(`name-${id}`).value = '';
  document.getElementById(`url-${id}`).value  = '';
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}

function deleteBookmark(category, index) {
  bookmarksData[category].splice(index, 1);
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}

function editBookmark(category, index) {
  const bm      = bookmarksData[category][index];
  const newName = prompt(t('promptBmName'), bm.name);
  if (!newName?.trim()) return;
  const newUrl  = prompt(t('promptBmUrl'), bm.url);
  if (!newUrl?.trim()) return;
  bookmarksData[category][index] = { name: newName.trim(), url: newUrl.trim() };
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}

function deleteCategory(category) {
  if (!confirm(t('confirmDelCat')(category))) return;
  delete bookmarksData[category];
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}

function editCategory(oldName) {
  const newName = prompt(t('promptCatName'), oldName);
  if (!newName?.trim() || newName === oldName) return;
  if (bookmarksData[newName]) { alert(t('nameExists')); return; }
  const updated = {};
  for (const key in bookmarksData) {
    updated[key === oldName ? newName : key] = bookmarksData[key];
  }
  bookmarksData = updated;
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}

function addCategory() {
  const name = prompt(t('promptNewCat'));
  if (!name?.trim()) return;
  if (bookmarksData[name]) { alert(t('nameExists')); return; }
  bookmarksData[name] = [];
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}


// ============================================================
//  BOOKMARK IMPORT
// ============================================================

function importBookmarksFromFile() {
  const input = document.getElementById('bookmarkImportFile');
  const file  = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || '');
    input.value = '';
    // Eigene JSON-Exportdatei (exakt: Kategorien + Reihenfolge) oder Browser-Lesezeichen (HTML)
    if (/^\s*\{/.test(text)) { importBookmarksJSON(text); return; }
    const parsed = sanitizeBookmarks(parseNetscapeBookmarks(text));
    mergeBookmarks(parsed, Object.keys(parsed));
    saveSettings();
    renderBookmarkSettings();
    renderBookmarks();
  };
  reader.readAsText(file);
}

// Nur Strings, nur ungefährliche Links (kein javascript:/data:), leere Kategorien raus
function sanitizeBookmarks(data) {
  const out = {};
  if (!data || typeof data !== 'object' || Array.isArray(data)) return out;
  for (const [cat, list] of Object.entries(data)) {
    if (typeof cat !== 'string' || !cat.trim() || !Array.isArray(list)) continue;
    const clean = list
      .filter(b => b && typeof b.name === 'string' && typeof b.url === 'string')
      .filter(b => !/^\s*(javascript|data|vbscript):/i.test(b.url))
      .map(b => ({ name: b.name.trim() || b.url, url: b.url.trim() }));
    out[cat.trim()] = clean;
  }
  return out;
}

// Zusammenführen: neue Kategorien hinten anhängen, doppelte URLs pro Kategorie überspringen
function mergeBookmarks(data, order) {
  const savedOrder = getCategoryOrder();
  for (const cat of Object.keys(data)) {
    if (!bookmarksData[cat]) bookmarksData[cat] = [];
    const existing = new Set(bookmarksData[cat].map(x => x.url));
    data[cat].forEach(b => { if (!existing.has(b.url)) { bookmarksData[cat].push(b); existing.add(b.url); } });
  }
  const newOrder = savedOrder.concat(order.filter(c => !savedOrder.includes(c) && bookmarksData[c]));
  localStorage.setItem(ORDER_KEY, JSON.stringify(newOrder));
}

function exportBookmarks() {
  const payload = {
    type: 'startpage-bookmarks', version: 1, exported: new Date().toISOString(),
    categoryOrder: getCategoryOrder(),
    bookmarks: bookmarksData,
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  const d = new Date();
  a.download = `startpage-bookmarks-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function importBookmarksJSON(text) {
  let payload;
  try { payload = JSON.parse(text); } catch { alert(t('importInvalid')); return; }
  // Auch eine reine { Kategorie: [...] }-Struktur akzeptieren
  const raw   = payload?.type === 'startpage-bookmarks' ? payload.bookmarks : payload;
  const data  = sanitizeBookmarks(raw);
  const cats  = Object.keys(data);
  if (!cats.length) { alert(t('importInvalid')); return; }
  const order = (Array.isArray(payload?.categoryOrder) ? payload.categoryOrder : []).filter(c => data[c])
    .concat(cats.filter(c => !(payload?.categoryOrder || []).includes(c)));
  const count = cats.reduce((n, c) => n + data[c].length, 0);

  // OK = ersetzen, Abbrechen = zusammenführen
  if (confirm(t('importReplace')(cats.length, count))) {
    bookmarksData = {};
    order.forEach(c => { bookmarksData[c] = data[c]; });
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } else {
    mergeBookmarks(data, order);
  }
  saveSettings();
  renderBookmarkSettings();
  renderBookmarks();
}

function parseNetscapeBookmarks(html) {
  const doc    = new DOMParser().parseFromString(html, 'text/html');
  const rootDl = doc.querySelector('dl');
  const out    = {};
  function walk(dl, path) {
    if (!dl) return;
    const children = Array.from(dl.children);
    children.forEach((el, i) => {
      if (el.tagName !== 'DT') return;
      const h3 = el.querySelector(':scope > h3');
      const a  = el.querySelector(':scope > a');
      if (h3) {
        const next     = children[i + 1];
        const nestedDl = (next?.tagName === 'DL') ? next : el.querySelector(':scope > dl');
        walk(nestedDl, path.concat(h3.textContent.trim()));
      }
      if (a?.getAttribute('href')) {
        const cat = path.length ? path.join(' / ') : 'Imported';
        if (!out[cat]) out[cat] = [];
        out[cat].push({ name: a.textContent.trim() || a.href, url: a.getAttribute('href') });
      }
    });
  }
  walk(rootDl, []);
  return out;
}


// ============================================================
//  CLOCK
// ============================================================

// Begrüssung nach Tageszeit + Countdown bis Feierabend (Mo–Fr, ausser persönliche Ferien)
function greetingText(now) {
  const h = now.getHours();
  const hello = h >= 5 && h < 11 ? t('grMorning') : h >= 11 && h < 17 ? t('grDay')
              : h >= 17 && h < 22 ? t('grEvening') : t('grNight');

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day   = now.getDay();
  if (isPersonalHoliday(today)) return `${hello} · ${t('grHoliday')}`;
  if (day === 0 || day === 6)    return `${hello} · ${t('grWeekend')}`;

  const [eh, em] = workEnd.split(':').map(Number);
  const end  = new Date(now.getFullYear(), now.getMonth(), now.getDate(), eh, em);
  const mins = Math.ceil((end - now) / 60000);
  if (mins <= 0) return `${hello} · ${day === 5 ? t('grWeekend') : t('grAfterWork')}`;
  if (h < 5)     return hello;                                   // mitten in der Nacht kein Countdown
  const dur = mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${mins} min`;
  return `${hello} · ${day === 5 ? t('grWeekendIn')(dur) : t('grWorkIn')(dur)}`;
}

// DOM der Uhr wird einmal aufgebaut, danach nur noch geänderte Ziffern ersetzt
let clockEls = null;

function buildFlipClock() {
  const c = document.getElementById('flipClock');
  const d = '<div class="flip-digit"></div>';
  const sep = '<div class="flip-separator">:</div>';
  c.innerHTML = d + d + sep + d + d + sep + d + d + '<div class="flip-ampm"></div>';
  clockEls = { digits: [...c.querySelectorAll('.flip-digit')], ampm: c.querySelector('.flip-ampm') };
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function updateFlipClock() {
  if (!clockEls) buildFlipClock();
  const now  = new Date();
  let   h    = now.getHours();
  const m    = String(now.getMinutes()).padStart(2, '0');
  const s    = String(now.getSeconds()).padStart(2, '0');
  let ampm   = '';
  if (!use24Hour) {
    ampm = h >= 12 ? 'PM' : 'AM';
    h    = h % 12 || 12;
  }
  const chars = String(h).padStart(2, '0') + m + s;
  const animate = document.body.classList.contains('motion-on');
  clockEls.digits.forEach((el, i) => {
    if (el.textContent === chars[i]) return;
    el.textContent = chars[i];
    if (animate) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }   // Animation neu starten
  });
  setText(clockEls.ampm, ampm);
  clockEls.ampm.style.display = ampm ? '' : 'none';
  setText(document.getElementById('dateDisplay'),
    now.toLocaleDateString(t('locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  const greet = document.getElementById('greeting');
  if (greet) setText(greet, greetingText(now));

  // Seconds progress bar
  const bar = document.getElementById('secondsBar');
  if (bar) bar.style.width = (now.getSeconds() / 59 * 100) + '%';
}
setInterval(updateFlipClock, 1000);


// ============================================================
//  CALENDAR
// ============================================================

let currentDate = new Date();

const holidays = [
  // 2025/2026
  { name: 'Herbstferien',     start: '2025-09-29', end: '2025-10-12' },
  { name: 'Weihnachtsferien', start: '2025-12-22', end: '2026-01-04' },
  { name: 'Sportferien',      start: '2026-02-02', end: '2026-02-15' },
  { name: 'Frühlingsferien',  start: '2026-04-06', end: '2026-04-19' },
  { name: 'Sommerferien',     start: '2026-07-06', end: '2026-08-09' },
  // 2026/2027
  { name: 'Herbstferien',     start: '2026-09-28', end: '2026-10-11' },
  { name: 'Weihnachtsferien', start: '2026-12-21', end: '2027-01-03' },
  { name: 'Sportferien',      start: '2027-02-08', end: '2027-02-21' },
  { name: 'Frühlingsferien',  start: '2027-04-12', end: '2027-04-25' },
  { name: 'Sommerferien',     start: '2027-07-05', end: '2027-08-08' },
  // 2027/2028
  { name: 'Herbstferien',     start: '2027-10-04', end: '2027-10-17' },
  { name: 'Weihnachtsferien', start: '2027-12-24', end: '2028-01-09' },
  { name: 'Sportferien',      start: '2028-02-07', end: '2028-02-20' },
  { name: 'Frühlingsferien',  start: '2028-04-10', end: '2028-04-23' },
  { name: 'Sommerferien',     start: '2028-07-10', end: '2028-08-13' },
];

// Persönliche Ferien — werden weiss angezeigt, Schulferien dunkler
const personalHolidays = [
  { name: 'Ferien KW15',  start: '2026-04-06', end: '2026-04-12' },
  { name: 'Ferien KW29',  start: '2026-07-13', end: '2026-07-19' },
  { name: 'Ferien KW39',  start: '2026-09-21', end: '2026-09-27' },
  { name: 'Ferientag',    start: '2026-07-09', end: '2026-07-10' },
];

const freedays = [
  // 2025
  { name: 'Neujahr',        date: '2025-01-01' },
  { name: 'Berchtoldstag',  date: '2025-01-02' },
  { name: 'Valentinstag',   date: '2025-02-14' },
  { name: 'Tag der Arbeit', date: '2025-05-01' },
  { name: 'Auffahrt',       date: '2025-05-29' },
  { name: 'Pfingstmontag',  date: '2025-06-09' },
  { name: 'Bundesfeier',    date: '2025-08-01' },
  { name: 'Jeûne fédéral',  date: '2025-09-15' },
  { name: 'Allerheiligen',  date: '2025-11-01' },
  { name: 'St. Nikolaus',   date: '2025-12-06' },
  { name: 'Weihnachten',    date: '2025-12-25' },
  { name: 'Stephanstag',    date: '2025-12-26' },
  { name: 'Silvester',      date: '2025-12-31' },
  // 2026
  { name: 'Neujahr',          date: '2026-01-01' },
  { name: 'Berchtoldstag',    date: '2026-01-02' },
  { name: 'Valentinstag',     date: '2026-02-14' },
  { name: 'Karfreitag',       date: '2026-04-03' },
  { name: 'Ostermontag',      date: '2026-04-06' },
  { name: 'Tag der Arbeit',   date: '2026-05-01' },
  { name: 'Auffahrt',         date: '2026-05-14' },
  { name: 'Auffahrtsbrücke',  date: '2026-05-15' },
  { name: 'Pfingstmontag',    date: '2026-05-25' },
  { name: 'QV-Woche',         date: '2026-05-26' },
  { name: 'QV-Woche',         date: '2026-05-27' },
  { name: 'QV-Woche',         date: '2026-05-28' },
  { name: 'QV-Woche',         date: '2026-05-29' },
  { name: 'Fronleichnam',     date: '2026-06-04' },
  { name: 'Bundesfeier',      date: '2026-08-01' },
  { name: 'Jeûne fédéral',    date: '2026-09-21' },
  { name: 'Allerheiligen',    date: '2026-11-01' },
  { name: 'St. Nikolaus',     date: '2026-12-06' },
  { name: 'Weihnachten',      date: '2026-12-25' },
  { name: 'Stephanstag',      date: '2026-12-26' },
  { name: 'Silvester',        date: '2026-12-31' },
  // 2027
  { name: 'Neujahr',          date: '2027-01-01' },
  { name: 'Berchtoldstag',    date: '2027-01-02' },
  { name: 'Valentinstag',     date: '2027-02-14' },
  { name: 'Karfreitag',       date: '2027-03-26' },
  { name: 'Ostermontag',      date: '2027-03-29' },
  { name: 'Tag der Arbeit',   date: '2027-05-01' },
  { name: 'Auffahrt',         date: '2027-05-06' },
  { name: 'Auffahrtsbrücke',  date: '2027-05-07' },
  { name: 'Pfingstmontag',    date: '2027-05-17' },
  { name: 'Fronleichnam',     date: '2027-05-27' },
  { name: 'Bundesfeier',      date: '2027-08-01' },
  { name: 'Allerheiligen',    date: '2027-11-01' },
  { name: 'Weihnachten',      date: '2027-12-25' },
  { name: 'Stephanstag',      date: '2027-12-26' },
  { name: 'Silvester',        date: '2027-12-31' },
  // 2028
  { name: 'Neujahr',          date: '2028-01-01' },
  { name: 'Berchtoldstag',    date: '2028-01-02' },
  { name: 'Valentinstag',     date: '2028-02-14' },
  { name: 'Karfreitag',       date: '2028-04-14' },
  { name: 'Ostermontag',      date: '2028-04-17' },
  { name: 'Tag der Arbeit',   date: '2028-05-01' },
  { name: 'Auffahrt',         date: '2028-05-25' },
  { name: 'Auffahrtsbrücke',  date: '2028-05-26' },
  { name: 'Pfingstmontag',    date: '2028-06-05' },
  { name: 'Fronleichnam',     date: '2028-06-15' },
  { name: 'Bundesfeier',      date: '2028-08-01' },
  { name: 'Allerheiligen',    date: '2028-11-01' },
  { name: 'Weihnachten',      date: '2028-12-25' },
  { name: 'Stephanstag',      date: '2028-12-26' },
  { name: 'Silvester',        date: '2028-12-31' },
];

function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d); // local time, no UTC issue
}

function isHoliday(date) {
  return holidays.find(h => date >= parseDate(h.start) && date <= parseDate(h.end));
}

function isPersonalHoliday(date) {
  return personalHolidays.find(h => date >= parseDate(h.start) && date <= parseDate(h.end));
}

function isFreeday(date) {
  const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  return freedays.some(f => f.date === key);
}

function renderCalendar() {
  const month = currentDate.getMonth();
  const year  = currentDate.getFullYear();
  document.getElementById('calendarTitle').textContent =
    `${currentDate.toLocaleString(t('locale'), { month: 'long' })} ${year}`;
  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';
  const firstDay    = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay    = (firstDay.getDay() + 6) % 7;
  const addEmpty = () => {
    const el = document.createElement('div');
    el.className = 'calendar-day calendar-day-empty';
    grid.appendChild(el);
  };
  for (let i = 0; i < startDay; i++) addEmpty();
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const el   = document.createElement('div');
    el.className   = 'calendar-day';
    el.textContent = d;
    if (isPersonalHoliday(date)) el.classList.add('calendar-day-personal');
    else if (isHoliday(date))   el.classList.add('calendar-day-holiday');
    if (isFreeday(date)) el.classList.add('calendar-day-freeday');
    if (date.toDateString() === new Date().toDateString()) el.classList.add('calendar-day-today');
    grid.appendChild(el);
  }
  const trailing = Math.max(0, 42 - startDay - daysInMonth);
  for (let i = 0; i < trailing; i++) addEmpty();
  updateHolidayInfo(year, month);
  updateKWLabel();
  updateNextHolidayCountdown();
}

function updateHolidayInfo(year, monthIndex) {
  const el = document.getElementById('holidayInfo');
  if (!el) return;
  const msgs   = [];
  const mStart = new Date(year, monthIndex, 1);
  const mEnd   = new Date(year, monthIndex + 1, 0);
  const fmt    = d => d.toLocaleDateString(t('locale'), { day: 'numeric', month: 'short' });
  holidays.forEach(h => {
    const s = parseDate(h.start), e = parseDate(h.end);
    if (s <= mEnd && e >= mStart)
      msgs.push(`${h.name}: ${fmt(s)} – ${fmt(e)}`);
  });
  freedays.forEach(f => {
    const d = parseDate(f.date);
    if (d.getFullYear() === year && d.getMonth() === monthIndex)
      msgs.push(`${f.name}: ${fmt(d)}`);
  });
  if (msgs.length === 0) {
    el.textContent = t('noHolidays');
    el.classList.remove('has-holiday');
  } else {
    el.innerHTML = msgs.map(m => `<span>${m}</span>`).join('<br>');
    el.classList.add('has-holiday');
  }
}

function prevMonth() { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); }
function nextMonth() { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); }


// ============================================================
//  BOOKMARKS — render + drag & drop (mouse-based)
// ============================================================

const ORDER_KEY = 'bookmarkCategoryOrder';

function getCategoryOrder() {
  const saved   = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
  const allKeys = Object.keys(bookmarksData);
  const ordered = saved.filter(k => allKeys.includes(k));
  allKeys.forEach(k => { if (!ordered.includes(k)) ordered.push(k); });
  return ordered;
}

function saveOrder() {
  const ids = [...document.querySelectorAll('#bookmarksGrid .category[data-cat-id]')]
    .map(el => el.dataset.catId);
  localStorage.setItem(ORDER_KEY, JSON.stringify(ids));
}

function initDrag() {
  const grid = document.getElementById('bookmarksGrid');
  if (!grid) return;

  let dragging = null;
  let origin   = null;
  let offsetX  = 0;
  let offsetY  = 0;

  grid.querySelectorAll('.category').forEach(card => {
    card.style.cursor = 'grab';
    card.addEventListener('mousedown', onMouseDown);
  });

  function onMouseDown(e) {
    if (e.target.tagName === 'A') return;
    e.preventDefault();
    origin  = e.currentTarget;
    const r = origin.getBoundingClientRect();
    offsetX = e.clientX - r.left;
    offsetY = e.clientY - r.top;

    dragging = origin.cloneNode(true);
    Object.assign(dragging.style, {
      position: 'fixed', left: r.left + 'px', top: r.top + 'px',
      width: r.width + 'px', zIndex: '9999', opacity: '0.85',
      pointerEvents: 'none', transform: 'scale(1.04)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)', cursor: 'grabbing',
    });
    document.body.appendChild(dragging);
    origin.style.opacity = '0.3';
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup',   onMouseUp);
  }

  function onMouseMove(e) {
    if (!dragging) return;
    dragging.style.left = (e.clientX - offsetX) + 'px';
    dragging.style.top  = (e.clientY - offsetY) + 'px';
    dragging.style.display = 'none';
    const under  = document.elementFromPoint(e.clientX, e.clientY);
    dragging.style.display = '';
    const target = under?.closest('#bookmarksGrid .category');
    if (target && target !== origin) {
      const cards     = [...grid.querySelectorAll('.category')];
      const originIdx = cards.indexOf(origin);
      const targetIdx = cards.indexOf(target);
      if (originIdx < targetIdx) target.after(origin);
      else                       target.before(origin);
    }
  }

  function onMouseUp() {
    dragging?.remove(); dragging = null;
    if (origin) { origin.style.opacity = ''; origin = null; }
    saveOrder();
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup',   onMouseUp);
  }
}

function renderBookmarks() {
  const grid   = document.getElementById('bookmarksGrid');
  const counts = JSON.parse(localStorage.getItem(CLICKS_KEY) || '{}');
  grid.innerHTML = '';

  for (const name of getCategoryOrder()) {
    const items = bookmarksData[name];
    if (!Array.isArray(items)) continue;

    // Sort: most-clicked first, unclicked keep original order
    // Originalindex mitführen: Bearbeiten/Löschen per Rechtsklick braucht den Index in bookmarksData
    const sorted = items.map((bm, idx) => ({ bm, idx })).sort((a, b) =>
      (counts[b.bm.url]?.clicks || 0) - (counts[a.bm.url]?.clicks || 0)
    );

    const div = document.createElement('div');
    div.className     = 'category';
    div.dataset.catId = name;

    const h3 = document.createElement('h3');
    h3.textContent = name;

    const linksDiv = document.createElement('div');
    linksDiv.className = 'links';

    sorted.forEach(({ bm, idx }) => {
      const a = document.createElement('a');
      a.href         = bm.url;
      a.dataset.name = bm.name;
      a.dataset.idx  = idx;
      a.textContent  = bm.name;
      a.target       = '_blank';
      a.rel          = 'noopener';
      // mark top-clicked with subtle indicator
      if (counts[bm.url]?.clicks > 0) {
        a.classList.add('link-used');
        a.textContent = bm.name + ' ·';
      }
      a.addEventListener('click', () => trackClick(bm.name, bm.url));
      linksDiv.appendChild(a);
    });

    div.append(h3, linksDiv);
    grid.appendChild(div);
  }
  initDrag();
  const q = document.getElementById('bookmarkSearch')?.value || '';
  if (q) filterBookmarks(q);
  if (window.__linkStatusReady) applyLinkStatus();   // Abschnitt STATUS-AMPEL ist erst weiter unten initialisiert
}


// ============================================================
//  TASKS
// ============================================================

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem('tasks') || '[]');
    return Array.isArray(saved)
      ? saved.filter(t => typeof t?.text === 'string').map(t => ({ text: t.text, completed: !!t.completed }))
      : [];
  } catch { return []; }
}

// Jede Änderung läuft über renderTasks → dort speichern
function renderTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  const list = document.getElementById('tasksList');
  list.innerHTML = '';
  tasks.forEach((task, i) => {
    const item = document.createElement('div');
    item.className = 'task-item';
    const box = document.createElement('div');
    box.className = 'task-checkbox' + (task.completed ? ' checked' : '');
    box.onclick   = () => toggleTask(i);
    const text = document.createElement('span');
    text.className = 'task-text'; text.textContent = task.text;
    const del = document.createElement('button');
    del.className = 'task-delete'; del.textContent = '×';
    del.onclick   = () => deleteTask(i);
    item.append(box, text, del);
    list.appendChild(item);
  });
}

function addTask() {
  const input = document.getElementById('taskInput');
  const text  = input.value.trim();
  if (!text) return;
  tasks.push({ text, completed: false });
  input.value = '';
  renderTasks();
}

function toggleTask(i) { tasks[i].completed = !tasks[i].completed; renderTasks(); }
function deleteTask(i) { tasks.splice(i, 1); renderTasks(); }

document.getElementById('taskInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') addTask();
});


// ============================================================
//  WEATHER (Open-Meteo, no API key)
// ============================================================

// Ein einziger Request (aktuell + täglich + stündlich, 5 Tage) für Wetterwoche und Detailfenster.
// Fixer Standort: Aarau (kein Geolocation nötig). Cache in localStorage, 10 min gültig.
const WEATHER_TTL = 10 * 60 * 1000;
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=47.3925&longitude=8.0444' +
  '&current_weather=true' +
  '&hourly=temperature_2m,weathercode,precipitation,windspeed_10m' +
  '&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,wind_gusts_10m_max,snowfall_sum' +
  '&timezone=auto&forecast_days=5';

async function getWeatherData(force = false) {
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem('weatherCache') || 'null');
      // Cache ohne Böen-Daten stammt von vor den Wetterwarnungen → neu laden
      if (cached?.data?.daily?.wind_gusts_10m_max && Date.now() - cached.ts < WEATHER_TTL) return cached.data;
    } catch {}
  }
  const res = await fetch(WEATHER_URL);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  localStorage.setItem('weatherCache', JSON.stringify({ ts: Date.now(), data }));
  return data;
}

function weatherIcon(code) {
  if (code === 0) return '☀️';
  if (code <= 2)  return '🌤️';
  if (code <= 3)  return '☁️';
  if (code <= 49) return '🌫️';
  if (code <= 69) return '🌧️';
  if (code <= 79) return '❄️';
  return '⛈️';
}


// ============================================================
//  NOTES
// ============================================================

function initNotes() {
  const ta = document.getElementById('notesArea');
  if (!ta) return;
  ta.value = localStorage.getItem('quickNotes') || '';
  ta.addEventListener('input', () => localStorage.setItem('quickNotes', ta.value));
}


// ============================================================
//  BOOKMARK SEARCH
// ============================================================

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function filterBookmarks(query) {
  const q     = query.trim().toLowerCase();
  const grid  = document.getElementById('bookmarksGrid');
  const clear = document.getElementById('bookmarkSearchClear');

  if (clear) clear.classList.toggle('visible', !!q);
  grid.classList.toggle('is-searching', !!q);

  grid.querySelectorAll('.category').forEach(cat => {
    const catName  = (cat.dataset.catId || '').toLowerCase();
    const catMatch = !!q && catName.includes(q);
    const links    = cat.querySelectorAll('.links a');

    if (!q) {
      links.forEach(a => {
        a.classList.remove('bm-dimmed');
        const suffix  = a.classList.contains('link-used') ? ' ·' : '';
        a.textContent = (a.dataset.name || '') + suffix;
      });
      cat.classList.remove('bm-empty');
      return;
    }

    let anyMatch = catMatch;
    links.forEach(a => {
      const name      = a.dataset.name || '';
      const lower     = name.toLowerCase();
      const linkMatch = lower.includes(q);
      const matches   = catMatch || linkMatch;
      const suffix    = a.classList.contains('link-used') ? ' ·' : '';

      if (matches) {
        anyMatch = true;
        a.classList.remove('bm-dimmed');
        if (linkMatch) {
          const i  = lower.indexOf(q);
          a.innerHTML = escHtml(name.slice(0, i))
            + `<span class="bm-highlight">${escHtml(name.slice(i, i + q.length))}</span>`
            + escHtml(name.slice(i + q.length)) + suffix;
        } else {
          a.textContent = name + suffix;
        }
      } else {
        a.classList.add('bm-dimmed');
        a.textContent = name + suffix;
      }
    });

    cat.classList.toggle('bm-empty', !anyMatch);
  });
}

(function () {
  const input = document.getElementById('bookmarkSearch');
  const clear = document.getElementById('bookmarkSearchClear');
  if (!input) return;

  input.addEventListener('input', () => filterBookmarks(input.value));

  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      input.value = '';
      filterBookmarks('');
      input.blur();
    }
  });

  clear.addEventListener('click', () => {
    input.value = '';
    filterBookmarks('');
    input.focus();
  });
})();


// ============================================================
//  QUICK-LINKS FAVOURITES
// ============================================================

const CLICKS_KEY = 'linkClickCounts';

function trackClick(name, url) {
  const counts = JSON.parse(localStorage.getItem(CLICKS_KEY) || '{}');
  counts[url]  = { name, clicks: (counts[url]?.clicks || 0) + 1 };
  localStorage.setItem(CLICKS_KEY, JSON.stringify(counts));
  renderBookmarks(); // re-sort in place
}


// ============================================================
//  THEME
// ============================================================

const THEMES      = ['dark', 'green', 'purple', 'blue', 'amber'];
const THEME_ICONS = { dark: '🌑', green: '🌿', purple: '🔮', blue: '🌊', amber: '🔥' };

function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  if (!THEMES.includes(theme)) theme = 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) btn.textContent = THEME_ICONS[theme];
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
  applyTheme(next);
}


// ============================================================
//  INIT + DEFAULT BOOKMARKS
// ============================================================

loadSettings();
updateToggleUI();
initTheme();

if (Object.keys(bookmarksData).length === 0) {
  // Eigene Standard-Bookmarks kommen aus bookmarks.private.js (nur lokal vorhanden); öffentlich gelten neutrale Links
  bookmarksData = window.STARTPAGE_BOOKMARKS ? JSON.parse(JSON.stringify(window.STARTPAGE_BOOKMARKS)) : {
    "Allgemein": [
      { name: "Google",    url: "https://www.google.com/" },
      { name: "Wikipedia", url: "https://de.wikipedia.org/" },
      { name: "YouTube",   url: "https://www.youtube.com/" },
      { name: "Chess.com", url: "https://www.chess.com/" }
    ],
  };
  saveSettings();
}

updateFlipClock();
renderCalendar();
renderBookmarks();
renderTasks();
initNotes();
applyStaticI18n();

// ============================================================
//  SYNC SIDE COLUMN HEIGHTS TO CENTER
// ============================================================
function syncColumnHeights() {
  const center = document.querySelector('.center-section');
  const right  = document.querySelector('.right-column');
  const img1   = document.querySelector('.image-section');
  const notes  = document.querySelector('.notes-area');
  const bus    = document.getElementById('busWidget');
  const week   = document.getElementById('weatherWeek');
  if (!center || !right || !img1) return;

  // offsetHeight statt getBoundingClientRect: ignoriert Transforms (Neigen, Einblenden, Schwerkraft)
  const h = center.offsetHeight;

  const notesH = notes ? notes.offsetHeight : 90;
  const busH   = bus   ? bus.offsetHeight   : 0;
  const weekH  = week  ? week.offsetHeight  : 0;
  const gaps   = 0.8 * 16 * 3;
  img1.style.height = Math.max(60, h - notesH - busH - weekH - gaps) + 'px';

  right.style.height = h + 'px';
}

window.addEventListener('load', () => {
  syncColumnHeights();
  setTimeout(syncColumnHeights, 150);
});
window.addEventListener('resize', syncColumnHeights);

// ============================================================
//  LINK HOVER — proximity glow inside each chip
// ============================================================
(function () {
  const RADIUS = 160; // px — how far the glow reaches from cursor

  function updateChips(cursorX, cursorY, active) {
    const links = [...document.querySelectorAll('.links a')];
    const rects = links.map(a => a.getBoundingClientRect());   // erst alles messen, dann schreiben
    links.forEach((a, i) => {
      const r  = rects[i];
      // Centre of the chip
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;

      if (!active) {
        a.style.setProperty('--glow', '0');
        return;
      }

      const dist = Math.hypot(cursorX - cx, cursorY - cy);
      const glow = Math.max(0, 1 - dist / RADIUS);

      a.style.setProperty('--glow', glow.toFixed(3));

      // Cursor position relative to the chip (for the inner spotlight)
      a.style.setProperty('--cx', (cursorX - r.left) + 'px');
      a.style.setProperty('--cy', (cursorY - r.top)  + 'px');
    });
  }

  const grid = document.getElementById('bookmarksGrid');
  if (!grid) return;

  // Nur innerhalb des Rasters, max. einmal pro Frame rechnen
  let pending = null, rafId = 0;
  grid.addEventListener('mousemove', e => {
    pending = e;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (pending) updateChips(pending.clientX, pending.clientY, true);
    });
  });

  grid.addEventListener('mouseleave', () => {
    pending = null;
    updateChips(0, 0, false);
  });
})();




// ============================================================
//  BUS ABFAHRTEN — B2 Aarau Bhf → Rohr Unterdorf (statisch)
// ============================================================
const BUS_TIMES = [
  '05:39','05:54',
  '06:09','06:24','06:31','06:39','06:46','06:54',
  '07:01','07:09','07:16','07:24','07:31','07:39','07:46','07:54',
  '08:01','08:09','08:16','08:24','08:39','08:54',
  '09:09','09:24','09:39','09:54',
  '10:09','10:24','10:39','10:54',
  '11:09','11:24','11:39','11:54',
  '12:09','12:24','12:39','12:54',
  '13:09','13:24','13:39','13:54',
  '14:09','14:24','14:39','14:54',
  '15:09','15:24','15:39','15:46','15:54',
  '16:01','16:09','16:16','16:24','16:31','16:39','16:46','16:54',
  '17:01','17:09','17:16','17:24','17:31','17:39','17:46','17:54',
  '18:01','18:09','18:16','18:24','18:31','18:39','18:46','18:54',
  '19:09','19:24','19:39','19:54',
  '20:09','20:24','20:39','20:54',
  '21:09','21:24','21:39','21:54',
  '22:09','22:24','22:39','22:54',
  '23:09','23:24','23:39','23:54',
  '00:17','00:50',
  '01:20',
];

// Echtzeit von transport.opendata.ch (kein Key, CORS erlaubt): Abfahrtstafel "Aarau, Bahnhof",
// gefiltert auf Linie 2 Richtung Rohr. BUS_TIMES oben bleibt als Rückfall, falls die API nicht antwortet.
const BUS_API = 'https://transport.opendata.ch/v1/stationboard?id=8502996&limit=80&transportations[]=bus' +
  ['number', 'to', 'stop/departureTimestamp', 'stop/delay', 'stop/prognosis/departure', 'stop/platform']
    .map(f => '&fields[]=stationboard/' + f).join('');
const BUS_REFRESH = 60 * 1000;
const bus = { live: null, fetchedAt: 0 };

async function fetchBusLive() {
  if (document.hidden) return;   // Tab im Hintergrund → nicht abfragen
  try {
    const res = await fetch(BUS_API);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    bus.live = (data.stationboard || [])
      .filter(d => d.number === '2' && /Rohr/.test(d.to || ''))
      .map(d => {
        const planned = d.stop.departureTimestamp * 1000;
        // "2026-10-22T10:09:00+0200" → Offset mit Doppelpunkt, damit jeder Browser es sicher parst
        const progStr = d.stop.prognosis?.departure?.replace(/([+-]\d\d)(\d\d)$/, '$1:$2');
        const prog    = progStr ? Date.parse(progStr) : NaN;
        const actual  = Number.isFinite(prog) ? prog : planned + (d.stop.delay || 0) * 60000;
        return { planned, actual, delay: Math.round((actual - planned) / 60000), platform: d.stop.platform || '' };
      });
    bus.fetchedAt = Date.now();
  } catch {
    // Bei Fehler bleiben die letzten Echtzeitdaten bis zu 5 min gültig, danach Fahrplan
  }
  initBus();
  introDone('bus');
}

// Statischer Fahrplan: jede Zeit für gestern/heute/morgen einsetzen, dann die nächsten nehmen —
// damit stimmt es auch nach Mitternacht und nach dem letzten Bus
function staticBusDepartures(now) {
  const list = [];
  for (const dayOffset of [-1, 0, 1]) {
    for (const time of BUS_TIMES) {
      const [h, m] = time.split(':').map(Number);
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, h, m).getTime();
      list.push({ planned: d, actual: d, delay: 0, platform: '' });
    }
  }
  return list;
}

function initBus() {
  const el = document.getElementById('busWidget');
  if (!el) return;
  const rowsEl = el.querySelector('.bus-rows');
  if (!rowsEl) return;

  const now    = new Date();
  const nowMs  = now.getTime();
  const fresh  = bus.live && nowMs - bus.fetchedAt < 5 * 60 * 1000;
  const liveUp = fresh ? bus.live.filter(d => d.actual > nowMs - 30000) : [];
  const isLive = liveUp.length > 0;
  const upcoming = (isLive ? liveUp : staticBusDepartures(now).filter(d => d.actual > nowMs))
    .sort((a, b) => a.actual - b.actual)
    .slice(0, 3);

  el.classList.toggle('is-live', isLive);
  el.querySelector('.bus-widget-title').title = isLive ? t('busLive') : t('busSchedule');

  if (upcoming.length === 0) {
    rowsEl.innerHTML = `<span class="bus-none">${t('busNone')}</span>`;
    return;
  }

  const hhmm = ms => new Date(ms).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
  rowsEl.innerHTML = upcoming.map(d => {
    const mins   = Math.round((d.actual - nowMs) / 60000);
    const label  = mins <= 0 ? t('busNow') : `${mins} min`;
    const urgent = mins <= 3 ? ' bus-urgent' : '';
    const delay  = d.delay > 0 ? `<span class="bus-delay">+${d.delay}</span>` : '';
    const tip    = d.platform ? ` title="${t('busPlatform')} ${escHtml(d.platform)}"` : '';
    return `<div class="bus-row${urgent}"${tip}>
      <span class="bus-line"><span class="em">🚌</span> B2</span>
      <span class="bus-dest">Rohr Unterdorf</span>
      <span class="bus-time">${hhmm(d.planned)}${delay}</span>
      <span class="bus-mins">${label}</span>
    </div>`;
  }).join('');

  syncColumnHeights?.();
}

initBus();
fetchBusLive();
setInterval(initBus, 10000);
setInterval(fetchBusLive, BUS_REFRESH);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Date.now() - bus.fetchedAt > BUS_REFRESH) fetchBusLive();
});

// ============================================================
//  WEATHER WEEK — 5-Tage Vorschau (Open-Meteo)
// ============================================================
async function initWeatherWeek(force = false) {
  const el = document.getElementById('weatherWeek');
  if (!el) return;

  const days = t('wdShort');

  try {
    const data = await getWeatherData(force);
    const d    = data.daily;
    const cw   = data.current_weather;
    setWeatherFx(cw.weathercode);

    // Current conditions row
    const currentHTML = `<div class="ww-current">
      <span class="ww-current-icon">${weatherIcon(cw.weathercode)}</span>
      <span class="ww-current-temp">${Math.round(cw.temperature)}°C</span>
      <span class="ww-current-wind"><span class="em">💨</span> ${Math.round(cw.windspeed)} km/h</span>
    </div>`;

    // Daily forecast rows
    const daysHTML = d.time.map((date, i) => {
      const dt    = new Date(date + 'T12:00:00');
      const label = i === 0 ? t('today') : days[dt.getDay()];
      const icon  = weatherIcon(d.weathercode[i]);
      const max   = Math.round(d.temperature_2m_max[i]);
      const min   = Math.round(d.temperature_2m_min[i]);
      const wind  = Math.round(d.windspeed_10m_max[i]);
      const rain  = d.precipitation_sum[i] > 0 ? `<span class="em">💧</span> ${d.precipitation_sum[i]}mm` : `<span style="color:rgba(255,255,255,0.15)">—</span>`;
      return `<div class="ww-row">
        <span class="ww-row-label">${label}</span>
        <span class="ww-row-icon">${icon}</span>
        <span class="ww-row-temp">${max}° / <span class="ww-min">${min}°</span></span>
        <span class="ww-row-wind"><span class="em">💨</span> ${wind} km/h</span>
        <span class="ww-row-rain">${rain}</span>
      </div>`;
    }).join('');

    el.innerHTML = weatherWarningsHTML(d) + currentHTML + daysHTML;
  } catch {
    el.textContent = t('weatherNA');
    setWeatherFx(-1);   // ?wetter=… funktioniert auch ohne Netz
  }
  introDone('weather');
}

// ============================================================
//  WETTERWARNUNGEN — aus der Open-Meteo-Prognose abgeleitet (keine offizielle Warnung;
//  die MeteoSchweiz-Daten sind ohne CORS-Freigabe im Browser nicht lesbar).
//  Schwellen angelehnt an die MeteoSchweiz-Gefahrenstufen. Stufe 1 = gelb, 2 = orange, 3 = rot.
// ============================================================
function weatherWarnings(d) {
  const out = [];
  if (!d?.time) return out;
  const level = (v, steps) => steps.reduce((lv, s, i) => (v >= s ? i + 1 : lv), 0);
  for (let i = 0; i < Math.min(2, d.time.length); i++) {   // heute + morgen
    const day   = i === 0 ? t('today') : t('tomorrow');
    const code  = d.weathercode?.[i] ?? 0;
    const gust  = d.wind_gusts_10m_max?.[i] ?? 0;
    const rain  = d.precipitation_sum?.[i] ?? 0;
    const snow  = d.snowfall_sum?.[i] ?? 0;
    const tmin  = d.temperature_2m_min?.[i] ?? 10;
    const tmax  = d.temperature_2m_max?.[i] ?? 10;
    const add = (lv, icon, text) => { if (lv > 0) out.push({ day, lv, icon, text }); };

    if (code >= 95) add(code >= 96 ? 3 : 2, '⛈️', t('wThunder')(code >= 96));
    add(level(gust, [60, 80, 100]), '💨', t('wGust')(Math.round(gust)));
    add(level(rain, [30, 50, 80]),  '🌧️', t('wRain')(Math.round(rain)));
    add(level(snow, [5, 15, 30]),   '❄️', t('wSnow')(Math.round(snow)));
    if ([56, 57, 66, 67].includes(code))           add(2, '🧊', t('wFreezingRain'));
    else if (tmin <= 0 && (rain > 0 || snow > 0))  add(1, '🧊', t('wIce'));
    add(level(tmax, [30, 34]), '🌡️', t('wHeat')(Math.round(tmax)));
    add(tmin <= -10 ? 1 : 0, '🥶', t('wFrost')(Math.round(tmin)));
  }
  return out.sort((a, b) => b.lv - a.lv);
}

function weatherWarningsHTML(d) {
  const list = weatherWarnings(d);
  // Zum Ausprobieren: index.html?warnung=1
  if (new URLSearchParams(location.search).has('warnung')) {
    list.unshift({ day: t('today'), lv: 2, icon: '💨', text: t('wGust')(85) },
                 { day: t('tomorrow'), lv: 1, icon: '🧊', text: t('wIce') });
  }
  if (!list.length) return '';
  return `<div class="ww-warns" title="${escHtml(t('wSource'))}">` + list.map(w =>
    `<div class="ww-warn ww-warn-${w.lv}"><span class="em">${w.icon}</span>` +
    `<span class="ww-warn-day">${w.day}</span><span class="ww-warn-text">${escHtml(w.text)}</span></div>`
  ).join('') + '</div>';
}

// ============================================================
//  WETTER IM HINTERGRUND — Regen/Schnee über der Seite, wenn es in Aarau gerade so ist
//  Zum Ausprobieren: index.html?wetter=regen | schnee | gewitter
// ============================================================
const weatherFx = { kind: null, intensity: 0, canvas: null, ctx: null, parts: [], raf: 0, last: 0, w: 0, h: 0 };

// WMO-Wettercode → Art und Stärke
function weatherFxFromCode(code) {
  if ([51, 56, 61, 66, 80].includes(code))     return ['rain', 0.35];
  if ([53, 57, 63, 81].includes(code))         return ['rain', 0.65];
  if ([55, 65, 67, 82].includes(code))         return ['rain', 1];
  if (code >= 95)                              return ['rain', 1];
  if ([71, 85].includes(code))                 return ['snow', 0.4];
  if ([73, 77].includes(code))                 return ['snow', 0.7];
  if ([75, 86].includes(code))                 return ['snow', 1];
  return [null, 0];
}

function setWeatherFx(code) {
  const force = new URLSearchParams(location.search).get('wetter');
  const [kind, intensity] = force === 'regen'    ? ['rain', 0.7]
                          : force === 'gewitter' ? ['rain', 1]
                          : force === 'schnee'   ? ['snow', 0.8]
                          : weatherFxFromCode(code);
  if (kind === weatherFx.kind && intensity === weatherFx.intensity) return;
  weatherFx.kind = kind;
  weatherFx.intensity = intensity;
  weatherFx.parts = [];
  weatherFxStart();
}

function weatherFxResize() {
  const c = weatherFx.canvas;
  if (!c) return;
  const dpr = window.devicePixelRatio || 1;
  weatherFx.w = innerWidth; weatherFx.h = innerHeight;
  c.width = weatherFx.w * dpr; c.height = weatherFx.h * dpr;
  weatherFx.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function weatherFxSpawn(anywhere) {
  const { w, h, kind } = weatherFx;
  const p = { x: Math.random() * (w + 200) - 100, y: anywhere ? Math.random() * h : -20 - Math.random() * 60 };
  if (kind === 'rain') { p.len = 10 + Math.random() * 14; p.vy = 650 + Math.random() * 450; p.vx = -90; p.a = 0.15 + Math.random() * 0.25; }
  else                 { p.r = 1 + Math.random() * 2; p.vy = 25 + Math.random() * 45; p.phase = Math.random() * 6.28; p.a = 0.3 + Math.random() * 0.4; }
  return p;
}

function weatherFxStart() {
  if (!weatherFx.kind || !motionOn || weatherFx.raf) {
    if (!weatherFx.kind) weatherFx.ctx?.clearRect(0, 0, weatherFx.w, weatherFx.h);
    return;
  }
  if (!weatherFx.canvas) {
    weatherFx.canvas = document.createElement('canvas');
    weatherFx.canvas.id = 'weatherFx';
    document.body.prepend(weatherFx.canvas);
    weatherFx.ctx = weatherFx.canvas.getContext('2d');
    window.addEventListener('resize', weatherFxResize);
  }
  weatherFxResize();
  weatherFx.last = performance.now();
  weatherFx.raf = requestAnimationFrame(weatherFxFrame);
}

function weatherFxFrame(now) {
  weatherFx.raf = 0;
  const { ctx, w, h, kind } = weatherFx;
  if (!kind || !motionOn) { ctx.clearRect(0, 0, w, h); return; }
  if (document.hidden) { weatherFx.raf = requestAnimationFrame(weatherFxFrame); weatherFx.last = now; return; }
  const dt = Math.min(0.05, (now - weatherFx.last) / 1000);
  weatherFx.last = now;

  const target = Math.round((kind === 'rain' ? 160 : 110) * weatherFx.intensity * Math.min(1.5, w / 1400));
  while (weatherFx.parts.length < target) weatherFx.parts.push(weatherFxSpawn(weatherFx.parts.length < target / 2));

  ctx.clearRect(0, 0, w, h);
  // Farbe aus dem aktuellen Theme, damit es zu Grün/Lila/… passt
  ctx.strokeStyle = ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#fff';
  ctx.lineWidth = 1;
  weatherFx.parts.forEach((p, i) => {
    if (kind === 'rain') {
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * 0.02, p.y + p.len);
      ctx.stroke();
    } else {
      p.phase += dt * 1.2;
      p.x += Math.sin(p.phase) * 18 * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fill();
    }
    if (p.y > h + 20) weatherFx.parts[i] = weatherFxSpawn(false);
  });
  ctx.globalAlpha = 1;
  weatherFx.raf = requestAnimationFrame(weatherFxFrame);
}

// ============================================================
//  NEXT HOLIDAY COUNTDOWN
// ============================================================
function updateNextHolidayCountdown() {
  const el = document.getElementById('nextHolidayCountdown');
  if (!el) return;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // Combine freedays and holiday start dates
  const allDates = [
    ...freedays.map(f => ({ name: f.name, date: parseDate(f.date) })),
    ...holidays.map(h => ({ name: h.name, date: parseDate(h.start) })),
  ]
  .filter(d => d.date >= now)
  .sort((a, b) => a.date - b.date);

  if (allDates.length === 0) { el.textContent = ''; return; }

  const next = allDates[0];
  const days = Math.round((next.date - now) / 86400000);

  const icon = days === 0 ? '🎉' : '⏳';
  const text = days === 0 ? `${t('today')}: ${next.name}` : days === 1 ? `${t('tomorrow')}: ${next.name}` : t('inDays')(next.name, days);
  el.innerHTML = `<span class="em">${icon}</span> ${text}`;
}

// ============================================================
//  CALENDAR WITH KW
// ============================================================
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function updateKWLabel() {
  const el = document.getElementById('calendarKW');
  if (!el) return;
  const kw = getWeekNumber(new Date());
  el.textContent = `${t('kw')} ${kw}`;
}

// ============================================================
//  WEATHER DETAIL MODAL — stündliche Vorschau für heute
// ============================================================
// Wetter-Detail ist ein schwebendes Fenster (siehe FLOATING WINDOWS weiter unten)
function openWeatherModal()  { fwToggle('weather'); }
function closeWeatherModal() { fwClose('weather'); }

function buildDayChart(temps, rains, currentHour) {
  // Layout constants
  const W        = 480;
  const TEMP_TOP = 18;  // y-start of temp curve area
  const TEMP_BOT = 72;  // y-end of temp curve area
  const DIV_Y    = 78;  // divider between temp and rain
  const RAIN_BOT = 116; // y-end of rain bars
  const LABEL_Y  = 132; // y of hour labels baseline
  const H        = 138; // total SVG height

  const barW    = W / 24;
  const maxRain = Math.max(...rains, 0.5);
  const maxTemp = Math.max(...temps);
  const minTemp = Math.min(...temps);
  const tRange  = maxTemp - minTemp || 1;

  // Subtle vertical grid lines every 3h
  const gridLines = [0,3,6,9,12,15,18,21].map(hr => {
    const x = (hr * barW).toFixed(1);
    return `<line x1="${x}" y1="${TEMP_TOP}" x2="${x}" y2="${RAIN_BOT}" style="stroke:rgba(255,255,255,0.05);stroke-width:1"/>`;
  }).join('');

  // Rain bars (bottom section)
  const rainH   = RAIN_BOT - DIV_Y - 4;
  const rainBars = rains.map((r, i) => {
    if (r <= 0) return '';
    const bh = Math.max(3, (r / maxRain) * rainH);
    const x  = (i * barW).toFixed(1);
    const y  = (RAIN_BOT - bh).toFixed(1);
    return `<rect x="${x}" y="${y}" width="${(barW - 1).toFixed(1)}" height="${bh.toFixed(1)}" style="fill:var(--accent-cyan);opacity:0.85" rx="1.5"/>`;
  }).join('');

  // Temperature polyline (top section)
  const pts = temps.map((t, i) => {
    const x = ((i + 0.5) * barW).toFixed(1);
    const y = (TEMP_TOP + (1 - (t - minTemp) / tRange) * (TEMP_BOT - TEMP_TOP)).toFixed(1);
    return `${x},${y}`;
  }).join(' ');

  // Max/min temp labels
  const maxI = temps.indexOf(maxTemp);
  const minI = temps.indexOf(minTemp);
  const getY  = t => TEMP_TOP + (1 - (t - minTemp) / tRange) * (TEMP_BOT - TEMP_TOP);
  const maxTX = ((maxI + 0.5) * barW).toFixed(1);
  const minTX = ((minI + 0.5) * barW).toFixed(1);
  const maxTY = (getY(maxTemp) - 5).toFixed(1);
  const minTY = (getY(minTemp) + 11).toFixed(1);

  // Current hour marker
  const nowX = ((currentHour + 0.5) * barW).toFixed(1);

  // Hour labels every 3h — bigger, clearly readable
  const hourLabels = [0,3,6,9,12,15,18,21].map(hr => {
    const x      = (hr * barW + barW * 1.5).toFixed(1); // center between this and next mark
    const label  = `${String(hr).padStart(2,'0')}:00`;
    const isBold = hr === 0 || hr === 6 || hr === 12 || hr === 18;
    return `<text x="${x}" y="${LABEL_Y}" style="font-size:10px;fill:${isBold ? 'var(--text)' : 'var(--text-dim)'};text-anchor:middle;font-weight:${isBold?'600':'400'}">${label}</text>`;
  }).join('');

  // Rain section label
  const hasRain = rains.some(r => r > 0);
  const rainLabel = `<text x="4" y="${RAIN_BOT - 3}" style="font-size:8px;fill:${hasRain ? 'var(--accent-cyan)' : 'var(--text-dim)'};opacity:0.75">${hasRain ? '💧 ' + t('rain') : t('noRain')}</text>`;

  return `<div class="wh-chart-wrap">
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="wh-chart">
      ${gridLines}
      ${rainBars}
      <line x1="0" y1="${DIV_Y}" x2="${W}" y2="${DIV_Y}" style="stroke:rgba(255,255,255,0.1);stroke-width:1"/>
      <polyline points="${pts}" style="fill:none;stroke:var(--text);stroke-width:2;opacity:0.7;stroke-linejoin:round"/>
      <line x1="${nowX}" y1="${TEMP_TOP}" x2="${nowX}" y2="${RAIN_BOT}" style="stroke:var(--accent-cyan);stroke-width:1.5;stroke-dasharray:4,3;opacity:0.85"/>
      <text x="${maxTX}" y="${maxTY}" style="font-size:9px;fill:var(--text);text-anchor:middle;font-weight:700">${maxTemp}°</text>
      <text x="${minTX}" y="${minTY}" style="font-size:9px;fill:var(--text-dim);text-anchor:middle">${minTemp}°</text>
      ${rainLabel}
      ${hourLabels}
    </svg>
  </div>`;
}

let _weatherDayIndex = 0;

async function loadWeatherDetail(dayIndex = 0) {
  const body  = document.getElementById('weatherModalBody');
  const title = document.getElementById('weatherModalTitle');
  if (!body) return;
  _weatherDayIndex = dayIndex;

  // Gemeinsamer Cache mit der Wetterwoche (getWeatherData)
  let data;
  try {
    if (!body.firstChild) body.innerHTML = `<p style="color:var(--text-dim);text-align:center;padding:2rem 0">${t('loading')}</p>`;
    data = await getWeatherData();
  } catch {
    body.innerHTML = `<p style="color:var(--text-dim);text-align:center;padding:2rem 0">${t('weatherNA')}</p>`;
    return;
  }

  const h    = data.hourly;
  const d    = data.daily;
  const cw   = data.current_weather;
  const now  = new Date();
  const wday = t('wdLong');
  const wshort = t('wdShort');

  // Tabs
  const tabsHTML = d.time.map((dateStr, i) => {
    const dt    = new Date(dateStr + 'T12:00:00');
    const label = i === 0 ? t('today') : wshort[dt.getDay()];
    return `<button class="wh-tab${i === dayIndex ? ' active' : ''}" onclick="loadWeatherDetail(${i})">${label}</button>`;
  }).join('');

  // Title
  const target = new Date(now);
  target.setDate(now.getDate() + dayIndex);
  title.textContent = `🌤️ ${wday[target.getDay()]}, ${target.toLocaleDateString(t('locale'), { day:'numeric', month:'long' })} — Aarau`;

  // Summary
  const isToday     = dayIndex === 0;
  const maxT        = Math.round(d.temperature_2m_max[dayIndex]);
  const minT        = Math.round(d.temperature_2m_min[dayIndex]);
  const rain        = d.precipitation_sum[dayIndex];
  const wind        = Math.round(d.windspeed_10m_max[dayIndex]);
  const displayTemp = isToday ? Math.round(cw.temperature) : maxT;

  const summaryHTML = `<div class="wh-summary">
    <span class="wh-summary-icon">${weatherIcon(d.weathercode[dayIndex])}</span>
    <div class="wh-summary-info">
      <span class="wh-summary-temp">${displayTemp}°C</span>
      <span>Max ${maxT}° / Min ${minT}°</span>
      <span>💨 ${wind} km/h${rain > 0 ? ` · 💧 ${rain} mm` : ''}</span>
    </div>
  </div>`;

  // Hourly slice for selected day
  const start       = dayIndex * 24;
  const temps       = h.temperature_2m.slice(start, start + 24).map(t => Math.round(t));
  const rains       = h.precipitation.slice(start, start + 24);
  const winds       = h.windspeed_10m.slice(start, start + 24);
  const codes       = h.weathercode.slice(start, start + 24);
  const currentHour = isToday ? now.getHours() : -1;

  const cellsHTML = temps.map((temp, i) => {
    const isPast = isToday && i < currentHour;
    const isNow  = isToday && i === currentHour;
    const rainH  = rains[i] > 0 ? `<span class="wh-rain">💧${rains[i]}mm</span>` : '';
    const windH  = `<span class="wh-wind">💨${Math.round(winds[i])}</span>`;
    return `<div class="wh-cell${isPast ? ' wh-past' : ''}${isNow ? ' wh-now' : ''}">
      <span class="wh-hour">${String(i).padStart(2,'0')}:00</span>
      <span class="wh-icon">${weatherIcon(codes[i])}</span>
      <span class="wh-temp">${temp}°</span>
      ${rainH}${windH}
    </div>`;
  }).join('');

  body.innerHTML =
    `<div class="wh-tabs">${tabsHTML}</div>` +
    summaryHTML +
    buildDayChart(temps, rains, currentHour) +
    `<div class="wh-grid">${cellsHTML}</div>`;

  setTimeout(() => {
    const nowCell = body.querySelector('.wh-now');
    if (nowCell) nowCell.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, 50);
}

// Init
initWeatherWeek();
document.getElementById('weatherWeek')?.addEventListener('click', openWeatherModal);
setInterval(() => initWeatherWeek(true), WEATHER_TTL);

// ============================================================
//  QUOTE / SPRICHWORT
// ============================================================

const QUOTES = [
  // Deutsche Sprichwörter
  { text: 'Der frühe Vogel fängt den Wurm.',                                                           author: 'Sprichwort' },
  { text: 'Übung macht den Meister.',                                                                  author: 'Sprichwort' },
  { text: 'Morgenstund hat Gold im Mund.',                                                             author: 'Sprichwort' },
  { text: 'Gut Ding will Weile haben.',                                                                author: 'Sprichwort' },
  { text: 'Wer nicht wagt, der nicht gewinnt.',                                                        author: 'Sprichwort' },
  { text: 'Stille Wasser sind tief.',                                                                  author: 'Sprichwort' },
  { text: 'Viele Köche verderben den Brei.',                                                           author: 'Sprichwort' },
  { text: 'Ohne Fleiß kein Preis.',                                                                    author: 'Sprichwort' },
  { text: 'Jeder ist seines Glückes Schmied.',                                                         author: 'Sprichwort' },
  { text: 'Wer rastet, der rostet.',                                                                   author: 'Sprichwort' },
  { text: 'Reden ist Silber, Schweigen ist Gold.',                                                     author: 'Sprichwort' },
  { text: 'Man soll den Tag nicht vor dem Abend loben.',                                               author: 'Sprichwort' },
  { text: 'Lügen haben kurze Beine.',                                                                  author: 'Sprichwort' },
  { text: 'Ende gut, alles gut.',                                                                      author: 'Sprichwort' },
  { text: 'Der Klügere gibt nach.',                                                                    author: 'Sprichwort' },
  { text: 'Was du heute kannst besorgen, das verschiebe nicht auf morgen.',                            author: 'Sprichwort' },
  { text: 'Ein Bild sagt mehr als tausend Worte.',                                                     author: 'Sprichwort' },
  { text: 'Aller Anfang ist schwer.',                                                                  author: 'Sprichwort' },
  { text: 'Der Apfel fällt nicht weit vom Stamm.',                                                     author: 'Sprichwort' },
  { text: 'Aus Schaden wird man klug.',                                                                author: 'Sprichwort' },
  { text: 'Besser spät als nie.',                                                                      author: 'Sprichwort' },
  { text: 'Das Beste kommt zum Schluss.',                                                              author: 'Sprichwort' },
  { text: 'Der Weg ist das Ziel.',                                                                     author: 'Sprichwort' },
  { text: 'Ein gutes Gewissen ist ein sanftes Ruhekissen.',                                            author: 'Sprichwort' },
  { text: 'Erst denken, dann handeln.',                                                                author: 'Sprichwort' },
  { text: 'Gleich und gleich gesellt sich gern.',                                                      author: 'Sprichwort' },
  { text: 'Hochmut kommt vor dem Fall.',                                                               author: 'Sprichwort' },
  { text: 'Im Kleinen liegt das Große.',                                                               author: 'Sprichwort' },
  { text: 'Irren ist menschlich.',                                                                     author: 'Sprichwort' },
  { text: 'Jedem Anfang wohnt ein Zauber inne.',                                                       author: 'Sprichwort' },
  { text: 'Kleider machen Leute.',                                                                     author: 'Sprichwort' },
  { text: 'Kommt Zeit, kommt Rat.',                                                                    author: 'Sprichwort' },
  { text: 'Morgenstund hat Gold im Mund.',                                                             author: 'Sprichwort' },
  { text: 'Nach dem Regen kommt die Sonne.',                                                           author: 'Sprichwort' },
  { text: 'Ordnung ist das halbe Leben.',                                                              author: 'Sprichwort' },
  { text: 'Probieren geht über Studieren.',                                                            author: 'Sprichwort' },
  { text: 'Reden ohne Denken ist wie Schießen ohne Zielen.',                                          author: 'Sprichwort' },
  { text: 'Spare in der Zeit, so hast du in der Not.',                                                author: 'Sprichwort' },
  { text: 'Tue Gutes und rede nicht davon.',                                                           author: 'Sprichwort' },
  { text: 'Übereile nichts.',                                                                          author: 'Sprichwort' },
  { text: 'Vertrauen ist gut, Kontrolle ist besser.',                                                  author: 'Sprichwort' },
  { text: 'Was Hänschen nicht lernt, lernt Hans nimmermehr.',                                         author: 'Sprichwort' },
  { text: 'Wer A sagt, muss auch B sagen.',                                                           author: 'Sprichwort' },
  { text: 'Wer anderen eine Grube gräbt, fällt selbst hinein.',                                       author: 'Sprichwort' },
  { text: 'Wer den Pfennig nicht ehrt, ist des Talers nicht wert.',                                   author: 'Sprichwort' },
  { text: 'Wer lacht, hat nicht schlechter gelebt.',                                                  author: 'Sprichwort' },
  { text: 'Wo ein Wille ist, ist auch ein Weg.',                                                      author: 'Sprichwort' },
  { text: 'Zeit ist Geld.',                                                                            author: 'Sprichwort' },
  { text: 'Zu viele Eisen im Feuer.',                                                                 author: 'Sprichwort' },
  { text: 'Zwischen Reden und Tun liegt ein weites Meer.',                                            author: 'Sprichwort' },
  { text: 'Borgen macht Sorgen.',                                                                      author: 'Sprichwort' },
  { text: 'Der Schein trügt.',                                                                         author: 'Sprichwort' },
  { text: 'Doppelt hält besser.',                                                                      author: 'Sprichwort' },
  { text: 'Ein Unglück kommt selten allein.',                                                          author: 'Sprichwort' },
  { text: 'Es ist noch kein Meister vom Himmel gefallen.',                                            author: 'Sprichwort' },
  { text: 'Frisch gewagt ist halb gewonnen.',                                                          author: 'Sprichwort' },
  { text: 'Geübte Hand findet überall Land.',                                                          author: 'Sprichwort' },
  { text: 'Hunger ist der beste Koch.',                                                                author: 'Sprichwort' },
  { text: 'In der Ruhe liegt die Kraft.',                                                              author: 'Sprichwort' },
  { text: 'Jedes Ende ist ein neuer Anfang.',                                                          author: 'Sprichwort' },
  { text: 'Lieber ein Ende mit Schrecken als ein Schrecken ohne Ende.',                               author: 'Sprichwort' },
  { text: 'Man erntet, was man sät.',                                                                  author: 'Sprichwort' },
  { text: 'Nicht alle die wandern sind verloren.',                                                     author: 'Sprichwort' },
  { text: 'Schreibe das Gute in den Sand, meißle das Schlechte in Stein.',                           author: 'Arabisches Sprichwort' },
  { text: 'Der Kluge lernt aus allem und von jedem, der Normale aus eigenen Erfahrungen, und der Dumme weiß alles besser.', author: 'Sokrates' },
  // Bekannte Persönlichkeiten
  { text: 'Nicht weil die Dinge schwierig sind, wagen wir sie nicht — weil wir sie nicht wagen, sind sie schwierig.', author: 'Seneca' },
  { text: 'Sei du selbst die Veränderung, die du dir wünschst für diese Welt.',                       author: 'Mahatma Gandhi' },
  { text: 'Das Leben ist das, was passiert, während du andere Pläne machst.',                         author: 'John Lennon' },
  { text: 'Wer ein Warum zum Leben hat, erträgt fast jedes Wie.',                                     author: 'Friedrich Nietzsche' },
  { text: 'Erkenne dich selbst.',                                                                      author: 'Sokrates' },
  { text: 'Das Leben ist kurz, die Kunst ist lang.',                                                   author: 'Hippokrates' },
  { text: 'Man kann einem Menschen nichts beibringen. Man kann ihm nur helfen, es in sich selbst zu entdecken.', author: 'Galileo Galilei' },
  { text: 'Zwei Dinge sind unendlich: das Universum und die menschliche Dummheit — beim Universum bin ich mir nicht ganz sicher.', author: 'Albert Einstein' },
  { text: 'In der Mitte der Schwierigkeit liegt die Möglichkeit.',                                    author: 'Albert Einstein' },
  { text: 'Phantasie ist wichtiger als Wissen, denn Wissen ist begrenzt.',                            author: 'Albert Einstein' },
  { text: 'Erfolg ist die Summe kleiner Anstrengungen, Tag für Tag wiederholt.',                      author: 'Robert Collier' },
  { text: 'Es ist nicht genug zu wissen — man muss auch anwenden. Es ist nicht genug zu wollen — man muss auch tun.', author: 'Johann Wolfgang von Goethe' },
  { text: 'Wer aufhört besser zu werden, hat aufgehört gut zu sein.',                                 author: 'Philip Rosenthal' },
  { text: 'Das Geheimnis des Vorwärtskommens ist, den ersten Schritt zu tun.',                        author: 'Mark Twain' },
  { text: 'Kein Wind ist demjenigen günstig, der nicht weiß, wohin er segeln will.',                  author: 'Michel de Montaigne' },
  { text: 'Der Unterschied zwischen Möglichem und Unmöglichem liegt im Willen des Menschen.',         author: 'Tommy Lasorda' },
  { text: 'Ich denke, also bin ich.',                                                                  author: 'René Descartes' },
  { text: 'Der Mensch ist das Maß aller Dinge.',                                                      author: 'Protagoras' },
  { text: 'Tue nichts, was du nicht verteidigen kannst.',                                              author: 'Konfuzius' },
  { text: 'Wähle einen Beruf, den du liebst, und du brauchst keinen Tag in deinem Leben zu arbeiten.', author: 'Konfuzius' },
  { text: 'Das Lernen ohne Denken ist verlorene Mühe; das Denken ohne Lernen ist gefährlich.',        author: 'Konfuzius' },
  { text: 'Wenn der Sturm kommt, verneigen sich manche Bäume, andere brechen.',                       author: 'Konfuzius' },
  { text: 'Ein Haus, das durch Hass geteilt ist, kann nicht standhalten.',                            author: 'Abraham Lincoln' },
  { text: 'Gib mir sechs Stunden, um einen Baum zu fällen, und ich werde vier Stunden damit verbringen, die Axt zu schärfen.', author: 'Abraham Lincoln' },
  { text: 'Das Geheimnis des Glücks ist die Freiheit, und das Geheimnis der Freiheit ist der Mut.',  author: 'Thukydides' },
  { text: 'Die Kunst zu leben ist mehr wie die Kunst des Ringens als die des Tanzens.',               author: 'Marc Aurel' },
  { text: 'Du hast Macht über deinen Geist, nicht über äußere Ereignisse. Erkenne das, und du wirst Stärke finden.', author: 'Marc Aurel' },
  { text: 'Verliere keine Zeit damit, dir zu wünschen, die Dinge wären anders.',                      author: 'Marc Aurel' },
  { text: 'Der Beste ist nicht derjenige, der am meisten weiß, sondern derjenige, der das Wissen am besten anwendet.', author: 'Francis Bacon' },
  { text: 'Wissen ist Macht.',                                                                         author: 'Francis Bacon' },
  { text: 'Es gibt keine Zufälle — nur Schicksale, die wir noch nicht verstanden haben.',             author: 'Marie Curie' },
  { text: 'Das Leben braucht nicht leicht zu sein, wenn es nur reich an Inhalt ist.',                 author: 'Marie Curie' },
  { text: 'Zuerst ignorieren sie dich, dann lachen sie über dich, dann bekämpfen sie dich — dann gewinnst du.', author: 'Mahatma Gandhi' },
  { text: 'Stärke kommt nicht von körperlicher Kraft, sondern aus unbeugsamen Willen.',               author: 'Mahatma Gandhi' },
  { text: 'Es ist immer unmöglich, bis es getan ist.',                                                author: 'Nelson Mandela' },
  { text: 'Ich schlafe nie, solange ich noch etwas lernen kann.',                                     author: 'Thomas Edison' },
  { text: 'Unser größter Ruhm ist nicht, niemals zu fallen, sondern jedes Mal aufzustehen, wenn wir fallen.', author: 'Oliver Goldsmith' },
  { text: 'Das Glück des Lebens besteht nicht im Fehlen von Problemen, sondern im Umgang mit ihnen.', author: 'Steve Maraboli' },
  { text: 'Träume nicht dein Leben, lebe deinen Traum.',                                              author: 'Unbekannt' },
  { text: 'Der Optimist sieht die Rose, der Pessimist den Dorn.',                                     author: 'Khalil Gibran' },
  { text: 'Aus Fehlern wird man klug — darum ist einer nicht genug.',                                 author: 'Wilhelm Busch' },
  { text: 'Wer mit dem Strom schwimmt, erreicht die Quelle nie.',                                     author: 'Stanislaw Jerzy Lec' },
  { text: 'Das Leben wird vorwärts gelebt und rückwärts verstanden.',                                 author: 'Søren Kierkegaard' },
  { text: 'Der Mensch ist frei, aber er ist nicht frei, kein Sklave zu sein.',                        author: 'Jean-Paul Sartre' },
  { text: 'Wo Gefahr ist, wächst das Rettende auch.',                                                 author: 'Friedrich Hölderlin' },
  { text: 'Wer kämpft, kann verlieren. Wer nicht kämpft, hat schon verloren.',                        author: 'Bertolt Brecht' },
  { text: 'Im Anfang war das Wort.',                                                                   author: 'Johann Wolfgang von Goethe' },
  { text: 'Man muss das Unmögliche versuchen, um das Mögliche zu erreichen.',                         author: 'Hermann Hesse' },
  { text: 'Glück ist das einzige, das sich verdoppelt, wenn man es teilt.',                           author: 'Albert Schweitzer' },
  { text: 'Die größte Entdeckungsreise besteht nicht darin, neue Länder zu suchen, sondern die Dinge mit anderen Augen zu sehen.', author: 'Marcel Proust' },
  { text: 'Du musst der Veränderung sein, die du in der Welt sehen möchtest.',                        author: 'Mahatma Gandhi' },
  { text: 'Kleine Taten, die man ausführt, sind besser als große, die man plant.',                    author: 'George Marshall' },
  { text: 'Ein Ziel ohne Plan ist nur ein Wunsch.',                                                   author: 'Antoine de Saint-Exupéry' },
  { text: 'Du siehst die Welt nicht so, wie sie ist, sondern so, wie du bist.',                       author: 'Anaïs Nin' },
  { text: 'Die Grenzen meiner Sprache bedeuten die Grenzen meiner Welt.',                             author: 'Ludwig Wittgenstein' },
  { text: 'Wer viele Sprachen spricht, hat viele Schlüssel zu einem Schloss.',                        author: 'Voltaire' },
  { text: 'Lache und die Welt lacht mit dir; weine und du weinst allein.',                            author: 'Ella Wheeler Wilcox' },
  { text: 'Diejenigen, die verrückt genug sind zu denken, sie können die Welt verändern, sind diejenigen, die es tun.', author: 'Steve Jobs' },
  { text: 'Innovation unterscheidet zwischen einem Anführer und einem Mitläufer.',                    author: 'Steve Jobs' },
  { text: 'Das Wichtigste ist, niemals aufzuhören zu fragen.',                                        author: 'Albert Einstein' },
  { text: 'Nicht die Intelligenz bestimmt unseren Erfolg, sondern unser Wille, die Dinge anzugehen.', author: 'Unbekannt' },
  { text: 'Nur wer sein Ziel kennt, findet den Weg.',                                                 author: 'Laozi' },
  { text: 'Eine Reise von tausend Meilen beginnt mit dem ersten Schritt.',                            author: 'Laozi' },
  { text: 'Behandle andere so, wie du selbst behandelt werden möchtest.',                             author: 'Konfuzius' },
  { text: 'Derjenige, der fragt, ist für fünf Minuten ein Dummkopf; derjenige, der nicht fragt, bleibt es für immer.', author: 'Chinesisches Sprichwort' },
  { text: 'Wenn der Wind der Veränderung weht, bauen die einen Mauern, die anderen Windmühlen.',      author: 'Chinesisches Sprichwort' },
  { text: 'Man muss nicht schnell sein, man muss nur immer weitergehen.',                             author: 'Chinesisches Sprichwort' },
  { text: 'Fehler sind der Beweis, dass du es versucht hast.',                                        author: 'Unbekannt' },
  { text: 'Genieße das Leben täglich, nicht nur am Wochenende.',                                      author: 'Unbekannt' },
  { text: 'Sei nicht derjenige, der aufgehört hat zu lernen.',                                        author: 'Henry Ford' },
  { text: 'Zusammenkommen ist ein Anfang, zusammenbleiben ein Fortschritt, zusammenarbeiten ein Erfolg.', author: 'Henry Ford' },
  { text: 'Ob du glaubst, du kannst etwas tun oder nicht — in beiden Fällen hast du recht.',         author: 'Henry Ford' },
  { text: 'Wenn du denkst, du hast alles unter Kontrolle, bist du nicht schnell genug.',              author: 'Mario Andretti' },
  { text: 'Der einzige Weg, großartige Arbeit zu leisten, ist, zu lieben, was man tut.',             author: 'Steve Jobs' },
  { text: 'Bleibe hungrig, bleibe unklug.',                                                            author: 'Steve Jobs' },
  { text: 'Das Herz hat seine Gründe, die die Vernunft nicht kennt.',                                 author: 'Blaise Pascal' },
  { text: 'Man muss aus jedem Augenblick das Beste machen.',                                          author: 'Immanuel Kant' },
  { text: 'Wage es, weise zu sein.',                                                                   author: 'Horaz' },
  { text: 'Nutze den Tag.',                                                                            author: 'Horaz' },
  { text: 'Wer mit Ungeheuern kämpft, mag zusehen, dass er nicht dabei selbst zum Ungeheuer wird.',  author: 'Friedrich Nietzsche' },
  { text: 'Was mich nicht umbringt, macht mich stärker.',                                             author: 'Friedrich Nietzsche' },
  { text: 'Ohne Musik wäre das Leben ein Irrtum.',                                                    author: 'Friedrich Nietzsche' },
  { text: 'Je mehr ich lerne, desto mehr erkenne ich, wie wenig ich weiß.',                          author: 'Sokrates' },
  { text: 'Das Wesen der Weisheit ist es, zu wissen, was man als nächstes tun soll.',                author: 'Herbert Hoover' },
  { text: 'Kritik ist einfach — Kunst ist schwierig.',                                                author: 'Philippe Destouches' },
  { text: 'Manchmal muss man schweigen, damit die Wahrheit sprechen kann.',                           author: 'Unbekannt' },
  { text: 'Nicht was wir erleben, sondern wie wir es erleben, macht unser Schicksal aus.',            author: 'Marie von Ebner-Eschenbach' },
  { text: 'Man muss das Herz mit dem Verstand und den Verstand mit dem Herzen regieren.',             author: 'Marie von Ebner-Eschenbach' },
  { text: 'Wie man in den Wald hineinruft, so schallt es heraus.',                                    author: 'Sprichwort' },
  { text: 'Selbst der längste Marsch beginnt mit einem einzigen Schritt.',                            author: 'Mao Zedong' },
  { text: 'Das Gras ist auf der anderen Seite immer grüner.',                                         author: 'Sprichwort' },
  { text: 'Träume groß, fang klein an, handle jetzt.',                                                author: 'Robin Sharma' },
  { text: 'Der größte Fehler, den man machen kann, ist, Angst zu haben, einen zu machen.',            author: 'Elbert Hubbard' },
  { text: 'Perfektion ist nicht dann erreicht, wenn man nichts mehr hinzufügen kann, sondern wenn man nichts mehr weglassen kann.', author: 'Antoine de Saint-Exupéry' },
  { text: 'Gib jeden Tag die Möglichkeit, der schönste deines Lebens zu sein.',                       author: 'Mark Twain' },
  { text: 'Wenn du immer tust, was du immer getan hast, wirst du immer das bekommen, was du immer bekommen hast.', author: 'Henry Ford' },
];

let quoteIndex = Math.floor(Math.random() * QUOTES.length);

// Sprichwort-Rekombinator — zwei unabhängige Listen, jede Kombination grammatisch korrekt.
// Alle F-Teile sind "Wer …,"-Einleitungen; alle S-Teile passen als Hauptsatz-Fortsetzung dazu.
// Neue Einträge einfach ans jeweilige Array anhängen.
const PROV_F = [
  'Wer rastet,',
  'Wer zuletzt lacht,',
  'Wer anderen eine Grube gräbt,',
  'Wer nicht wagt,',
  'Wer A sagt,',
  'Wer suchet,',
  'Wer den Pfennig nicht ehrt,',
  'Wer früh aufsteht,',
  'Wer Wind sät,',
  'Wer einmal lügt,',
  'Wer im Glashaus sitzt,',
  'Wer nichts weiß,',
  'Wer die Wahl hat,',
  'Wer hoch steigt,',
  'Wer wagt,',
  'Wer lügt,',
  'Wer teilt,',
  'Wer zweimal misst,',
  'Wer schweigt,',
  'Wer gut schmiert,',
  'Wer schläft,',
  'Wer fragt,',
  'Wer kämpft,',
  'Wer gibt,',
  'Wer anderen hilft,',
  'Wer alles will,',
  'Wer zu viel verspricht,',
  'Wer die Augen offen hält,',
  'Wer gerne lacht,',
  'Wer das Glück sucht,',
  'Wer anderen vertraut,',
  'Wer mutig ist,',
  'Wer immer wartet,',
  'Wer den Mut verliert,',
  'Wer klug ist,',
  'Wer den Schaden hat,',
  'Wer zu spät kommt,',
  'Wer aufgibt,',
  'Wer niemals zweifelt,',
  'Wer seinen Feind kennt,',
  'Wer Gutes tut,',
  'Wer aus Fehlern lernt,',
  'Wer die Wahrheit spricht,',
  'Wer zufrieden ist,',
  'Wer anderen zuhört,',
  'Wer sich selbst treu bleibt,',
  'Wer viel redet,',
  'Wer das Beste gibt,',
  'Wer Geduld hat,',
  'Wer bescheiden ist,',
  'Wer die Hoffnung aufgibt,',
  'Wer den ersten Schritt wagt,',
  'Wer auf seinen Verstand vertraut,',
  'Wer keine Fehler macht,',
  'Wer dem Wind trotzt,',
  'Wer auf sein Bauchgefühl hört,',
  'Wer anderen die Wahrheit sagt,',
  'Wer die Vergangenheit nicht kennt,',
  'Wer fremden Rat annimmt,',
  'Wer stets auf andere wartet,',
  'Wer das Herz am rechten Fleck hat,',
  'Wer seinen Weg kennt,',
  'Wer andere überzeugen will,',
  'Wer niemals ruhig ist,',
  'Wer zuerst kommt,',
];

const PROV_S = [
  'lacht am besten.',
  'fällt selbst hinein.',
  'wird Sturm ernten.',
  'hat die Qual.',
  'kann tief fallen.',
  'gewinnt.',
  'schneidet einmal richtig.',
  'hat schon halb gewonnen.',
  'sündigt nicht.',
  'muss auch B sagen.',
  'ist des Talers nicht wert.',
  'soll nicht mit Steinen werfen.',
  'muss alles glauben.',
  'findet, was er sucht.',
  'den küsst das Glück.',
  'dem glaubt man nicht.',
  'der rostet.',
  'der stiehlt.',
  'der findet.',
  'hat mehr.',
  'hat alles verloren.',
  'trägt die Verantwortung.',
  'kommt nicht weit.',
  'kommt ans Ziel.',
  'verdient sein Glück.',
  'spart doppelt.',
  'schläft ruhig.',
  'hat immer recht.',
  'verliert sich selbst.',
  'lebt ohne Reue.',
  'muss am Ende büssen.',
  'wird selten enttäuscht.',
  'kennt den wahren Preis.',
  'trägt die Krone.',
  'bringt den Stein ins Rollen.',
  'braucht sich um den Spott nicht zu sorgen.',
  'erntet, was er gesät hat.',
  'hat die halbe Miete.',
  'kommt immer zu spät.',
  'trägt sein Schicksal selbst.',
  'hat den längeren Atem.',
  'bleibt auf der Strecke.',
  'geht seinen eigenen Weg.',
  'sieht weiter als andere.',
  'muss die Konsequenzen tragen.',
  'hat nichts zu verlieren.',
  'findet immer Verbündete.',
  'übersieht das Wesentliche.',
  'macht aus jeder Not eine Tugend.',
  'kommt durch jede Krise.',
  'wird nie vergessen.',
  'hat nichts zu verstecken.',
  'wächst an seinen Aufgaben.',
  'braucht keine Entschuldigung.',
  'kennt keinen Stillstand.',
  'trägt nichts davon.',
  'muss mit sich selbst im Reinen sein.',
  'geht gestärkt daraus hervor.',
  'muss auf sein Gewissen hören.',
  'findet keinen Frieden.',
  'mahlt zuerst.',
  'hat das letzte Wort.',
  'dem ist nicht zu helfen.',
  'muss zweimal zahlen.',
  'den holt die Vergangenheit ein.',
];

let lastProvFI = -1, lastProvSI = -1;

function getRecomboProverb() {
  let fi, si;
  do {
    fi = Math.floor(Math.random() * PROV_F.length);
    si = Math.floor(Math.random() * PROV_S.length);
  } while (fi === lastProvFI && si === lastProvSI);
  lastProvFI = fi; lastProvSI = si;
  return PROV_F[fi] + ' ' + PROV_S[si];
}

function renderQuote(text, author) {
  const tEl = document.getElementById('quoteText');
  const aEl = document.getElementById('quoteAuthor');
  if (!tEl) return;
  tEl.textContent = text;
  aEl.textContent = author;
}

function initQuote() {
  const q = QUOTES[quoteIndex];
  renderQuote(q.text, q.author);
  const btn = document.getElementById('quoteReroll');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const tEl = document.getElementById('quoteText');
    const aEl = document.getElementById('quoteAuthor');
    tEl.style.opacity = '0';
    aEl.style.opacity = '0';
    btn.classList.add('spinning');
    setTimeout(() => btn.classList.remove('spinning'), 420);
    setTimeout(() => {
      renderQuote(getRecomboProverb(), 'Sprichwort-Generator');
      tEl.style.opacity = '';
      aEl.style.opacity = '';
    }, 180);
  });
}

initQuote();

// ============================================================
//  FLOATING WINDOWS  (Games / Rechner / Stoppuhr)
//  Generisches System: fwToggle / fwOpen / fwClose / fwMin / fwMax
//  Jedes Fenster: <div id="win-NAME" class="fwin" data-w data-h>
// ============================================================
const FW       = { state: {}, z: 8000, focused: null };
const FW_HOOKS = {};   // name -> { open(), close(), pause(), key(e) }

function fwEl(n)    { return document.getElementById('win-' + n); }
function fwState(n) { return FW.state[n] || (FW.state[n] = { minimized:false, maximized:false, prev:{}, ready:false }); }
function fwIsOpen(n){ const w = fwEl(n); return !!w && w.style.display === 'flex' && !w._closing; }

// --- Bewegung der Fenster (nur mit "Animationen & Effekte") ---
// Fenster fliegen aus ihrem Button heraus und wieder hinein
const FW_ORIGIN = { settings: '.settings-icon', games: '#gameBtn', calc: '#calcBtn', stopwatch: '#stopwatchBtn',
                    words: '#wordsBtn', weather: '#weatherWeek' };
function fwAnimated() { return document.body.classList.contains('motion-on'); }

function fwOriginDelta(n, w) {
  const src = document.querySelector(FW_ORIGIN[n]);
  const r = w.getBoundingClientRect();
  if (!src) return { dx: 0, dy: 40 };
  const b = src.getBoundingClientRect();
  return { dx: (b.left + b.width / 2) - (r.left + r.width / 2), dy: (b.top + b.height / 2) - (r.top + r.height / 2) };
}

function fwAnimOpen(n, w) {
  const { dx, dy } = fwOriginDelta(n, w);
  w.animate([
    { transformOrigin: '50% 50%', transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0 },
    { opacity: 1, offset: 0.3 },
    { transformOrigin: '50% 50%', transform: 'none', opacity: 1 },
  ], { duration: 560, easing: 'cubic-bezier(.2, 1.25, .35, 1)' });
}

// FLIP: Grössen-/Positionswechsel (Minimieren, Maximieren) weich animieren statt springen
function fwFlip(w, change) {
  if (!fwAnimated() || w.style.display !== 'flex') { change(); return; }
  const a = w.getBoundingClientRect();
  change();
  const b = w.getBoundingClientRect();
  if (!b.width || !b.height) return;
  w.animate([
    { transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` },
    { transformOrigin: '0 0', transform: 'none' },
  ], { duration: 420, easing: 'cubic-bezier(.2, 1.15, .35, 1)' });
}

function fwToggle(n) { fwIsOpen(n) ? fwClose(n) : fwOpen(n); }

function fwOpen(n) {
  const w = fwEl(n); if (!w) return;
  const s = fwState(n);
  if (!w.style.left) {                      // erstes Öffnen → zentrieren
    const W = +w.dataset.w || 400, H = +w.dataset.h || 400;
    w.style.width  = W + 'px'; w.style.height = H + 'px';
    w.style.left   = Math.max(0, (window.innerWidth  - W) / 2 + (Object.keys(FW.state).length - 1) * 30) + 'px';
    w.style.top    = Math.max(0, (window.innerHeight - H) / 2 + (Object.keys(FW.state).length - 1) * 30) + 'px';
  }
  const wasHidden = w.style.display !== 'flex' || !!w._closing;
  if (w._closing) { const c = w._closing; w._closing = null; c.cancel(); }   // Schliessen abbrechen
  w.style.display = 'flex';
  if (!s.ready) {
    s.ready = true;
    fwInitDrag(n);
    w.addEventListener('mousedown', e => {
      fwFocus(n);
      if (e.target.closest('button')) e.preventDefault();   // Buttons nicht fokussieren → Tasten bleiben beim Spiel
    }, true);
  }
  fwFocus(n);
  if (wasHidden && fwAnimated()) fwAnimOpen(n, w);
  FW_HOOKS[n]?.open?.();
}

function fwClose(n) {
  const w = fwEl(n); if (!w || !fwIsOpen(n)) return;
  FW_HOOKS[n]?.close?.();
  if (FW.focused === n) FW.focused = null;
  if (!fwAnimated()) { w.style.display = 'none'; return; }
  // Zurück in den Button fliegen, danach erst ausblenden
  const { dx, dy } = fwOriginDelta(n, w);
  const a = w.animate([
    { transformOrigin: '50% 50%', transform: 'none', opacity: 1 },
    { transformOrigin: '50% 50%', transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0 },
  ], { duration: 280, easing: 'cubic-bezier(.55, 0, .8, .2)', fill: 'forwards' });
  w._closing = a;
  a.onfinish = () => {
    if (w._closing !== a) return;   // inzwischen wieder geöffnet
    w._closing = null;
    w.style.display = 'none';
    a.cancel();
  };
}

function fwFocus(n) {
  const w = fwEl(n); if (!w) return;
  // Kleiner "Pop", wenn ein schon offenes Fenster nach vorne geholt wird
  if (FW.focused !== n && fwAnimated() && w.style.display === 'flex' && !w._closing) {
    w.animate([{ scale: '1' }, { scale: '1.015' }, { scale: '1' }], { duration: 240, easing: 'ease-out' });
  }
  FW.focused = n;
  w.style.zIndex = ++FW.z;
  document.querySelectorAll('.fwin').forEach(x => x.classList.toggle('fw-focused', x === w));
}

function fwMin(n) {
  const w = fwEl(n), s = fwState(n); if (!w) return;
  fwFlip(w, () => {
    if (s.maximized) fwMaxToggle(w, s);
    s.minimized = !s.minimized;
    w.classList.toggle('fw-minimized', s.minimized);
    w.style.resize = s.minimized ? 'none' : 'both';
  });
  if (s.minimized) FW_HOOKS[n]?.pause?.();
}

function fwMax(n) {
  const w = fwEl(n), s = fwState(n); if (!w) return;
  fwFlip(w, () => {
    if (s.minimized) { s.minimized = false; w.classList.remove('fw-minimized'); }
    fwMaxToggle(w, s);
  });
}

function fwMaxToggle(w, s) {
  // eventuelles Nachwackeln vom Ziehen beenden
  w.style.transform = '';
  if (w._ph) { w._ph.lag = 0; w._ph.sy = 1; w._ph.v.lag = w._ph.v.sy = 0; fwApplyJelly(w, w._ph); }
  if (!s.maximized) {
    s.prev = { left: w.style.left, top: w.style.top, width: w.style.width, height: w.style.height };
    w.style.left = '0'; w.style.top = '0';
    w.style.width = '100vw'; w.style.height = '100vh';
    w.style.resize = 'none';
    s.maximized = true;
  } else {
    Object.assign(w.style, s.prev);
    w.style.resize = 'both';
    s.maximized = false;
  }
}

function fwInitDrag(n) {
  const w = fwEl(n), bar = w?.querySelector('.fw-titlebar');
  if (!bar) return;
  // Physik-Zustand: Position, Geschwindigkeit (für Werfen) und Gummi-Verformung
  // (lag = wie weit die Unterkante seitlich zurückbleibt in px, sy = vertikale Stauchung/Streckung)
  const ph = w._ph = { x: 0, y: 0, vx: 0, vy: 0, lag: 0, sy: 1, v: { lag: 0, sy: 0 }, bar, n,
                       dragging: false, lastMove: 0, raf: 0, last: 0 };

  bar.addEventListener('mousedown', e => {
    if (e.target.closest('.gwc') || fwState(n).maximized) return;
    e.preventDefault();
    // offsetLeft/Top: bei position:fixed Viewport-Koordinaten, ohne die Verformung
    ph.x = w.offsetLeft; ph.y = w.offsetTop; ph.vx = ph.vy = 0;
    ph.dragging = true;
    const offX = e.clientX - ph.x, offY = e.clientY - ph.y;
    let lastX = e.clientX, lastY = e.clientY;
    ph.lastMove = performance.now();

    const move = ev => {
      const now = performance.now(), dt = Math.max(1, now - ph.lastMove) / 1000;
      ph.vx = ph.vx * 0.5 + ((ev.clientX - lastX) / dt) * 0.5;
      ph.vy = ph.vy * 0.5 + ((ev.clientY - lastY) / dt) * 0.5;
      lastX = ev.clientX; lastY = ev.clientY; ph.lastMove = now;
      ph.x = ev.clientX - offX;
      ph.y = ev.clientY - offY;
      fwClampPos(w, ph, false);
      fwKick(w);
    };
    const up = () => {
      ph.dragging = false;
      if (performance.now() - ph.lastMove > 80) ph.vx = ph.vy = 0;   // ohne Schwung losgelassen
      if (!fwAnimated()) ph.vx = ph.vy = 0;
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      fwKick(w);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  });
  bar.addEventListener('dblclick', e => { if (!e.target.closest('.gwc')) fwMax(n); });
}

// Position im erlaubten Bereich halten (wie bisher: Titelleiste bleibt greifbar);
// bounce=true → beim Gleiten sanft von den Rändern abprallen
function fwClampPos(w, ph, bounce) {
  const minX = -w.offsetWidth + 60, maxX = innerWidth - 60, maxY = innerHeight - 34;
  if (ph.x < minX) { ph.x = minX; if (bounce) ph.vx = Math.abs(ph.vx) * 0.4; }
  if (ph.x > maxX) { ph.x = maxX; if (bounce) ph.vx = -Math.abs(ph.vx) * 0.4; }
  if (ph.y < 0)    { ph.y = 0;    if (bounce) ph.vy = Math.abs(ph.vy) * 0.4; }
  if (ph.y > maxY) { ph.y = maxY; if (bounce) ph.vy = -Math.abs(ph.vy) * 0.4; }
  w.style.left = ph.x + 'px';
  w.style.top  = ph.y + 'px';
}

function fwKick(w) {
  const ph = w._ph;
  if (!fwAnimated()) { ph.lag = 0; ph.sy = 1; fwApplyJelly(w, ph); return; }
  if (ph.raf) return;
  ph.last = performance.now();
  ph.raf = requestAnimationFrame(t => fwPhysStep(w, t));
}

function fwPhysStep(w, now) {
  const ph = w._ph;
  ph.raf = 0;
  const dt = Math.min(0.033, (now - ph.last) / 1000);
  ph.last = now;
  let busy = ph.dragging;

  if (ph.dragging) {
    // Maus steht still → Schwung abklingen lassen, damit das Fenster ausschwingt
    if (now - ph.lastMove > 40) { const f = Math.exp(-dt * 12); ph.vx *= f; ph.vy *= f; }
  } else if (Math.hypot(ph.vx, ph.vy) > 15) {
    // Geworfen: weitergleiten mit Reibung
    ph.x += ph.vx * dt; ph.y += ph.vy * dt;
    const f = Math.exp(-dt * 5);
    ph.vx *= f; ph.vy *= f;
    fwClampPos(w, ph, true);
    busy = true;
  } else {
    ph.vx = ph.vy = 0;
  }

  // Gummi: Die Titelleiste klebt an der Maus, der Fensterkörper hängt im Bogen hinterher.
  // Nach rechts ziehen → Unterkante bleibt links zurück (lag > 0);
  // nach unten ziehen → Körper wird gestaucht, nach oben → gestreckt.
  const maxLag = w.offsetHeight * 0.16;
  const lagT = Math.max(-maxLag, Math.min(maxLag, ph.vx * 0.07));
  const syT  = Math.max(0.92, Math.min(1.08, 1 - ph.vy * 0.00006));
  busy = springStep(ph, 'lag', lagT, dt) || busy;
  busy = springStep(ph, 'sy', syT, dt) || busy;
  fwApplyJelly(w, ph);

  if (busy) ph.raf = requestAnimationFrame(t => fwPhysStep(w, t));
}

// --- Runde Biegung per SVG-Verschiebungsfilter ---
// Die Map ist ein senkrechter Verlauf: Rot = 0.5 (keine Verschiebung) an der Oberkante bis 1.0
// an der Unterkante, quadratisch → jede Zeile wird ~ (y/h)² verschoben = weicher Bogen.
// Filterbereich: 25 % links/rechts und 10 % oben/unten Rand, damit Verschobenes sichtbar bleibt.
const JELLY_PAD_X = 0.25, JELLY_PAD_Y = 0.1;
const JELLY_MAP = (() => {
  let stops = '';
  for (let i = 0; i <= 24; i++) {
    const o = i / 24;
    const t = Math.max(0, Math.min(1, o * (1 + 2 * JELLY_PAD_Y) - JELLY_PAD_Y));   // Map-Position → Fensterhöhe 0..1
    const r = Math.round((0.5 + 0.5 * t * t) * 255);
    stops += `<stop offset='${o.toFixed(4)}' stop-color='rgb(${r},128,128)'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='8' height='240' preserveAspectRatio='none'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>${stops}</linearGradient></defs>` +
    `<rect width='8' height='240' fill='url(#g)'/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
})();

function fwJellyFilter(ph) {
  if (ph.filter) return ph.filter;
  const NS = 'http://www.w3.org/2000/svg';
  let defs = document.getElementById('fwJellyDefs');
  if (!defs) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    defs = document.createElementNS(NS, 'defs');
    defs.id = 'fwJellyDefs';
    svg.appendChild(defs);
    document.body.appendChild(svg);
  }
  const f = document.createElementNS(NS, 'filter');
  f.id = 'fwJelly-' + ph.n;
  f.setAttribute('x', -JELLY_PAD_X); f.setAttribute('y', -JELLY_PAD_Y);
  f.setAttribute('width', 1 + 2 * JELLY_PAD_X); f.setAttribute('height', 1 + 2 * JELLY_PAD_Y);
  f.setAttribute('color-interpolation-filters', 'sRGB');   // Map-Werte unverändert übernehmen
  // Neutrale Grundfläche (128 = keine Verschiebung) über den ganzen Filterbereich. Ohne sie wären
  // Stellen, die die Map nicht abdeckt, durchsichtig = volle Verschiebung in x UND y →
  // Kopien von Fensterteilen ober- und unterhalb des Fensters
  const flood = document.createElementNS(NS, 'feFlood');
  flood.setAttribute('flood-color', 'rgb(128,128,128)');
  flood.setAttribute('result', 'neutral');
  const img = document.createElementNS(NS, 'feImage');
  img.setAttribute('href', JELLY_MAP);
  img.setAttribute('preserveAspectRatio', 'none');
  img.setAttribute('result', 'map');
  const comp = document.createElementNS(NS, 'feComposite');
  comp.setAttribute('in', 'map');
  comp.setAttribute('in2', 'neutral');
  comp.setAttribute('operator', 'over');
  comp.setAttribute('result', 'fullmap');
  const disp = document.createElementNS(NS, 'feDisplacementMap');
  disp.setAttribute('in', 'SourceGraphic');
  disp.setAttribute('in2', 'fullmap');
  disp.setAttribute('xChannelSelector', 'R');
  disp.setAttribute('yChannelSelector', 'B');   // Blau ist überall 128 → nie senkrecht verschieben
  f.append(flood, img, comp, disp);
  defs.appendChild(f);
  return (ph.filter = { img, disp, url: `url(#${f.id})` });
}

// Biegung (Filter) + vertikale Stauchung (scaleY ab Oberkante; die Titelleiste bekommt
// die Umkehrung und bleibt dadurch unverändert)
function fwApplyJelly(w, ph) {
  const bar = ph.bar;
  const bend = Math.abs(ph.lag) >= 0.3;
  if (bend) {
    const fl = fwJellyFilter(ph);
    const W = w.offsetWidth, H = w.offsetHeight;
    // Map muss den ganzen Filterbereich abdecken (sonst entstehen am Rand Geisterbilder)
    fl.img.setAttribute('x', -W * JELLY_PAD_X);          fl.img.setAttribute('y', -H * JELLY_PAD_Y);
    fl.img.setAttribute('width', W * (1 + 2 * JELLY_PAD_X)); fl.img.setAttribute('height', H * (1 + 2 * JELLY_PAD_Y));
    // Verschiebung an der Unterkante = scale · (1.0 − 0.5) → scale = 2 · lag
    fl.disp.setAttribute('scale', (2 * ph.lag).toFixed(2));
    w.style.filter = fl.url;
  } else {
    w.style.filter = '';
  }
  if (Math.abs(ph.sy - 1) >= 0.0005) {
    w.style.transformOrigin = bar.style.transformOrigin = '50% 0';
    w.style.transform   = `scaleY(${ph.sy.toFixed(4)})`;
    bar.style.transform = `scaleY(${(1 / ph.sy).toFixed(4)})`;
  } else {
    w.style.transform = bar.style.transform = '';
  }
}

// Tastatur-Router: Tasten gehen an das zuletzt fokussierte, sichtbare Fenster
document.addEventListener('keydown', e => {
  const t = e.target;
  if (t && (t.matches('input, textarea, select, [contenteditable="true"]'))) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const n = FW.focused;
  if (!n || !fwIsOpen(n) || fwState(n).minimized) return;
  const handled = FW_HOOKS[n]?.key?.(e);
  if (handled === true) e.preventDefault();
});

// ------------------------------------------------------------
//  GAMES-FENSTER: Tabs
// ------------------------------------------------------------
const GAMES = {};                                   // name -> { init(), pause(), key(e) }
const TABS  = { games: 'minesweeper', words: 'wordle' };   // aktiver Tab pro Fenster

function switchGameTab(win, name) {
  const cur = TABS[win];
  if (name !== cur) GAMES[cur]?.pause?.();
  TABS[win] = name;
  const w = fwEl(win); if (!w) return;
  w.querySelectorAll('.gtab').forEach(t => t.classList.toggle('active', t.dataset.game === name));
  w.querySelectorAll('.gpanel').forEach(p => p.classList.toggle('active', p.id === 'gpanel-' + name));
  GAMES[name]?.init?.();
}

function tabWindowHooks(win) {
  return {
    open:  () => GAMES[TABS[win]]?.init?.(),
    close: () => GAMES[TABS[win]]?.pause?.(),
    pause: () => GAMES[TABS[win]]?.pause?.(),
    key:   e  => GAMES[TABS[win]]?.key?.(e),
  };
}
FW_HOOKS.games = tabWindowHooks('games');
FW_HOOKS.words = tabWindowHooks('words');

// Hilfsfunktionen
function shuffleArr(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lsNum(k) { return +localStorage.getItem(k) || 0; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// ------------------------------------------------------------
//  AUTO-FIT: Spielfelder an die Fenstergrösse anpassen
//  Misst den freien Platz im Panel und setzt daraus eine CSS-Variable
//  bzw. die Canvas-Auflösung. Ein ResizeObserver ruft das beim
//  Vergrössern/Verkleinern des Fensters erneut auf.
// ------------------------------------------------------------
function gPanelSpace(panel, board) {           // Platz, der dem Board-Element bleibt
  const cs  = getComputedStyle(panel);
  const gap = parseFloat(cs.rowGap) || 0;
  let used  = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  for (const n of panel.children) if (n !== board) used += n.offsetHeight + gap;
  return {
    w: panel.clientWidth  - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    h: panel.clientHeight - used,
  };
}
function gBoardSpace(panel, board) {           // abzüglich Rahmen und Innenabstand des Boards
  const s = gPanelSpace(panel, board), b = getComputedStyle(board);
  const x = parseFloat(b.paddingLeft) + parseFloat(b.paddingRight)  + parseFloat(b.borderLeftWidth) + parseFloat(b.borderRightWidth);
  const y = parseFloat(b.paddingTop)  + parseFloat(b.paddingBottom) + parseFloat(b.borderTopWidth)  + parseFloat(b.borderBottomWidth);
  return { w: Math.max(0, s.w - x), h: Math.max(0, s.h - y) };
}
function gFitGrid(panelId, boardSel, cols, rows, varName, opts = {}) {
  const el = document.getElementById(panelId); if (!el || el.clientWidth < 60) return;
  const board = el.querySelector(boardSel);    if (!board) return;
  const { gap = 0, min = 12, max = 999 } = opts;
  const s = gBoardSpace(el, board);
  const size = Math.floor(Math.min((s.w - (cols - 1) * gap) / cols, (s.h - (rows - 1) * gap) / rows));
  board.style.setProperty(varName, Math.max(min, Math.min(max, size)) + 'px');
}
function gFitCanvas(panelId, canvasId, cols, rows, opts = {}) {
  const el = document.getElementById(panelId), cv = document.getElementById(canvasId);
  if (!el || !cv || el.clientWidth < 60) return false;
  const board = cv.closest('.g-board'); if (!board) return false;
  const outer = board.parentElement === el ? board : board.parentElement;   // .tet-wrap o. .g-board
  const s = gPanelSpace(el, outer), bs = getComputedStyle(board);
  const bx = parseFloat(bs.paddingLeft) + parseFloat(bs.paddingRight)  + parseFloat(bs.borderLeftWidth) + parseFloat(bs.borderRightWidth);
  const by = parseFloat(bs.paddingTop)  + parseFloat(bs.paddingBottom) + parseFloat(bs.borderTopWidth)  + parseFloat(bs.borderBottomWidth);
  const cell = Math.min((s.w - bx - (opts.reserveW || 0)) / cols, (s.h - by) / rows);
  const k = Math.max(opts.min || 8, Math.min(opts.max || 40, Math.floor(cell)));
  const w = k * cols, h = k * rows;
  if (cv.width === w && cv.height === h) return false;
  cv.width = w; cv.height = h;                 // echte Auflösung → bleibt scharf
  return true;
}
const G_FIT = {};                              // panelId -> fit()
function gFitAll() {
  for (const id in G_FIT) {
    const p = document.getElementById(id);
    if (p && p.classList.contains('active') && p.clientWidth > 60) G_FIT[id]();
  }
}
window.addEventListener('load', () => {
  document.querySelectorAll('.game-body').forEach(b => new ResizeObserver(gFitAll).observe(b));
  gFitAll();
});


// ============================================================
//  MINESWEEPER
// ============================================================
let ms = null;
const MS_CLR = ['','#5c9cf5','#4caf50','#f44336','#7986cb','#ff8a65','#26c6da','#aaa','#757575'];
const MS_LEVELS = {
  leicht: { name: 'Leicht', rows:  9, cols:  9, mines:  10 },
  mittel: { name: 'Mittel', rows: 16, cols: 16, mines:  40 },
  schwer: { name: 'Schwer', rows: 16, cols: 30, mines:  99 },
  extrem: { name: 'Extrem', rows: 20, cols: 30, mines: 145 },
};

function initMinesweeper() {
  const el = document.getElementById('gpanel-minesweeper');
  if (!el || ms) { renderMinesweeper(); return; }
  newMinesweeperGame(localStorage.getItem('msLevel') || 'leicht');
}

function newMinesweeperGame(level) {
  if (ms?.timerRef) clearInterval(ms.timerRef);
  const key = MS_LEVELS[level] ? level : (ms?.level || 'leicht');
  const L = MS_LEVELS[key];
  localStorage.setItem('msLevel', key);
  ms = {
    level: key, rows: L.rows, cols: L.cols, totalMines: L.mines,
    board: Array.from({length:L.rows}, () => Array.from({length:L.cols}, () =>
      ({ mine:false, revealed:false, flagged:false, count:0 }))),
    revealed:0, flags:0, gameOver:false, won:false, newBest:false,
    firstClick:true, seconds:0, timerRef:null
  };
  renderMinesweeper();
}

function msPlaceMines(er, ec) {
  let placed = 0;
  while (placed < ms.totalMines) {
    const r = Math.floor(Math.random() * ms.rows);
    const c = Math.floor(Math.random() * ms.cols);
    if (!ms.board[r][c].mine && !(Math.abs(r-er)<=1 && Math.abs(c-ec)<=1)) {
      ms.board[r][c].mine = true; placed++;
    }
  }
  for (let r=0;r<ms.rows;r++) for (let c=0;c<ms.cols;c++) {
    if (ms.board[r][c].mine) continue;
    let n=0;
    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
      const nr=r+dr,nc=c+dc;
      if (nr>=0&&nr<ms.rows&&nc>=0&&nc<ms.cols&&ms.board[nr][nc].mine) n++;
    }
    ms.board[r][c].count = n;
  }
}

function msWin() {
  ms.won = true; ms.gameOver = true; clearInterval(ms.timerRef);
  const key = 'msBest_' + ms.level, prev = lsNum(key);
  if (!prev || ms.seconds < prev) { localStorage.setItem(key, ms.seconds); ms.newBest = true; }
}

function msReveal(r,c) {
  if (!ms || ms.gameOver) return;
  const cell = ms.board[r][c];
  if (cell.flagged) return;
  if (cell.revealed) { msChord(r,c); return; }
  if (ms.firstClick) {
    ms.firstClick = false;
    msPlaceMines(r,c);
    ms.timerRef = setInterval(() => {
      ms.seconds = Math.min(ms.seconds+1,999);
      const el = document.getElementById('ms-timer');
      if (el) el.textContent = String(ms.seconds).padStart(3,'0');
    },1000);
  }
  if (cell.mine) {
    cell.revealed = true; ms.gameOver = true; clearInterval(ms.timerRef);
    renderMinesweeper(true); return;
  }
  // Flood-Fill iterativ über einen Stack — Rekursion wäre auf grossen Feldern zu langsam
  const stack = [[r,c]];
  while (stack.length) {
    const [cr,cc] = stack.pop(), cur = ms.board[cr][cc];
    if (cur.revealed || cur.flagged || cur.mine) continue;
    cur.revealed = true; ms.revealed++;
    if (cur.count === 0)
      for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
        const nr=cr+dr, nc=cc+dc;
        if (nr>=0&&nr<ms.rows&&nc>=0&&nc<ms.cols&&!ms.board[nr][nc].revealed) stack.push([nr,nc]);
      }
  }
  if (ms.revealed === ms.rows*ms.cols - ms.totalMines) msWin();
  renderMinesweeper();
}

// Klick auf eine aufgedeckte Zahl: deckt die Nachbarn auf, wenn genug Flaggen gesetzt sind
function msChord(r,c) {
  const cell = ms.board[r][c];
  if (!cell.count || ms.gameOver) return;
  let flags = 0; const open = [];
  for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
    if (!dr && !dc) continue;
    const nr=r+dr, nc=c+dc;
    if (nr<0||nr>=ms.rows||nc<0||nc>=ms.cols) continue;
    const n = ms.board[nr][nc];
    if (n.flagged) flags++;
    else if (!n.revealed) open.push([nr,nc]);
  }
  if (flags !== cell.count || !open.length) return;
  for (const [nr,nc] of open) { msReveal(nr,nc); if (ms.gameOver) return; }
}

function msFlag(r,c) {
  const cell=ms.board[r][c];
  if (cell.revealed||ms.gameOver) return;
  cell.flagged=!cell.flagged; ms.flags+=cell.flagged?1:-1;
  renderMinesweeper();
}

function msFit() {
  gFitGrid('gpanel-minesweeper', '.g-board', ms?.cols || 9, ms?.rows || 9, '--ms-cell',
           { gap: 2, min: 13, max: 46 });
}

function renderMinesweeper(lost=false) {
  const el = document.getElementById('gpanel-minesweeper');
  if (!el||!ms) return;
  const left = ms.totalMines - ms.flags;
  const leftStr = left < 0 ? '-' + String(Math.abs(left)).padStart(2,'0') : String(left).padStart(3,'0');
  const face = ms.won?'😎':ms.gameOver?'😵':'🙂';
  const best = lsNum('msBest_' + ms.level);
  let grid='';
  for (let r=0;r<ms.rows;r++) {
    grid+='<div class="ms-row">';
    for (let c=0;c<ms.cols;c++) {
      const cell=ms.board[r][c]; let cls='ms-cell',txt='';
      if (cell.revealed) {
        cls+=' ms-revealed';
        if (cell.mine) { cls+=' ms-mine'; txt='💣'; }
        else if (cell.count>0) txt=`<span style="color:${MS_CLR[cell.count]}">${cell.count}</span>`;
      } else if (cell.flagged) { txt='🚩'; }
      else if (lost&&cell.mine) { cls+=' ms-mine-hidden'; txt='💣'; }
      grid+=`<div class="${cls}" data-r="${r}" data-c="${c}">${txt}</div>`;
    }
    grid+='</div>';
  }
  const levels = Object.entries(MS_LEVELS).map(([k,L]) =>
    `<button class="seg-btn${ms.level===k?' active':''}" onclick="newMinesweeperGame('${k}')"
             title="${L.cols}×${L.rows} · ${L.mines} Minen">${L.name}</button>`).join('');
  const status = ms.won
    ? `<div class="ms-status ms-win">🎉 Gewonnen in ${ms.seconds}s!${ms.newBest?' Neuer Rekord!':''}</div>`
    : ms.gameOver
    ? '<div class="ms-status ms-lose">💥 Verloren!</div>'
    : `<div class="g-status">${ms.cols}×${ms.rows} · ${ms.totalMines} Minen${best?` · Rekord ${best}s`:''} · Rechtsklick = Flagge</div>`;
  el.innerHTML=`
    <div class="seg ms-levels">${levels}</div>
    <div class="ms-header">
      <div class="ms-counter">${leftStr}</div>
      <button class="ms-face" onclick="newMinesweeperGame()" title="Neues Spiel">${face}</button>
      <div class="ms-counter" id="ms-timer">${String(ms.seconds).padStart(3,'0')}</div>
    </div>
    <div class="g-board"><div class="ms-grid" id="ms-grid">${grid}</div></div>
    ${status}`;
  const g=document.getElementById('ms-grid');
  g?.addEventListener('click',e=>{const c=e.target.closest('.ms-cell');if(c)msReveal(+c.dataset.r,+c.dataset.c);});
  g?.addEventListener('contextmenu',e=>{e.preventDefault();const c=e.target.closest('.ms-cell');if(c)msFlag(+c.dataset.r,+c.dataset.c);});
  msFit();
}

// ============================================================
//  TIC-TAC-TOE  (Minimax KI)
// ============================================================
let ttt = null;

function initTicTacToe() {
  const el = document.getElementById('gpanel-tictactoe');
  if (!el) return;
  if (!ttt) newTicTacToeGame(); else renderTicTacToe();
}

function newTicTacToeGame() {
  ttt = {
    board: Array(9).fill(null), xTurn: true, gameOver: false,
    winner: null, winLine: [],
    scores: ttt ? ttt.scores : {X:0,O:0,D:0}
  };
  renderTicTacToe();
}

function tttResult(b) {
  for (const [a,x,c] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])
    if (b[a]&&b[a]===b[x]&&b[a]===b[c]) return {w:b[a],l:[a,x,c]};
  if (b.every(v=>v)) return {w:'D',l:[]};
  return null;
}

function tttMini(b,max,d=0) {
  const r=tttResult(b);
  if (r) return r.w==='O'?10-d:r.w==='X'?d-10:0;
  const moves=[];
  for (let i=0;i<9;i++) { if(b[i])continue; const n=[...b];n[i]=max?'O':'X';moves.push(tttMini(n,!max,d+1)); }
  return max?Math.max(...moves):Math.min(...moves);
}

function tttClickCell(i) {
  if (!ttt||ttt.board[i]||!ttt.xTurn||ttt.gameOver) return;
  ttt.board[i]='X';
  const r=tttResult(ttt.board);
  if (r) { ttt.gameOver=true;ttt.winner=r.w;ttt.winLine=r.l;if(r.w==='X')ttt.scores.X++;else ttt.scores.D++;renderTicTacToe();return; }
  ttt.xTurn=false; renderTicTacToe();
  setTimeout(()=>{
    if(ttt.gameOver)return;
    let best=-Infinity,bi=-1;
    for(let i=0;i<9;i++){if(ttt.board[i])continue;const n=[...ttt.board];n[i]='O';const s=tttMini(n,false);if(s>best){best=s;bi=i;}}
    ttt.board[bi]='O';
    const r2=tttResult(ttt.board);
    if(r2){ttt.gameOver=true;ttt.winner=r2.w;ttt.winLine=r2.l;if(r2.w==='O')ttt.scores.O++;else ttt.scores.D++;}
    else ttt.xTurn=true;
    renderTicTacToe();
  },350);
}

function renderTicTacToe() {
  const el=document.getElementById('gpanel-tictactoe');
  if(!el||!ttt)return;
  const cells=ttt.board.map((v,i)=>`
    <button class="ttt-cell${v?' ttt-'+v.toLowerCase():''}${ttt.winLine.includes(i)?' ttt-win':''}"
      onclick="tttClickCell(${i})" ${v||ttt.gameOver?'disabled':''}>${v||''}</button>`).join('');
  const status=ttt.gameOver
    ?(ttt.winner==='D'?'🤝 Unentschieden!':ttt.winner==='X'?'🎉 Du gewinnst!':'🤖 Computer gewinnt!')
    :(ttt.xTurn?'🎯 Du bist dran (X)':'⏳ Computer…');
  el.innerHTML=`
    <div class="ttt-scores">
      <div class="ttt-score"><span class="ttt-x-label">Du (X)</span><span class="ttt-score-num">${ttt.scores.X}</span></div>
      <div class="ttt-score"><span class="ttt-draw-label">Unentsch.</span><span class="ttt-score-num">${ttt.scores.D}</span></div>
      <div class="ttt-score"><span class="ttt-o-label">PC (O)</span><span class="ttt-score-num">${ttt.scores.O}</span></div>
    </div>
    <div class="ttt-status">${status}</div>
    <div class="ttt-grid">${cells}</div>
    <button class="ttt-restart" onclick="newTicTacToeGame()">Neu starten</button>`;
  G_FIT['gpanel-tictactoe']();
}

GAMES.minesweeper = { init: initMinesweeper };
GAMES.tictactoe   = { init: initTicTacToe };

// Spielfelder wachsen mit dem Fenster (ResizeObserver ruft gFitAll auf)
G_FIT['gpanel-minesweeper'] = msFit;
G_FIT['gpanel-tictactoe']   = () => gFitGrid('gpanel-tictactoe', '.ttt-grid',  3, 3, '--ttt-cell',   { gap: 6, min: 46, max: 140 });
G_FIT['gpanel-g2048']       = () => gFitGrid('gpanel-g2048',     '.grid2048',  4, 4, '--t2048-cell', { gap: 7, min: 44, max: 115 });
G_FIT['gpanel-memory']      = () => gFitGrid('gpanel-memory',    '.mem-grid',  4, 4, '--mem-cell',   { gap: 8, min: 46, max: 125 });
G_FIT['gpanel-sudoku']      = () => gFitGrid('gpanel-sudoku',    '.sud-grid',  9, 9, '--sud-cell',   { gap: 0, min: 24, max: 56 });
G_FIT['gpanel-snake']       = () => { if (gFitCanvas('gpanel-snake',  'snCanvas',  SN_N,  SN_N,  { min: 10, max: 30 })) snDraw();  };
G_FIT['gpanel-tetris']      = () => { if (gFitCanvas('gpanel-tetris', 'tetCanvas', TET_W, TET_H, { min: 12, max: 40, reserveW: 112 })) tetDraw(); };

// ============================================================
//  2048
// ============================================================
let g2048 = null;

function new2048() {
  g2048 = { b: Array(16).fill(0), score: 0, best: lsNum('best2048'), over: false, won: false, fresh: new Set(), merged: new Set() };
  add2048Tile(); add2048Tile();
  render2048();
}
function add2048Tile() {
  const e = []; g2048.b.forEach((v, i) => { if (!v) e.push(i); });
  if (!e.length) return;
  const i = e[Math.random() * e.length | 0];
  g2048.b[i] = Math.random() < 0.9 ? 2 : 4;
  g2048.fresh.add(i);
}
function canMove2048() {
  const b = g2048.b;
  for (let i = 0; i < 16; i++) {
    if (!b[i]) return true;
    const r = i >> 2, c = i & 3;
    if (c < 3 && b[i] === b[i + 1]) return true;
    if (r < 3 && b[i] === b[i + 4]) return true;
  }
  return false;
}
function move2048(dir) {   // 0 links · 1 oben · 2 rechts · 3 unten
  if (!g2048 || g2048.over) return;
  const b = g2048.b; let moved = false, gained = 0;
  const merged = new Set();
  for (let i = 0; i < 4; i++) {
    const line = [];
    for (let j = 0; j < 4; j++)
      line.push(dir === 0 ? i * 4 + j : dir === 2 ? i * 4 + (3 - j) : dir === 1 ? j * 4 + i : (3 - j) * 4 + i);
    const vals = line.map(k => b[k]).filter(v => v), out = [], mk = [];
    for (let k = 0; k < vals.length; k++) {
      if (vals[k] === vals[k + 1]) { mk.push(out.length); out.push(vals[k] * 2); gained += vals[k] * 2; k++; }
      else out.push(vals[k]);
    }
    while (out.length < 4) out.push(0);
    line.forEach((idx, k) => { if (b[idx] !== out[k]) moved = true; b[idx] = out[k]; if (mk.includes(k)) merged.add(idx); });
  }
  if (!moved) return;
  g2048.fresh = new Set(); g2048.merged = merged;
  g2048.score += gained;
  if (g2048.score > g2048.best) { g2048.best = g2048.score; localStorage.setItem('best2048', g2048.best); }
  add2048Tile();
  if (!g2048.won && b.includes(2048)) g2048.won = true;
  if (!canMove2048()) g2048.over = true;
  render2048();
}
function render2048() {
  const el = document.getElementById('gpanel-g2048'); if (!el || !g2048) return;
  const tiles = g2048.b.map((v, i) => `<div class="t2048 ${v ? 't-' + (v > 2048 ? 'big' : v) : ''}${g2048.fresh.has(i) ? ' new' : ''}${g2048.merged.has(i) ? ' merged' : ''}">${v || ''}</div>`).join('');
  el.innerHTML = `
    <div class="g-scores">
      <div class="g-score"><span class="g-score-lbl">Punkte</span><span class="g-score-num">${g2048.score}</span></div>
      <div class="g-score"><span class="g-score-lbl">Rekord</span><span class="g-score-num">${g2048.best}</span></div>
      <button class="g-btn" onclick="new2048()">Neu</button>
    </div>
    <div class="grid2048">${tiles}</div>
    <div class="g-status">${g2048.over ? '💀 Keine Züge mehr!' : g2048.won ? '🏆 2048 erreicht — weiter geht\'s!' : 'Pfeiltasten / WASD zum Schieben'}</div>`;
  G_FIT['gpanel-g2048']();
}
GAMES.g2048 = {
  init: () => g2048 ? render2048() : new2048(),
  key(e) {
    const m = { ArrowLeft:0, a:0, ArrowUp:1, w:1, ArrowRight:2, d:2, ArrowDown:3, s:3 }[e.key];
    if (m === undefined) { if (e.key === 'Enter' && g2048?.over) { new2048(); return true; } return false; }
    move2048(m); return true;
  },
};

// ============================================================
//  SNAKE  (Canvas)
// ============================================================
let sn = null;
const SN_N = 20, SN_CELL = 16;
function cssVar(n, fallback) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fallback; }
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function canvasOverlay(ctx, w, h, title, sub) {
  const k = Math.max(0.85, Math.min(2, w / 320));      // Text wächst mit dem Feld
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.round(22*k)}px system-ui, sans-serif`; ctx.fillText(title, w / 2, h / 2 - 4*k);
  if (sub) {
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = `${Math.round(12*k)}px system-ui, sans-serif`;
    ctx.fillText(sub, w / 2, h / 2 + 18*k);
  }
}

function newSnake() {
  if (sn?.timer) clearTimeout(sn.timer);
  sn = {
    body: [{x:10,y:10},{x:9,y:10},{x:8,y:10}], dir: {x:1,y:0}, next: {x:1,y:0},
    food: null, score: 0, best: lsNum('bestSnake'), speed: 170,
    running: false, over: false, timer: null,
  };
  snPlaceFood();
  snRenderHud(); snDraw();
}
function snPlaceFood() {
  let p;
  do { p = { x: Math.random() * SN_N | 0, y: Math.random() * SN_N | 0 }; }
  while (sn.body.some(s => s.x === p.x && s.y === p.y));
  sn.food = p;
}
function snStart() { if (!sn || sn.running || sn.over) return; sn.running = true; snRenderHud(); snTick(); }
function snPause() { if (!sn) return; sn.running = false; clearTimeout(sn.timer); snRenderHud(); snDraw(); }
function snTick() {
  if (!sn.running) return;
  sn.dir = sn.next;
  const h = { x: sn.body[0].x + sn.dir.x, y: sn.body[0].y + sn.dir.y };
  if (h.x < 0 || h.y < 0 || h.x >= SN_N || h.y >= SN_N || sn.body.some(s => s.x === h.x && s.y === h.y)) {
    sn.over = true; sn.running = false; snRenderHud(); snDraw(); return;
  }
  sn.body.unshift(h);
  if (h.x === sn.food.x && h.y === sn.food.y) {
    sn.score++;
    if (sn.score > sn.best) { sn.best = sn.score; localStorage.setItem('bestSnake', sn.best); }
    sn.speed = Math.max(55, sn.speed - 5);
    snPlaceFood(); snRenderHud();
  } else sn.body.pop();
  snDraw();
  sn.timer = setTimeout(snTick, sn.speed);
}
function snEnsurePanel() {
  const el = document.getElementById('gpanel-snake');
  if (el && !el.querySelector('#snCanvas')) {
    el.innerHTML = `
      <div class="g-scores" id="snHud"></div>
      <div class="g-board"><canvas id="snCanvas" class="g-canvas" width="${SN_N*SN_CELL}" height="${SN_N*SN_CELL}"></canvas></div>
      <div class="g-status" id="snStatus"></div>`;
    el.querySelector('#snCanvas').addEventListener('click', () => { if (sn?.over) newSnake(); else sn?.running ? snPause() : snStart(); });
  }
}
function snRenderHud() {
  const hud = document.getElementById('snHud'), st = document.getElementById('snStatus');
  if (!hud || !sn) return;
  hud.innerHTML = `
    <div class="g-score"><span class="g-score-lbl">Punkte</span><span class="g-score-num">${sn.score}</span></div>
    <div class="g-score"><span class="g-score-lbl">Rekord</span><span class="g-score-num">${sn.best}</span></div>
    <div class="g-score"><span class="g-score-lbl">Tempo</span><span class="g-score-num">${Math.round(1000/sn.speed)}</span></div>
    <button class="g-btn" onclick="newSnake()">Neu</button>`;
  st.textContent = sn.over ? '💀 Game Over — Enter für neu' : sn.running ? 'Leertaste = Pause' : '▶ Leertaste oder Klick zum Starten';
}
function snDraw() {
  const cv = document.getElementById('snCanvas'); if (!cv || !sn) return;
  const ctx = cv.getContext('2d'), C = cv.width / SN_N, u = C / 16, acc = cssVar('--accent-cyan', '#5ef0d3');
  ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < SN_N; x++) for (let y = 0; y < SN_N; y++) ctx.fillRect(x*C + C/2 - u/2, y*C + C/2 - u/2, u, u);
  // Futter mit Glow
  ctx.save(); ctx.shadowColor = '#ff5f57'; ctx.shadowBlur = 14*u; ctx.fillStyle = '#ff5f57';
  ctx.beginPath(); ctx.arc(sn.food.x*C + C/2, sn.food.y*C + C/2, C/2 - 3*u, 0, Math.PI*2); ctx.fill(); ctx.restore();
  // Körper: verblasst zum Schwanz hin
  const n = sn.body.length;
  for (let i = n - 1; i >= 1; i--) {
    const s = sn.body[i], t = i / Math.max(1, n - 1), pad = (1.5 + t * 2) * u;
    ctx.globalAlpha = 1 - t * 0.6; ctx.fillStyle = acc;
    rrect(ctx, s.x*C + pad, s.y*C + pad, C - pad*2, C - pad*2, 4*u); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Kopf mit Glow und Augen
  const h = sn.body[0], d = sn.dir;
  ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 12*u; ctx.fillStyle = acc;
  rrect(ctx, h.x*C + u, h.y*C + u, C - 2*u, C - 2*u, 5*u); ctx.fill(); ctx.restore();
  const ex = h.x*C + C/2 + d.x*2.5*u, ey = h.y*C + C/2 + d.y*2.5*u;
  const px = d.y !== 0 ? 3.5*u : 0, py = d.x !== 0 ? 3.5*u : 0;
  ctx.fillStyle = '#0b0d12';
  ctx.beginPath(); ctx.arc(ex + px, ey + py, 1.7*u, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(ex - px, ey - py, 1.7*u, 0, Math.PI*2); ctx.fill();
  if (sn.over) canvasOverlay(ctx, cv.width, cv.height, 'Game Over', `${sn.score} Punkte · Enter für neu`);
  else if (!sn.running) canvasOverlay(ctx, cv.width, cv.height, sn.score ? 'Pause' : '▶ Start', 'Leertaste oder Pfeiltaste');
}
GAMES.snake = {
  init()  { snEnsurePanel(); if (!sn) newSnake(); else snRenderHud(); G_FIT['gpanel-snake'](); snDraw(); },
  pause() { snPause(); },
  key(e) {
    if (!sn) return false;
    const d = { ArrowLeft:{x:-1,y:0}, a:{x:-1,y:0}, ArrowRight:{x:1,y:0}, d:{x:1,y:0},
                ArrowUp:{x:0,y:-1}, w:{x:0,y:-1}, ArrowDown:{x:0,y:1}, s:{x:0,y:1} }[e.key];
    if (d) {
      if (d.x !== -sn.dir.x || d.y !== -sn.dir.y) sn.next = d;
      if (!sn.running && !sn.over) snStart();
      return true;
    }
    if (e.key === ' ') { sn.over ? newSnake() : sn.running ? snPause() : snStart(); return true; }
    if (e.key === 'Enter' && sn.over) { newSnake(); return true; }
    return false;
  },
};

// ============================================================
//  MEMORY  (mit den Bildern aus dem Regen)
// ============================================================
let mem = null;

function newMemory() {
  const imgs = shuffleArr([...RAIN_IMGS, ...RAIN_IMGS]);
  mem = { cards: imgs.map(src => ({ src, open:false, done:false })), first:null, lock:false,
          moves:0, pairs:0, best: lsNum('bestMemory') };
  memBuild();
}
function memFlip(i) {
  const c = mem.cards[i];
  if (mem.lock || c.open || c.done) return;
  c.open = true;
  if (mem.first === null) { mem.first = i; memUpdate(); return; }
  mem.moves++;
  const f = mem.cards[mem.first];
  if (f.src === c.src) {
    f.done = c.done = true; mem.pairs++; mem.first = null;
    if (mem.pairs === RAIN_IMGS.length && (!mem.best || mem.moves < mem.best)) {
      mem.best = mem.moves; localStorage.setItem('bestMemory', mem.best);
    }
    memUpdate();
  } else {
    mem.lock = true; memUpdate();
    setTimeout(() => { f.open = c.open = false; mem.first = null; mem.lock = false; memUpdate(); }, 800);
  }
}
// DOM einmal bauen, danach nur Klassen togglen → 3D-Flip-Animation bleibt erhalten
function memBuild() {
  const el = document.getElementById('gpanel-memory'); if (!el || !mem) return;
  el.innerHTML = `
    <div class="g-scores" id="memHud"></div>
    <div class="mem-grid" id="memGrid">${mem.cards.map((c, i) =>
      `<div class="mem-card" data-i="${i}"><div class="mem-inner">
         <div class="mem-front">?</div>
         <div class="mem-back-face"><img src="${esc(c.src)}" alt="" draggable="false"></div>
       </div></div>`).join('')}</div>
    <div class="g-status" id="memStatus"></div>`;
  el.querySelector('#memGrid').addEventListener('click', e => {
    const card = e.target.closest('.mem-card'); if (card) memFlip(+card.dataset.i);
  });
  memUpdate();
  G_FIT['gpanel-memory']();
}
function memUpdate() {
  const grid = document.getElementById('memGrid'); if (!grid || !mem) return;
  grid.querySelectorAll('.mem-card').forEach((el, i) => {
    el.classList.toggle('open', mem.cards[i].open);
    el.classList.toggle('done', mem.cards[i].done);
  });
  const won = mem.pairs === RAIN_IMGS.length;
  document.getElementById('memHud').innerHTML = `
    <div class="g-score"><span class="g-score-lbl">Züge</span><span class="g-score-num">${mem.moves}</span></div>
    <div class="g-score"><span class="g-score-lbl">Paare</span><span class="g-score-num">${mem.pairs}/${RAIN_IMGS.length}</span></div>
    <div class="g-score"><span class="g-score-lbl">Rekord</span><span class="g-score-num">${mem.best || '–'}</span></div>
    <button class="g-btn" onclick="newMemory()">Neu</button>`;
  document.getElementById('memStatus').textContent = won ? `🎉 Geschafft in ${mem.moves} Zügen!` : 'Finde alle Paare';
}
GAMES.memory = { init: () => { if (!mem) newMemory(); else if (!document.getElementById('memGrid')) memBuild(); else memUpdate(); } };

// ============================================================
//  SUDOKU
// ============================================================
let sud = null;
const SUD_DIFF = { leicht: 36, mittel: 46, schwer: 54 };

function sudOk(g, r, c, d) {
  for (let k = 0; k < 9; k++) if (g[r*9+k] === d || g[k*9+c] === d) return false;
  const br = r - r % 3, bc = c - c % 3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (g[(br+i)*9 + bc + j] === d) return false;
  return true;
}
function sudFill(g) {
  const i = g.indexOf(0); if (i < 0) return true;
  const r = i / 9 | 0, c = i % 9;
  for (const d of shuffleArr([1,2,3,4,5,6,7,8,9])) {
    if (sudOk(g, r, c, d)) { g[i] = d; if (sudFill(g)) return true; g[i] = 0; }
  }
  return false;
}
function sudCount(g, limit) {   // zählt Lösungen bis limit, MRV-Heuristik (Zelle mit wenigsten Kandidaten zuerst)
  let best = -1, bestC = null;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const r = i / 9 | 0, c = i % 9, cand = [];
    for (let d = 1; d <= 9; d++) if (sudOk(g, r, c, d)) cand.push(d);
    if (!cand.length) return 0;
    if (bestC === null || cand.length < bestC.length) { best = i; bestC = cand; if (cand.length === 1) break; }
  }
  if (best < 0) return 1;
  let n = 0;
  for (const d of bestC) { g[best] = d; n += sudCount(g, limit); g[best] = 0; if (n >= limit) break; }
  return n;
}
function newSudoku(diff) {
  diff = diff || sud?.diff || 'leicht';
  const sol = Array(81).fill(0); sudFill(sol);
  const puz = [...sol]; let removed = 0;
  for (const i of shuffleArr([...Array(81).keys()])) {
    if (removed >= SUD_DIFF[diff]) break;
    const bak = puz[i]; puz[i] = 0;
    if (sudCount([...puz], 2) > 1) puz[i] = bak; else removed++;
  }
  sud = { sol, cells: [...puz], given: puz.map(v => v > 0), sel: -1, diff, wrong: new Set(), live: sud?.live ?? true, won: false };
  renderSudoku();
}
function sudSet(d) {
  if (!sud || sud.sel < 0 || sud.given[sud.sel] || sud.won) return;
  sud.cells[sud.sel] = d;
  sud.wrong.delete(sud.sel);
  if (sud.cells.every((v, i) => v === sud.sol[i])) sud.won = true;
  renderSudoku();
}
function sudCheck() {
  if (!sud) return;
  sud.wrong = new Set();
  sud.cells.forEach((v, i) => { if (v && v !== sud.sol[i]) sud.wrong.add(i); });
  renderSudoku();
}
function sudSolve() { if (!sud) return; sud.cells = [...sud.sol]; sud.wrong.clear(); sud.won = true; renderSudoku(); }
function sudConflicts() {
  const bad = new Set();
  for (let i = 0; i < 81; i++) {
    const v = sud.cells[i]; if (!v) continue;
    const r = i / 9 | 0, c = i % 9;
    for (let j = 0; j < 81; j++) {
      if (j === i || sud.cells[j] !== v) continue;
      const r2 = j / 9 | 0, c2 = j % 9;
      if (r === r2 || c === c2 || ((r/3|0) === (r2/3|0) && (c/3|0) === (c2/3|0))) { bad.add(i); bad.add(j); }
    }
  }
  return bad;
}
function renderSudoku() {
  const el = document.getElementById('gpanel-sudoku'); if (!el || !sud) return;
  const conf = sud.live ? sudConflicts() : new Set();
  const selVal = sud.sel >= 0 ? sud.cells[sud.sel] : 0;
  const cells = sud.cells.map((v, i) => {
    const r = i / 9 | 0, c = i % 9;
    let cls = 'sud-cell';
    if (((r / 3 | 0) + (c / 3 | 0)) % 2 === 1) cls += ' alt';
    if (sud.given[i]) cls += ' given';
    if (i === sud.sel) cls += ' sel';
    else if (sud.sel >= 0 && (r === (sud.sel/9|0) || c === sud.sel % 9)) cls += ' hl';
    if (selVal && v === selVal && i !== sud.sel) cls += ' same';
    if (sud.wrong.has(i) || conf.has(i)) cls += ' wrong';
    if (c % 3 === 2 && c < 8) cls += ' br';
    if (r % 3 === 2 && r < 8) cls += ' bb';
    return `<div class="${cls}" data-i="${i}">${v || ''}</div>`;
  }).join('');
  el.innerHTML = `
    <div class="sud-top">
      <div class="sud-diff">${['leicht','mittel','schwer'].map(d =>
        `<button class="sud-diff-btn${sud.diff === d ? ' active' : ''}" onclick="newSudoku('${d}')">${d[0].toUpperCase()+d.slice(1)}</button>`).join('')}</div>
      <label class="sud-live"><input type="checkbox" ${sud.live ? 'checked' : ''} onchange="sud.live=this.checked;renderSudoku()"> Live-Check</label>
    </div>
    <div class="sud-grid" id="sudGrid">${cells}</div>
    <div class="sud-pad">${[1,2,3,4,5,6,7,8,9].map(d => `<button class="sud-key" onclick="sudSet(${d})">${d}</button>`).join('')}<button class="sud-key sud-del" onclick="sudSet(0)">✕</button></div>
    <div class="sud-actions">
      <button class="g-btn" onclick="sudCheck()">Prüfen</button>
      <button class="g-btn g-btn-dim" onclick="sudSolve()">Lösen</button>
      <button class="g-btn g-btn-dim" onclick="newSudoku()">Neu</button>
    </div>
    <div class="g-status">${sud.won ? '🎉 Gelöst!' : sud.wrong.size ? `❌ ${sud.wrong.size} Fehler markiert` : 'Zelle wählen, Ziffer tippen'}</div>`;
  el.querySelector('#sudGrid').addEventListener('mousedown', e => {
    const c = e.target.closest('.sud-cell'); if (!c) return;
    e.preventDefault(); sud.sel = +c.dataset.i; renderSudoku();
  });
  G_FIT['gpanel-sudoku']();
}
GAMES.sudoku = {
  init: () => sud ? renderSudoku() : newSudoku('leicht'),
  key(e) {
    if (!sud) return false;
    if (/^[1-9]$/.test(e.key)) { sudSet(+e.key); return true; }
    if (e.key === '0' || e.key === 'Backspace' || e.key === 'Delete') { sudSet(0); return true; }
    const mv = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-9, ArrowDown:9 }[e.key];
    if (mv !== undefined) {
      const s = sud.sel < 0 ? 0 : sud.sel;
      let n = s + mv;
      if (mv === -1 && s % 9 === 0) n = s; if (mv === 1 && s % 9 === 8) n = s;
      if (n >= 0 && n < 81) { sud.sel = n; renderSudoku(); }
      return true;
    }
    return false;
  },
};

// ============================================================
//  WORDLE (English) — 5 Wörter pro Tag, Wortlänge 4–7 wählbar
// ============================================================
const WORDLE_RAW_4 = `ABLE ACID AGED ALSO AREA ARMY AWAY BABY BACK BALL BAND BANK BARE BASE BATH BEAM BEAN BEAR BEAT BEEN BEER BELL
BELT BEND BEST BIKE BILL BIND BIRD BITE BLOW BLUE BOAT BODY BOIL BOLD BOLT BOMB BOND BONE BOOK BOOM BOOT BORN BOSS BOTH BOWL
BULK BURN BUSH BUSY CAGE CAKE CALL CALM CAMP CARD CARE CASE CASH CAST CAVE CELL CHAT CHEF CHIN CHIP CITY CLAY CLIP CLUB CLUE
COAL COAT CODE COIN COLD COOK COOL COPE COPY CORD CORE CORN COST COZY CREW CROP CUBE CURE CURL DARE DARK DATA DATE DAWN DEAL
DEAR DEBT DECK DEEP DEER DENY DESK DIAL DIET DIRT DISH DISK DIVE DOCK DOOR DOSE DOWN DRAW DREW DROP DRUM DUAL DULL DUST DUTY
EACH EARN EASE EAST EASY ECHO EDGE EDIT ELSE EVEN EVER EXIT FACE FACT FADE FAIL FAIR FALL FARM FAST FATE FEAR FEED FEEL FEET
FELL FELT FILE FILL FILM FIND FINE FIRE FIRM FISH FIST FIVE FLAG FLAT FLEE FLOW FOAM FOLD FOLK FOND FOOD FOOL FOOT FORM FORT
FOUR FREE FROG FROM FUEL FULL FUND GAIN GAME GATE GAVE GEAR GENE GIFT GIRL GIVE GLAD GLOW GOAL GOAT GOES GOLD GOLF GONE GOOD
GRAB GRAY GREW GRID GRIP GROW GULF HAIR HALF HALL HAND HANG HARD HARM HATE HAVE HEAD HEAL HEAP HEAR HEAT HELD HELP HERB HERE
HERO HIDE HIGH HILL HINT HIRE HOLD HOLE HOME HOOK HOPE HORN HOST HOUR HUGE HUNG HUNT HURT IDEA INCH INTO IRON ITEM JAZZ JOIN
JOKE JUMP JURY JUST KEEN KEEP KICK KIND KING KNEE KNEW KNOT KNOW LACK LADY LAKE LAMB LAMP LAND LANE LAST LATE LAZY LEAD LEAF
LEAN LEAP LEFT LEND LENS LESS LIFE LIFT LIKE LIME LINE LINK LION LIST LIVE LOAD LOAN LOCK LOGO LONG LOOK LOOP LORD LOSE LOSS
LOST LOUD LOVE LUCK LUNG MAIL MAIN MAKE MALE MALL MANY MARK MASK MASS MAST MATE MEAL MEAN MEAT MEET MELT MEMO MENU MILD MILE
MILK MILL MIND MINE MINT MISS MIST MODE MOOD MOON MORE MOST MOVE MUCH MUST NAIL NAME NAVY NEAR NEAT NECK NEED NEST NEWS NEXT
NICE NINE NODE NONE NOON NORM NOSE NOTE OPEN ORAL OVEN OVER PACE PACK PAGE PAID PAIN PAIR PALE PALM PARK PART PASS PAST PATH
PEAK PEAR PICK PIER PILE PINE PINK PIPE PLAN PLAY PLOT PLUG PLUS POEM POET POLE POLL POND POOL POOR PORT POSE POST POUR PRAY
PREY PULL PURE PUSH QUIT RACE RAIL RAIN RANK RARE RATE READ REAL REAR RELY RENT REST RICE RICH RIDE RING RISE RISK ROAD ROCK
ROLE ROLL ROOF ROOM ROOT ROPE ROSE RULE RUSH RUST SAFE SAID SAIL SALE SALT SAME SAND SAVE SCAN SEAL SEAT SEED SEEK SEEM SEEN
SELF SELL SEND SHIP SHOE SHOP SHOT SHOW SHUT SICK SIDE SIGN SILK SING SINK SITE SIZE SKIN SKIP SLIP SLOW SNAP SNOW SOAP SOCK
SOFT SOIL SOLD SOLE SOME SONG SOON SORT SOUL SOUP SPIN SPOT STAR STAY STEM STEP STIR STOP SUCH SUIT SURE SWAP SWIM TAKE TALE
TALK TALL TANK TAPE TASK TEAM TEAR TELL TEND TENT TERM TEST TEXT THAN THAT THEM THEN THEY THIN THIS THUS TIDE TIDY TILE TILL
TIME TINY TIRE TOLD TOLL TONE TOOK TOOL TOUR TOWN TRAP TREE TRIM TRIP TRUE TUBE TUNE TURN TWIN TYPE UNIT UPON URGE USED USER
VARY VAST VERY VIEW VOTE WAGE WAIT WAKE WALK WALL WANT WARD WARM WASH WAVE WEAK WEAR WEEK WELL WENT WERE WEST WHAT WHEN WHOM
WIDE WIFE WILD WILL WIND WINE WING WIPE WIRE WISE WISH WITH WOLF WOOD WOOL WORD WORE WORK WRAP YARD YEAR ZERO ZONE`;

const WORDLE_RAW_5 = `ABOUT ABOVE ABUSE ACTOR ACUTE ADMIT ADOPT ADULT AFTER AGAIN AGENT AGREE AHEAD ALARM ALBUM ALERT ALIKE ALIVE
ALLOW ALONE ALONG ALTER AMONG ANGER ANGLE ANGRY APART APPLE APPLY ARENA ARGUE ARISE ARRAY ASIDE ASSET AUDIO AUDIT AVOID AWARD
AWARE BADLY BAKER BASIC BEACH BEGAN BEGIN BEING BELOW BENCH BIRTH BLACK BLAME BLIND BLOCK BLOOD BOARD BOOST BOOTH BOUND BRAIN
BRAND BRAVE BREAD BREAK BREED BRIEF BRING BROAD BROKE BROWN BUILD BUILT BUYER CABLE CANDY CARRY CATCH CAUSE CHAIN CHAIR CHART
CHASE CHEAP CHECK CHEST CHIEF CHILD CHOSE CIVIL CLAIM CLASS CLEAN CLEAR CLICK CLOCK CLOSE CLOUD COACH COAST COULD COUNT COURT
COVER CRAFT CRANE CRASH CREAM CRIME CRISP CROSS CROWD CROWN CURVE CYCLE DAILY DANCE DATED DEALT DEATH DEBUT DELAY DEPTH DOING
DOUBT DOZEN DRAFT DRAMA DRAWN DREAM DRESS DRINK DRIVE DROVE DYING EAGER EAGLE EARLY EARTH EIGHT ELITE EMPTY ENEMY ENJOY ENTER
ENTRY EQUAL ERROR EVENT EVERY EXACT EXIST EXTRA FAITH FALSE FAULT FIBER FIELD FIFTH FIFTY FIGHT FINAL FIRST FIXED FLAME FLASH
FLEET FLOOR FLUID FLUTE FOCUS FORCE FORTH FORTY FORUM FOUND FRAME FRANK FRAUD FRESH FRONT FRUIT FULLY FUNNY GHOST GIANT GIVEN
GLASS GLOBE GOING GRACE GRADE GRAND GRANT GRAPE GRASS GREAT GREEN GROSS GROUP GROWN GUARD GUESS GUEST GUIDE HAPPY HEART HEAVY
HENCE HONEY HORSE HOTEL HOUSE HUMAN IDEAL IMAGE INDEX INNER INPUT ISSUE JELLY JOINT JUDGE JUICE KNIFE KNOWN KOALA LABEL LARGE
LASER LATER LAUGH LAYER LEARN LEASE LEAST LEAVE LEGAL LEMON LEVEL LIGHT LIMIT LINKS LIVES LOCAL LOGIC LOOSE LOWER LUCKY LUNAR
LUNCH LYING MAGIC MAJOR MAKER MANGO MAPLE MARCH MATCH MAYBE MAYOR MEANT MEDIA MELON METAL MIGHT MINOR MINUS MIXED MODEL MONEY
MONTH MORAL MOTOR MOUNT MOUSE MOUTH MOVIE MUSIC NEEDS NEVER NEWLY NIGHT NOBLE NOISE NORTH NOTED NOVEL NURSE OCCUR OCEAN OFFER
OFTEN OLIVE OPERA ORDER OTHER OUGHT PAINT PANEL PAPER PARTY PEACE PEARL PHASE PHONE PHOTO PIANO PIECE PILOT PITCH PIZZA PLACE
PLAIN PLANE PLANT PLATE POINT POUND POWER PRESS PRICE PRIDE PRIME PRINT PRIOR PRIZE PROOF PROUD PROVE QUEEN QUICK QUIET QUILT
QUITE RADIO RAISE RANGE RAPID RATIO RAVEN REACH READY REFER RIGHT RIVAL RIVER ROBIN ROBOT ROMAN ROUGH ROUND ROUTE ROYAL RURAL
SCALE SCENE SCOPE SCORE SENSE SERVE SEVEN SHALL SHAPE SHARE SHARP SHEEP SHEET SHELF SHELL SHIFT SHINE SHIRT SHOCK SHOOT SHORT
SHOWN SIGHT SINCE SIXTH SIXTY SIZED SKILL SLEEP SLIDE SMALL SMART SMILE SMOKE SNAKE SOLID SOLVE SORRY SOUND SOUTH SPACE SPARE
SPEAK SPEED SPEND SPENT SPLIT SPOKE SPOON SPORT STAFF STAGE STAKE STAND START STATE STEAM STEEL STICK STILL STOCK STONE STOOD
STORE STORM STORY STRIP STUCK STUDY STUFF STYLE SUGAR SUITE SUPER SWEET SWORD TABLE TAKEN TASTE TAXES TEACH TEETH THANK THEFT
THEIR THEME THERE THESE THICK THING THINK THIRD THOSE THREE THREW THROW TIGER TIGHT TIMES TIRED TITLE TOAST TODAY TOPIC TOTAL
TOUCH TOUGH TOWER TRACK TRADE TRAIN TREAT TREND TRIAL TRIED TRIES TRUCK TRULY TRUST TRUTH TULIP TWICE ULTRA UNDER UNDUE UNION
UNITY UNTIL UPPER UPSET URBAN USAGE USUAL VALID VALUE VIDEO VIRUS VISIT VITAL VIVID VOICE WALTZ WASTE WATCH WATER WHALE WHEEL
WHERE WHICH WHILE WHITE WHOLE WHOSE WOMAN WOMEN WORLD WORRY WORSE WORST WORTH WOULD WOUND WRITE WRONG WROTE YACHT YOUNG YOUTH
ZEBRA`;

const WORDLE_RAW_6 = `ACCEPT ACCESS ACROSS ACTION ACTIVE ACTUAL ADVICE ADVISE AFFECT AFFORD AFRAID AGENCY AGENDA ALMOST ALWAYS
AMOUNT ANIMAL ANNUAL ANSWER ANYONE ANYWAY APPEAL APPEAR AROUND ARRIVE ARTIST ASPECT ASSESS ASSIST ASSUME ATTACK ATTEND AUTHOR
AUTUMN AVENUE BACKUP BALLOT BANNER BARELY BARREL BASKET BATTLE BEAUTY BECOME BEFORE BEHALF BEHIND BELIEF BELONG BESIDE BETTER
BEYOND BISHOP BORDER BOTTLE BOTTOM BOUGHT BRANCH BREACH BREATH BRIDGE BRIGHT BROKEN BUDGET BUNDLE BURDEN BUREAU BUTTON CAMERA
CAMPUS CANCEL CANCER CANDLE CANNON CANYON CAREER CARPET CARROT CASTLE CASUAL CATTLE CAUGHT CENTER CENTRE CHANCE CHANGE CHARGE
CHOICE CHOOSE CHOSEN CHURCH CIRCLE CIRCUS CITIES CLIENT CLOSED CLOSER COFFEE COLUMN COMBAT COMEDY COMMON COMPLY COOKIE COPPER
CORNER COSTLY COTTON COUNTY COUPLE COURSE COUSIN CREATE CREDIT CRISIS CRITIC CUSTOM DAMAGE DANGER DEALER DEBATE DECADE DECENT
DECIDE DEFEAT DEFEND DEFINE DEGREE DELETE DEMAND DEPEND DESERT DESIGN DESIRE DETAIL DETECT DEVICE DEVOTE DINNER DIRECT DOCTOR
DOLLAR DOMAIN DOUBLE DOZENS DRAGON DRIVEN DRIVER DURING EASILY EATING EDITOR EFFECT EFFORT EIGHTH EITHER ELEVEN EMPIRE EMPLOY
ENABLE ENDING ENERGY ENGAGE ENGINE ENOUGH ENSURE ENTIRE ENTITY EQUITY ESCAPE ESTATE ETHNIC EXCEED EXCEPT EXCESS EXCUSE EXPAND
EXPECT EXPERT EXPORT EXTEND EXTENT FABRIC FACING FACTOR FAILED FAIRLY FALLEN FAMILY FAMOUS FARMER FASTER FATHER FELLOW FEMALE
FIGURE FILTER FINGER FINISH FISCAL FLAVOR FLIGHT FLOWER FLYING FOLLOW FOREST FORGET FORMAL FORMAT FORMER FOSTER FOUGHT FOURTH
FRENCH FRIEND FROZEN FUTURE GADGET GALAXY GARAGE GARDEN GATHER GENDER GENIUS GENTLE GLOBAL GOLDEN GOSPEL GOTTEN GOVERN GROUND
GROUPS GROWTH GUILTY HANDLE HAPPEN HARBOR HARDLY HEADED HEALTH HEIGHT HELPED HIDDEN HIGHER HIGHLY HOLDER HONEST HONOUR HORROR
HOSTED HUNGER HUNTER IGNORE IMAGES IMPACT IMPORT IMPOSE INCOME INDEED INDOOR INJURY INSECT INSIDE INSIST INTEND INTENT INVEST
INVITE ISLAND ITSELF JACKET JOINED JUNIOR KIDNEY KILLED LABOUR LADDER LAPTOP LARGER LATTER LAUNCH LAWYER LEADER LEAGUE LEAVES
LEGACY LEGEND LENGTH LESSON LETTER LIGHTS LIKELY LINKED LIQUID LISTEN LITTLE LIVING LOCATE LONELY LOOKED LOSING LOVELY LOWEST
LUXURY MAKING MANAGE MANNER MANUAL MARBLE MARGIN MARINE MARKET MASTER MATTER MATURE MEDIUM MEMBER MEMORY MENTAL MERELY MERGER
METHOD MIDDLE MINING MINUTE MIRROR MOBILE MODERN MODEST MODULE MOMENT MONKEY MONTHS MOSTLY MOTHER MOTION MOVING MURDER MUSCLE
MUSEUM MUTUAL MYSELF NARROW NATION NATIVE NATURE NEARBY NEARLY NEEDED NEEDLE NEPHEW NERVES NEURAL NEWEST NIGHTS NOBODY NORMAL
NOTICE NOTION NUMBER OBJECT OBTAIN OFFICE OFFSET ONLINE OPPOSE OPTION ORANGE ORDERS ORIGIN OTHERS OUTPUT OXYGEN PACKED PALACE
PARADE PARENT PARTLY PASSED PATENT PATROL PAYING PENCIL PEOPLE PEPPER PERIOD PERMIT PERSON PHRASE PICKED PICKUP PICNIC PIECES
PILLOW PLANET PLANTS PLAYER PLEASE PLENTY POCKET POETRY POLICE POLICY POLISH PORTAL POSTER POTATO POUNDS POWDER POWERS PRAISE
PRAYER PREFER PRETTY PRIEST PRINCE PRISON PROFIT PROMPT PROPER PROVEN PUBLIC PULLED PUNISH PUPILS PURPLE PURSUE PUZZLE QUARTZ
RABBIT RACING RADIUS RAISED RANDOM RARELY RATHER RATING READER REALLY REASON RECALL RECENT RECORD REDUCE REFORM REFUGE REFUSE
REGARD REGIME REGION REJECT RELATE RELIEF REMAIN REMOTE REMOVE RENTAL REPAIR REPEAT REPORT RESCUE RESIST RESORT RESULT RETAIL
RETAIN RETIRE RETURN REVEAL REVIEW REWARD RHYTHM RIBBON RIDING RISING RITUAL RIVERS ROCKET ROLLED ROTATE ROUTER RUBBER RULING
RUNNER RUNWAY SACRED SADDLE SAFELY SAFETY SAILOR SALARY SAMPLE SAVING SAYING SCHEME SCHOOL SCREEN SCRIPT SEARCH SEASON SECOND
SECRET SECTOR SECURE SEEING SELECT SELLER SENIOR SERIES SERVER SETTLE SEVERE SHADOW SHAPED SHARED SHIELD SHOULD SHOWED SHOWER
SIGNAL SILENT SILVER SIMPLE SIMPLY SINGER SINGLE SISTER SKILLS SLIGHT SLOWLY SMOOTH SOCCER SOFTLY SOLELY SOLVED SOUGHT SOVIET
SPIRIT SPOKEN SPORTS SPREAD SPRING SQUARE STABLE STAGES STATUS STEADY STOLEN STORES STRAIN STREAM STREET STRESS STRICT STRIKE
STRING STRIPE STRONG STRUCK STUDIO STUPID SUBMIT SUDDEN SUFFER SUMMER SUMMIT SUNDAY SUNSET SUPPLY SURELY SURVEY SWITCH SYMBOL
SYSTEM TABLET TACKLE TAKING TALENT TARGET TAUGHT TEMPLE TENANT TENDER TENNIS THANKS THEORY THIRTY THOUGH THREAD THREAT THROAT
THROWN TICKET TIMBER TIMING TISSUE TITLES TOMATO TONGUE TOWARD TRAVEL TREATY TRENDS TRIBAL TRIPLE TROOPS TROPHY TRUCKS TRYING
TUNNEL TURKEY TWELVE TWENTY UNABLE UNIQUE UNITED UNLESS UNLIKE UPDATE UPWARD URGENT USEFUL VALLEY VALUES VARIED VECTOR VENDOR
VERSUS VESSEL VICTIM VIEWER VIOLIN VIRTUE VISION VISUAL VOLUME VOTING WAITED WALKED WALLET WANTED WARMTH WARNED WATERS WEAKEN
WEALTH WEAPON WEEKLY WEIGHT WHILST WHOLLY WICKED WIDELY WILDLY WINDOW WINNER WINTER WISDOM WITHIN WONDER WOODEN WORKER WORTHY
WRITER WRITES YELLOW`;

const WORDLE_RAW_7 = `ABILITY ABSENCE ACADEMY ACCOUNT ACCUSED ACHIEVE ACQUIRE ADDRESS ADVANCE ADVISER AGAINST AIRLINE AIRPORT
ALCOHOL ALREADY AMAZING ANALYST ANCIENT ANOTHER ANXIETY ANXIOUS ANYBODY APPLIED ARRANGE ARRIVAL ARTICLE ASSAULT ASSUMED ATTEMPT
ATTRACT AUCTION AVERAGE AWKWARD BAGGAGE BALANCE BANKING BARRIER BATTERY BEARING BEATING BECAUSE BEDROOM BELIEVE BENEATH BENEFIT
BETWEEN BICYCLE BILLION BINDING BLANKET BLESSED BRACKET BREATHE BRIDGES BRIGADE BROTHER BROUGHT BUILDER BURNING CABINET CAPABLE
CAPITAL CAPTAIN CAPTURE CAREFUL CARRIER CAUTION CEILING CENTRAL CENTURY CERAMIC CERTAIN CHAMBER CHANNEL CHAPTER CHARITY CHARTER
CHEMIST CHICKEN CHIMNEY CIRCUIT CITIZEN CLASSIC CLIMATE CLIMBED CLOSELY CLOSEST CLOTHES CLUSTER COLLECT COLLEGE COMBINE COMFORT
COMMAND COMMENT COMPACT COMPANY COMPARE COMPETE COMPLEX CONCEPT CONCERN CONCERT CONDUCT CONFIRM CONNECT CONSENT CONSIST CONTACT
CONTAIN CONTENT CONTEST CONTEXT CONTROL CONVERT COOKING CORRECT COSTUME COTTAGE COUNCIL COUNTER COUNTRY COURAGE COURSES COVERED
CRACKED CRAFTED CREATED CREATOR CREDITS CRICKET CRIMSON CRUCIAL CRYSTAL CULTURE CURIOUS CURRENT CURTAIN CUSHION CUTTING CYCLING
DEALING DECIDED DECLARE DECLINE DEFENCE DEFICIT DELIGHT DELIVER DENSITY DEPOSIT DESKTOP DESPITE DESSERT DESTROY DETAILS DEVELOP
DEVOTED DIAMOND DIGITAL DIPLOMA DISCARD DISCUSS DISEASE DISMISS DISPLAY DISPUTE DISTANT DISTURB DIVERSE DIVIDED DOLPHIN DOUBLED
DRAWING DRESSED DRIVING DROPPED DYNAMIC EASTERN ECONOMY EDITION EDUCATE ELDERLY ELEGANT ELEMENT ELEVATE EMBRACE EMERGED EMOTION
EMPEROR ENGAGED ENGLISH ENHANCE ENQUIRY EPISODE EQUALLY ETERNAL EVENING EVIDENT EXACTLY EXAMINE EXAMPLE EXCITED EXCLUDE EXHAUST
EXHIBIT EXPENSE EXPLAIN EXPLORE EXPRESS EXTENDS EXTREME FACTORY FACULTY FAILURE FANTASY FARMERS FASHION FEATURE FEDERAL FEELING
FICTION FIFTEEN FIGURES FILLING FINALLY FINANCE FINDING FISHING FITNESS FLOWERS FOREIGN FOREVER FORMULA FORTUNE FORWARD FOUNDER
FREEDOM FREEZER FREIGHT FRIENDS GALLERY GARBAGE GARMENT GATEWAY GENERAL GENETIC GENUINE GESTURE GLIMPSE GOODBYE GRADUAL GRANITE
GRAPHIC GRAVITY GREATER GREATLY GROCERY GROUNDS GROWING GUARDED HABITAT HANDFUL HANDLED HANGING HAPPENS HARBOUR HARMONY HARVEST
HEADING HEALTHY HEARING HEATING HEAVILY HELPFUL HIGHWAY HISTORY HOLIDAY HOPEFUL HORIZON HOSTILE HOUSING HOWEVER HUNDRED HUNTING
HUSBAND IMAGINE IMMENSE IMPROVE INCLUDE INDOORS INITIAL INQUIRY INSIGHT INSPECT INSPIRE INSTALL INSTANT INSTEAD INTEGER INTENSE
INTERIM INVOLVE ISLANDS JOURNAL JOURNEY JUSTICE JUSTIFY KEEPING KINGDOM KITCHEN KNOWING LANTERN LARGELY LASTING LAUGHED LAUNDRY
LAWYERS LEADING LEAGUES LEARNED LEATHER LEAVING LECTURE LEGALLY LEISURE LETTERS LIBERAL LIBRARY LICENCE LIMITED LINKING LISTING
LITERAL LOCALLY LOGICAL LOOKING MACHINE MAGICAL MANAGER MANKIND MANSION MARRIED MASSIVE MATTERS MAXIMUM MEANING MEASURE MEDICAL
MEETING MEMBERS MENTION MERCURY MESSAGE METHODS MILLION MINERAL MINIMUM MINUTES MISSING MISSION MISTAKE MIXTURE MONITOR MONTHLY
MORNING MOUNTED MUSICAL MUSTARD MYSTERY NATURAL NEAREST NEEDING NEITHER NERVOUS NETWORK NEUTRAL NOTABLE NOTHING NOTICED NUCLEAR
NUMBERS NURSERY OBSERVE OBVIOUS OFFERED OFFICER OPENING OPERATE OPINION OPPOSED OPTICAL ORBITAL ORCHARD ORGANIC OUTDOOR OUTLINE
OUTLOOK OUTSIDE OVERALL PACKAGE PACKING PAINFUL PAINTED PARKING PARTIAL PARTIES PARTNER PASSAGE PASSING PASSION PASSIVE PATIENT
PATTERN PAYMENT PENALTY PENDING PERFECT PERFORM PERHAPS PERMITS PHANTOM PHOENIX PICTURE PIONEER PLANNED PLASTIC PLEASED PLUMBER
POINTED POPULAR PORTION POSSESS POSTAGE POTTERY POVERTY PRECISE PREDICT PREMIER PREMIUM PREPARE PRESENT PRESSED PRESUME PRETEND
PREVENT PREVIEW PRIMARY PRINTED PRIVACY PRIVATE PROBLEM PROCEED PROCESS PRODUCE PROFILE PROGRAM PROJECT PROMISE PROMOTE PROTECT
PROTEIN PROTEST PROVIDE PUBLISH PUMPKIN PURPOSE PURSUIT PUSHING PUZZLED QUALIFY QUALITY QUANTUM QUARTER QUICKLY RAILWAY RAINBOW
RANGERS RAPIDLY READING REALITY REALIZE RECEIPT RECEIVE RECOVER REDUCED REFLECT REFUSED REGARDS REGIONS REGULAR RELATED RELEASE
RELIANT RELIEVE REMAINS REMOVAL REPLACE REPLIED REQUEST REQUIRE RESCUED RESERVE RESOLVE RESPECT RESPOND RESTORE RESULTS RETIRED
RETREAT REVENUE REVERSE REVIEWS REVISED REWARDS ROASTED ROMANCE ROUTINE ROYALTY RUNNING SATISFY SCATTER SCENERY SCHOLAR SCIENCE
SCRATCH SEAFOOD SEASIDE SEASONS SECRETS SECTION SECURED SEEKING SEGMENT SERIOUS SERVICE SERVING SESSION SETTING SETTLED SEVENTY
SEVERAL SHADOWS SHALLOW SHAPING SHARING SHELTER SHERIFF SHINING SHIPPED SHOOTER SHORTLY SHOWING SILENCE SILICON SIMILAR SINGING
SITTING SIXTEEN SLIPPED SMALLER SMOKING SOCIETY SOLDIER SOMEHOW SOMEONE SPEAKER SPECIAL SPECIES SPECIFY SPONSOR SQUEEZE STADIUM
STAMINA STARTED STATION STATUES STAYING STELLAR STEPPED STORAGE STORIES STRANGE STRETCH STRIKES STRIPES STUDENT STUDIED STUDIOS
SUBJECT SUCCEED SUCCESS SUGGEST SUMMARY SUNRISE SUPPORT SUPPOSE SUPREME SURFACE SURGERY SURPLUS SURVIVE SUSPECT SUSTAIN SWALLOW
SWEATER SWIMMER SYMBOLS SYSTEMS TACTICS TALENTS TANGENT TEACHER TEACHES TELLING TENSION TERRACE TERRAIN TEXTURE THEATRE THERAPY
THEREBY THOUGHT THROUGH TICKETS TIGHTLY TIMBERS TONIGHT TOPPING TOTALLY TOUCHED TOURISM TOURIST TOWARDS TRACKED TRACTOR TRADING
TRAFFIC TRAGEDY TRAILER TRAINED TRAINER TRANSIT TREATED TRIBUTE TROUBLE TROUSER TRUSTED TUESDAY TUITION TURNING TWISTED TYPICAL
UNAWARE UNCOVER UNIFORM UNKNOWN UNUSUAL UPGRADE UTILITY VACCINE VARIANT VARIETY VARIOUS VEHICLE VENTURE VERDICT VERSION VETERAN
VICTORY VILLAGE VINTAGE VIOLENT VIRTUAL VISIBLE VISITOR VITAMIN VOLCANO VOLTAGE WAITING WALKING WANTING WARNING WARRANT WARRIOR
WASHING WATCHED WEALTHY WEATHER WEBSITE WEDDING WEEKEND WEIGHED WELCOME WELFARE WESTERN WHEREAS WHETHER WHISPER WILLING WINDING
WINDOWS WINNING WISHING WITHOUT WITNESS WONDERS WORKERS WORKING WORRIED WRAPPED WRITING WRITTEN YOUNGER`;

// Nach Länge gefiltert — so fallen versehentlich falsch lange Einträge automatisch raus
const WORDLE_LISTS = {};
for (const [len, raw] of [[4, WORDLE_RAW_4], [5, WORDLE_RAW_5], [6, WORDLE_RAW_6], [7, WORDLE_RAW_7]])
  WORDLE_LISTS[len] = raw.split(/\s+/).filter(w => w.length === len);

const WORDLE_ALL   = Object.values(WORDLE_LISTS).flat();
const WORDLE_LENS  = [4, 5, 6, 7];
const WORDLE_TRIES = { 4: 6, 5: 6, 6: 7, 7: 8 };   // längere Wörter, mehr Versuche
const WORDLE_PER_DAY = 5;
let wd = null;

function wdSeededRng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function wdTodayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function wdTries() { return WORDLE_TRIES[wd.len] || 6; }
function wdDailyWords(len) {
  const seed = wdTodayKey() + '#' + len;           // pro Länge eine eigene Tagesauswahl
  const rng = wdSeededRng([...seed].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7));
  const pool = [...WORDLE_LISTS[len]], out = [];
  while (out.length < WORDLE_PER_DAY && pool.length) out.push(pool.splice(rng() * pool.length | 0, 1)[0]);
  return out;
}
function wdLoad(len) {
  const want = len ?? +(localStorage.getItem('wordleLen') || 5);
  const use  = WORDLE_LISTS[want]?.length ? want : 5;
  localStorage.setItem('wordleLen', use);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('wordleEN_' + use) || 'null'); } catch {}
  const key = wdTodayKey();
  if (!saved || saved.date !== key) saved = { date: key, idx: 0, results: [], guesses: [] };
  wd = { ...saved, len: use, words: wdDailyWords(use), cur: '', msg: '', reveal: -1, pop: -1, shake: false };
}
function wdSave() {
  localStorage.setItem('wordleEN_' + wd.len,
    JSON.stringify({ date: wd.date, idx: wd.idx, results: wd.results, guesses: wd.guesses }));
}
function wdSetLen(len) {                            // Wortlänge wechseln, Fortschritt je Länge bleibt erhalten
  if (!wd || wd.len === len || !WORDLE_LISTS[len]?.length) return;
  wdLoad(len); renderWordle();
}
function wdEval(guess, sol) {
  const n = sol.length, res = Array(n).fill('absent'), left = {};
  for (let i = 0; i < n; i++) { if (guess[i] === sol[i]) res[i] = 'correct'; else left[sol[i]] = (left[sol[i]] || 0) + 1; }
  for (let i = 0; i < n; i++) if (res[i] !== 'correct' && left[guess[i]]) { res[i] = 'present'; left[guess[i]]--; }
  return res;
}
function wdFinished() { return wd.idx >= WORDLE_PER_DAY; }
function wdDone() { return wd.results[wd.idx] !== undefined; }
function wdType(ch) {
  if (!wd || wdFinished() || wdDone()) return;
  if (ch === 'ENTER') {
    if (wd.cur.length < wd.len) { wd.msg = 'Zu kurz'; wd.shake = true; renderWordle(); return; }
    wd.guesses.push(wd.cur);
    wd.reveal = wd.guesses.length - 1;
    const sol = wd.words[wd.idx];
    if (wd.cur === sol) {
      wd.results[wd.idx] = wd.guesses.length;
      const praise = ['Genial!','Grossartig!','Super!','Gut!','Geschafft!','Puh, knapp!'];
      wd.msg = praise[Math.min(wd.guesses.length - 1, praise.length - 1)];
    }
    else if (wd.guesses.length >= wdTries()) { wd.results[wd.idx] = 0; wd.msg = 'Das Wort war ' + sol; }
    else wd.msg = '';
    wd.cur = ''; wdSave(); renderWordle(); return;
  }
  if (ch === 'BACK') { wd.cur = wd.cur.slice(0, -1); wd.msg = ''; renderWordle(); return; }
  if (/^[A-Z]$/.test(ch) && wd.cur.length < wd.len) { wd.cur += ch; wd.pop = wd.cur.length - 1; wd.msg = ''; renderWordle(); }
}
function wdNext() { if (!wd || !wdDone() || wdFinished()) return; wd.idx++; wd.guesses = []; wd.cur = ''; wd.msg = ''; wdSave(); renderWordle(); }
function renderWordle() {
  const el = document.getElementById('gpanel-wordle'); if (!el || !wd) return;
  const finished = wdFinished(), done = !finished && wdDone();
  const sol = finished ? '' : wd.words[wd.idx];
  const keyState = {};
  const rank = { absent: 1, present: 2, correct: 3 };
  const n = wd.len, slots = Array.from({ length: n }, (_, i) => i);
  let rows = '';
  for (let r = 0; r < wdTries(); r++) {
    const g = wd.guesses[r];
    if (g) {
      const ev = wdEval(g, sol), rev = r === wd.reveal;
      rows += '<div class="wd-row">' + [...g].map((ch, i) => {
        if ((rank[ev[i]]||0) > (rank[keyState[ch]]||0)) keyState[ch] = ev[i];
        return `<div class="wd-tile ${ev[i]}${rev ? ' reveal' : ''}"${rev ? ` style="animation-delay:${i * 0.2}s"` : ''}>${ch}</div>`;
      }).join('') + '</div>';
    } else if (r === wd.guesses.length && !done) {
      rows += `<div class="wd-row${wd.shake ? ' shake' : ''}">` + slots.map(i =>
        `<div class="wd-tile${wd.cur[i] ? ' filled' : ''}${i === wd.pop ? ' pop' : ''}">${wd.cur[i] || ''}</div>`).join('') + '</div>';
    } else rows += '<div class="wd-row">' + '<div class="wd-tile"></div>'.repeat(n) + '</div>';
  }
  const kb = ['QWERTYUIOP', 'ASDFGHJKL', '⏎ZXCVBNM⌫'].map(row =>
    `<div class="wd-krow">${[...row].map(k => {
      const code = k === '⏎' ? 'ENTER' : k === '⌫' ? 'BACK' : k;
      return `<button class="wd-key${keyState[k] ? ' ' + keyState[k] : ''}${code.length > 1 ? ' wide' : ''}" data-k="${code}">${k}</button>`;
    }).join('')}</div>`).join('');
  const solved = wd.results.filter(r => r > 0).length;
  const lens = WORDLE_LENS.map(l =>
    `<button class="seg-btn${wd.len === l ? ' active' : ''}" onclick="wdSetLen(${l})"
             title="${l} Buchstaben · ${WORDLE_TRIES[l]} Versuche">${l}</button>`).join('');
  el.innerHTML = `
    <div class="wd-lens"><span class="wd-lens-lbl">Länge</span><div class="seg">${lens}</div></div>
    <div class="wd-head">
      <span>Wort <b>${Math.min(wd.idx + 1, WORDLE_PER_DAY)}/${WORDLE_PER_DAY}</b> heute · ${wdTries()} Versuche</span>
      <span class="wd-dots">${Array.from({length: WORDLE_PER_DAY}, (_, i) =>
        `<span class="wd-dot${wd.results[i] > 0 ? ' ok' : wd.results[i] === 0 ? ' fail' : i === wd.idx && !finished ? ' cur' : ''}" title="${wd.results[i] > 0 ? wd.results[i] + ' Versuche' : wd.results[i] === 0 ? 'Verloren' : ''}"></span>`).join('')}</span>
    </div>
    ${finished
      ? `<div class="wd-finished">🏁 Alle ${WORDLE_PER_DAY} Wörter mit ${wd.len} Buchstaben gespielt<br><b>${solved}/${WORDLE_PER_DAY}</b> gelöst · andere Länge wählen oder morgen wiederkommen</div>`
      : `<div class="wd-board">${rows}</div>
         <div class="wd-msg">${esc(wd.msg) || '&nbsp;'}</div>
         ${done ? `<button class="g-btn" onclick="wdNext()">${wd.idx + 1 < WORDLE_PER_DAY ? 'Nächstes Wort →' : 'Fertig'}</button>` : ''}
         <div class="wd-kb" id="wdKb">${kb}</div>`}`;
  el.querySelector('#wdKb')?.addEventListener('mousedown', e => {
    const k = e.target.closest('.wd-key'); if (!k) return; e.preventDefault(); wdType(k.dataset.k);
  });
  wd.reveal = -1; wd.pop = -1; wd.shake = false;   // Animationen nur einmal abspielen
  wdFit();
}
function wdFit() {
  if (wd) gFitGrid('gpanel-wordle', '.wd-board', wd.len, wdTries(), '--wd-tile', { gap: 6, min: 24, max: 52 });
}
G_FIT['gpanel-wordle'] = wdFit;
GAMES.wordle = {
  init: () => { if (!wd || wd.date !== wdTodayKey()) wdLoad(); renderWordle(); },
  key(e) {
    if (!wd) return false;
    if (e.key === 'Enter') { wdDone() && !wdFinished() ? wdNext() : wdType('ENTER'); return true; }
    if (e.key === 'Backspace') { wdType('BACK'); return true; }
    const ch = e.key.toUpperCase();
    if (/^[A-Z]$/.test(ch) && e.key.length === 1) { wdType(ch); return true; }
    return false;
  },
};

// ============================================================
//  HANGMAN  (English, mit Kategorie-Hinweis)
// ============================================================
const HANG_WORDS = {
  'Tiere':   ['ELEPHANT','GIRAFFE','PENGUIN','DOLPHIN','KANGAROO','CROCODILE','BUTTERFLY','SQUIRREL','HEDGEHOG','OCTOPUS','FLAMINGO','CHEETAH','GORILLA','PANTHER','RACCOON','TORTOISE','PELICAN','LOBSTER','JELLYFISH','HAMSTER','PARROT','BEAVER'],
  'Essen':   ['PANCAKE','SPAGHETTI','CHOCOLATE','SANDWICH','AVOCADO','BROCCOLI','PRETZEL','LASAGNA','CROISSANT','MUFFIN','PUMPKIN','BURRITO','POPCORN','CINNAMON','MUSHROOM','STRAWBERRY','COCONUT','OATMEAL','WAFFLE','NOODLES','YOGURT','PICKLE'],
  'Länder':  ['SWITZERLAND','PORTUGAL','AUSTRALIA','ARGENTINA','THAILAND','NORWAY','ICELAND','MOROCCO','VIETNAM','FINLAND','BRAZIL','CANADA','GREECE','JAPAN','MEXICO','SWEDEN','TURKEY','EGYPT','IRELAND','DENMARK','AUSTRIA','POLAND'],
  'Technik': ['KEYBOARD','MONITOR','SOFTWARE','DATABASE','FIREWALL','BLUETOOTH','PROCESSOR','ROUTER','BROWSER','PASSWORD','ALGORITHM','COMPILER','TERMINAL','SPEAKER','JOYSTICK','SATELLITE','ROBOTICS','HEADPHONE','BACKUP','SERVER','NETWORK','PRINTER'],
  'Sport':   ['FOOTBALL','BASKETBALL','SWIMMING','MARATHON','SNOWBOARD','VOLLEYBALL','CYCLING','BADMINTON','CLIMBING','ARCHERY','GYMNASTICS','HOCKEY','SKATING','SURFING','WRESTLING','FENCING','BOWLING','CRICKET','TRIATHLON','ROWING','TENNIS','BOXING'],
  'Natur':   ['VOLCANO','RAINBOW','WATERFALL','GLACIER','THUNDER','MEADOW','HURRICANE','SUNRISE','CANYON','TORNADO','LIGHTNING','BLOSSOM','ISLAND','DESERT','FOREST','MOUNTAIN','AVALANCHE','SEASHORE','JUNGLE','SUNSET','BREEZE','PEBBLE'],
};
const HANG_MAX = 6;
let hang = null;

function newHangman() {
  const cats = Object.keys(HANG_WORDS), cat = cats[Math.random() * cats.length | 0];
  const list = HANG_WORDS[cat], word = list[Math.random() * list.length | 0];
  hang = { word, cat, guessed: new Set(), wrong: 0, over: false, won: false,
           streak: hang?.streak || 0, best: lsNum('bestHangman') };
  renderHangman();
}
function hangGuess(ch) {
  if (!hang || hang.over || hang.guessed.has(ch)) return;
  hang.guessed.add(ch);
  if (!hang.word.includes(ch)) hang.wrong++;
  if ([...hang.word].every(c => hang.guessed.has(c))) {
    hang.won = true; hang.over = true; hang.streak++;
    if (hang.streak > hang.best) { hang.best = hang.streak; localStorage.setItem('bestHangman', hang.best); }
  } else if (hang.wrong >= HANG_MAX) { hang.over = true; hang.streak = 0; }
  renderHangman();
}
function hangSvg(n) {
  const p = (i, s) => n >= i ? s : '';
  return `<svg class="hang-svg" viewBox="0 0 200 220">
    <g class="hang-gallows">
      <line x1="20" y1="212" x2="120" y2="212"/><line x1="60" y1="212" x2="60" y2="18"/>
      <line x1="58" y1="18" x2="140" y2="18"/><line x1="140" y1="18" x2="140" y2="42"/><line x1="60" y1="50" x2="92" y2="18"/>
    </g>
    <g class="hang-man">
      ${p(1, '<circle cx="140" cy="62" r="20"/>')}
      ${p(2, '<line x1="140" y1="82" x2="140" y2="140"/>')}
      ${p(3, '<line x1="140" y1="98" x2="108" y2="126"/>')}
      ${p(4, '<line x1="140" y1="98" x2="172" y2="126"/>')}
      ${p(5, '<line x1="140" y1="140" x2="114" y2="184"/>')}
      ${p(6, '<line x1="140" y1="140" x2="166" y2="184"/>')}
      ${p(6, '<g class="hang-eyes"><line x1="131" y1="55" x2="137" y2="61"/><line x1="137" y1="55" x2="131" y2="61"/><line x1="143" y1="55" x2="149" y2="61"/><line x1="149" y1="55" x2="143" y2="61"/></g>')}
    </g>
  </svg>`;
}
function renderHangman() {
  const el = document.getElementById('gpanel-hangman'); if (!el || !hang) return;
  const word = [...hang.word].map(c => {
    const shown = hang.guessed.has(c), miss = hang.over && !shown;
    return `<span class="hang-letter${shown ? ' shown' : ''}${miss ? ' missed' : ''}">${shown || hang.over ? c : ''}</span>`;
  }).join('');
  const kb = ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'].map(row => `<div class="wd-krow">${[...row].map(k => {
    const used = hang.guessed.has(k), hit = used && hang.word.includes(k);
    return `<button class="wd-key${used ? (hit ? ' correct' : ' absent') : ''}" data-k="${k}" ${used || hang.over ? 'disabled' : ''}>${k}</button>`;
  }).join('')}</div>`).join('');
  el.innerHTML = `
    <div class="g-scores">
      <div class="g-score"><span class="g-score-lbl">Serie</span><span class="g-score-num">${hang.streak}</span></div>
      <div class="g-score"><span class="g-score-lbl">Rekord</span><span class="g-score-num">${hang.best}</span></div>
      <div class="g-score"><span class="g-score-lbl">Fehler</span><span class="g-score-num">${hang.wrong}/${HANG_MAX}</span></div>
      <button class="g-btn" onclick="newHangman()">Neu</button>
    </div>
    <div class="hang-cat">Kategorie: <b>${hang.cat}</b></div>
    <div class="hang-stage${hang.over && !hang.won ? ' dead' : ''}">${hangSvg(hang.wrong)}</div>
    <div class="hang-word">${word}</div>
    <div class="g-status">${hang.won ? '🎉 Richtig! Enter für das nächste Wort' : hang.over ? `💀 Das Wort war ${hang.word} · Enter für neu` : 'Buchstaben raten'}</div>
    <div class="wd-kb" id="hangKb">${kb}</div>`;
  el.querySelector('#hangKb').addEventListener('mousedown', e => {
    const k = e.target.closest('.wd-key'); if (!k || k.disabled) return;
    e.preventDefault(); hangGuess(k.dataset.k);
  });
}
GAMES.hangman = {
  init: () => hang ? renderHangman() : newHangman(),
  key(e) {
    if (!hang) return false;
    if (e.key === 'Enter' && hang.over) { newHangman(); return true; }
    const ch = e.key.toUpperCase();
    if (e.key.length === 1 && /^[A-Z]$/.test(ch)) { hangGuess(ch); return true; }
    return false;
  },
};

// ============================================================
//  ANAGRAMM  (Buchstaben entwirren)
// ============================================================
let anag = null;

function anagPool() { return [...WORDLE_ALL, ...Object.values(HANG_WORDS).flat().filter(w => w.length <= 7)]; }
function anagScramble(w) {
  let s, tries = 0;
  do { s = shuffleArr([...w]); } while (s.join('') === w && ++tries < 10);
  return s;
}
function newAnagram(resetStreak = false) {
  const pool = anagPool(), word = pool[Math.random() * pool.length | 0];
  anag = { word, scr: anagScramble(word), used: [], hints: 0, msg: '', shake: false, solved: false,
           score: anag?.score || 0, streak: resetStreak ? 0 : (anag?.streak || 0), best: lsNum('bestAnagram') };
  renderAnagram();
}
function anagTyped() { return anag.used.map(i => anag.scr[i]).join(''); }
function anagPick(i) {                       // Buchstabe aus dem Salat übernehmen
  if (!anag || anag.solved || anag.used.includes(i) || anag.used.length >= anag.word.length) return;
  anag.used.push(i); anag.msg = ''; renderAnagram();
}
function anagKey(ch) {
  if (!anag || anag.solved) return;
  if (ch === 'ENTER') {
    if (anag.used.length !== anag.word.length) { anag.msg = 'Noch nicht alle Buchstaben'; anag.shake = true; renderAnagram(); return; }
    if (anagTyped() === anag.word) {
      anag.solved = true; anag.streak++;
      anag.score += Math.max(2, 10 - anag.hints * 3);
      if (anag.streak > anag.best) { anag.best = anag.streak; localStorage.setItem('bestAnagram', anag.best); }
      anag.msg = '✔ Richtig!'; renderAnagram();
      setTimeout(() => { if (anag?.solved) newAnagram(); }, 900);
    } else { anag.msg = 'Leider falsch'; anag.shake = true; anag.streak = 0; renderAnagram(); }
    return;
  }
  if (ch === 'BACK') { anag.used.pop(); anag.msg = ''; renderAnagram(); return; }
  const i = anag.scr.findIndex((c, idx) => c === ch && !anag.used.includes(idx));
  if (i >= 0) anagPick(i);
}
function anagHint() {                        // nächsten richtigen Buchstaben einsetzen
  if (!anag || anag.solved || anag.hints >= 3) return;
  const typed = anagTyped();
  if (!anag.word.startsWith(typed)) anag.used = [];
  const pos = anag.used.length, need = anag.word[pos];
  const i = anag.scr.findIndex((c, idx) => c === need && !anag.used.includes(idx));
  if (i >= 0) { anag.used.push(i); anag.hints++; anag.msg = ''; renderAnagram(); }
}
function renderAnagram() {
  const el = document.getElementById('gpanel-anagram'); if (!el || !anag) return;
  const tiles = anag.scr.map((c, i) => `<button class="anag-tile${anag.used.includes(i) ? ' used' : ''}" data-i="${i}">${c}</button>`).join('');
  const typed = anagTyped();
  const slots = [...anag.word].map((_, i) => `<div class="anag-slot${typed[i] ? ' filled' : ''}${anag.solved ? ' ok' : ''}">${typed[i] || ''}</div>`).join('');
  el.innerHTML = `
    <div class="g-scores">
      <div class="g-score"><span class="g-score-lbl">Punkte</span><span class="g-score-num">${anag.score}</span></div>
      <div class="g-score"><span class="g-score-lbl">Serie</span><span class="g-score-num">${anag.streak}</span></div>
      <div class="g-score"><span class="g-score-lbl">Rekord</span><span class="g-score-num">${anag.best}</span></div>
    </div>
    <div class="anag-label">Entwirre das Wort (${anag.word.length} Buchstaben)</div>
    <div class="anag-tiles" id="anagTiles">${tiles}</div>
    <div class="anag-slots${anag.shake ? ' shake' : ''}">${slots}</div>
    <div class="wd-msg">${esc(anag.msg) || '&nbsp;'}</div>
    <div class="sud-actions">
      <button class="g-btn" onclick="anagKey('ENTER')">Prüfen</button>
      <button class="g-btn g-btn-dim" onclick="anagHint()" ${anag.hints >= 3 ? 'disabled' : ''}>Hinweis (${3 - anag.hints})</button>
      <button class="g-btn g-btn-dim" onclick="newAnagram(true)">Überspringen</button>
    </div>
    <div class="g-status">Tippen oder Buchstaben anklicken · Enter = prüfen · ⌫ = zurück</div>`;
  el.querySelector('#anagTiles').addEventListener('mousedown', e => {
    const t = e.target.closest('.anag-tile'); if (!t) return;
    e.preventDefault(); anagPick(+t.dataset.i);
  });
  anag.shake = false;
}
GAMES.anagram = {
  init: () => anag ? renderAnagram() : newAnagram(),
  key(e) {
    if (!anag) return false;
    if (e.key === 'Enter') { anagKey('ENTER'); return true; }
    if (e.key === 'Backspace') { anagKey('BACK'); return true; }
    const ch = e.key.toUpperCase();
    if (e.key.length === 1 && /^[A-Z]$/.test(ch)) { anagKey(ch); return true; }
    return false;
  },
};

// ============================================================
//  TIPPEN  (30-Sekunden Schreibtest, WPM)
// ============================================================
const TYP_TIME = 30;
let typ = null;

function typWordList() {
  const pool = [...WORDLE_ALL, ...Object.values(HANG_WORDS).flat()];
  return Array.from({ length: 80 }, () => pool[Math.random() * pool.length | 0].toLowerCase());
}
function newTyping() {
  if (typ?.timer) clearInterval(typ.timer);
  typ = { words: typWordList(), idx: 0, results: [], started: false, done: false, left: TYP_TIME, timer: null,
          typedChars: 0, correctChars: 0, best: lsNum('bestTyping') };
  typBuild();
}
function typBuild() {
  const el = document.getElementById('gpanel-typing'); if (!el || !typ) return;
  el.innerHTML = `
    <div class="g-scores" id="typHud"></div>
    <div class="typ-words" id="typWords">${typ.words.map((w, i) => `<span class="typ-w" data-i="${i}">${w}</span>`).join(' ')}</div>
    <input id="typInput" class="typ-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Hier tippen…">
    <div class="g-status" id="typStatus"></div>`;
  const inp = el.querySelector('#typInput');
  inp.addEventListener('input', typOnInput);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && typ?.done) newTyping(); });
  typUpdate();
  setTimeout(() => inp.focus(), 0);
}
function typOnInput(e) {
  if (!typ || typ.done) return;
  const inp = e.target, v = inp.value;
  if (!typ.started && v.trim()) { typ.started = true; typ.timer = setInterval(typTick, 1000); }
  if (v.endsWith(' ')) {
    const word = v.trim();
    if (word) {
      const ok = word === typ.words[typ.idx];
      typ.results[typ.idx] = ok;
      typ.typedChars   += word.length + 1;
      if (ok) typ.correctChars += word.length + 1;
      typ.idx++;
      if (typ.idx >= typ.words.length) typFinish();
    }
    inp.value = '';
  }
  typUpdate();
}
function typTick() { if (!typ) return; typ.left--; if (typ.left <= 0) { typ.left = 0; typFinish(); } typUpdate(); }
function typWpm() {
  const elapsed = Math.max(1, TYP_TIME - typ.left);
  return Math.round((typ.correctChars / 5) / (elapsed / 60));
}
function typFinish() {
  if (!typ || typ.done) return;
  clearInterval(typ.timer); typ.done = true;
  const wpm = typWpm();
  if (wpm > typ.best) { typ.best = wpm; localStorage.setItem('bestTyping', wpm); }
  const inp = document.getElementById('typInput'); if (inp) inp.disabled = true;
}
function typUpdate() {
  const hud = document.getElementById('typHud'), st = document.getElementById('typStatus'), wc = document.getElementById('typWords');
  if (!hud || !typ) return;
  const acc = typ.typedChars ? Math.round(typ.correctChars / typ.typedChars * 100) : 100;
  hud.innerHTML = `
    <div class="g-score"><span class="g-score-lbl">Zeit</span><span class="g-score-num">${typ.left}s</span></div>
    <div class="g-score"><span class="g-score-lbl">WPM</span><span class="g-score-num">${typ.started ? typWpm() : 0}</span></div>
    <div class="g-score"><span class="g-score-lbl">Genau</span><span class="g-score-num">${acc}%</span></div>
    <div class="g-score"><span class="g-score-lbl">Rekord</span><span class="g-score-num">${typ.best}</span></div>
    <button class="g-btn" onclick="newTyping()">Neu</button>`;
  wc.querySelectorAll('.typ-w').forEach((s, i) => {
    s.className = 'typ-w' + (i === typ.idx ? ' cur' : typ.results[i] === true ? ' ok' : typ.results[i] === false ? ' bad' : '');
  });
  const cur = wc.querySelector('.typ-w.cur');
  if (cur) wc.scrollTop = Math.max(0, cur.offsetTop - 34);
  st.textContent = typ.done ? `🏁 ${typWpm()} WPM · ${acc}% genau · Enter für neu`
                 : typ.started ? 'Leertaste nach jedem Wort' : 'Tippe das erste Wort, um zu starten';
}
GAMES.typing = {
  init()  { if (!typ || !document.getElementById('typInput')) newTyping(); else { typUpdate(); document.getElementById('typInput')?.focus(); } },
  pause() { if (typ?.started && !typ.done) typFinish(); },
};

// ============================================================
//  TETRIS  (Canvas)
// ============================================================
let tet = null;
const TET_W = 10, TET_H = 20, TET_CELL = 20;
const TET_SHAPES = {
  I: { m: [[1,1,1,1]],           c: '#26c6da' },
  O: { m: [[1,1],[1,1]],         c: '#ffd54f' },
  T: { m: [[0,1,0],[1,1,1]],     c: '#ab47bc' },
  S: { m: [[0,1,1],[1,1,0]],     c: '#66bb6a' },
  Z: { m: [[1,1,0],[0,1,1]],     c: '#ef5350' },
  J: { m: [[1,0,0],[1,1,1]],     c: '#42a5f5' },
  L: { m: [[0,0,1],[1,1,1]],     c: '#ffa726' },
};
function tetRot(m) { return m[0].map((_, i) => m.map(r => r[i]).reverse()); }
function tetRandPiece() { const k = Object.keys(TET_SHAPES)[Math.random() * 7 | 0]; return { k, m: TET_SHAPES[k].m, x: 3, y: 0 }; }
function tetCollide(p, dx = 0, dy = 0, m = p.m) {
  for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
    if (!m[r][c]) continue;
    const x = p.x + c + dx, y = p.y + r + dy;
    if (x < 0 || x >= TET_W || y >= TET_H || (y >= 0 && tet.grid[y][x])) return true;
  }
  return false;
}
function newTetris() {
  if (tet?.timer) clearTimeout(tet.timer);
  tet = { grid: Array.from({length: TET_H}, () => Array(TET_W).fill(null)), cur: tetRandPiece(), next: tetRandPiece(),
          score: 0, lines: 0, level: 0, best: lsNum('bestTetris'), running: false, over: false, timer: null };
  tetRenderHud(); tetDraw();
}
function tetInterval() { return Math.max(90, 800 - tet.level * 70); }
function tetStart() { if (!tet || tet.running || tet.over) return; tet.running = true; tetRenderHud(); tetTick(); }
function tetPause() { if (!tet) return; tet.running = false; clearTimeout(tet.timer); tetRenderHud(); }
function tetTick() { if (!tet.running) return; tetDrop(); tet.timer = setTimeout(tetTick, tetInterval()); }
function tetDrop() {
  if (!tetCollide(tet.cur, 0, 1)) { tet.cur.y++; tetDraw(); return; }
  tetLock();
}
function tetHardDrop() { while (!tetCollide(tet.cur, 0, 1)) { tet.cur.y++; tet.score += 2; } tetLock(); }
function tetLock() {
  const p = tet.cur;
  for (let r = 0; r < p.m.length; r++) for (let c = 0; c < p.m[r].length; c++) {
    if (!p.m[r][c]) continue;
    const y = p.y + r; if (y < 0) { tetGameOver(); return; }
    tet.grid[y][p.x + c] = TET_SHAPES[p.k].c;
  }
  let cleared = 0;
  for (let y = TET_H - 1; y >= 0; y--) {
    if (tet.grid[y].every(v => v)) { tet.grid.splice(y, 1); tet.grid.unshift(Array(TET_W).fill(null)); cleared++; y++; }
  }
  if (cleared) {
    tet.score += [0, 40, 100, 300, 1200][cleared] * (tet.level + 1);
    tet.lines += cleared; tet.level = tet.lines / 10 | 0;
    if (tet.score > tet.best) { tet.best = tet.score; localStorage.setItem('bestTetris', tet.best); }
  }
  tet.cur = tet.next; tet.next = tetRandPiece();
  if (tetCollide(tet.cur)) { tetGameOver(); return; }
  tetRenderHud(); tetDraw();
}
function tetGameOver() { tet.over = true; tet.running = false; clearTimeout(tet.timer); tetRenderHud(); tetDraw(); }
function tetMove(dx) { if (!tetCollide(tet.cur, dx, 0)) { tet.cur.x += dx; tetDraw(); } }
function tetRotate() {
  const m = tetRot(tet.cur.m);
  for (const kick of [0, -1, 1, -2, 2]) if (!tetCollide(tet.cur, kick, 0, m)) { tet.cur.m = m; tet.cur.x += kick; tetDraw(); return; }
}
function tetEnsurePanel() {
  const el = document.getElementById('gpanel-tetris');
  if (el && !el.querySelector('#tetCanvas')) {
    el.innerHTML = `
      <div class="tet-wrap">
        <div class="g-board"><canvas id="tetCanvas" class="g-canvas" width="${TET_W*TET_CELL}" height="${TET_H*TET_CELL}"></canvas></div>
        <div class="tet-side" id="tetSide"></div>
      </div>
      <div class="g-status" id="tetStatus"></div>`;
    el.querySelector('#tetCanvas').addEventListener('click', () => { if (tet?.over) newTetris(); else tet?.running ? tetPause() : tetStart(); });
  }
}
function tetRenderHud() {
  const side = document.getElementById('tetSide'), st = document.getElementById('tetStatus');
  if (!side || !tet) return;
  side.innerHTML = `
    <div class="tet-stat"><span>Punkte</span><b>${tet.score}</b></div>
    <div class="tet-stat"><span>Rekord</span><b>${tet.best}</b></div>
    <div class="tet-stat"><span>Linien</span><b>${tet.lines}</b></div>
    <div class="tet-stat"><span>Level</span><b>${tet.level + 1}</b></div>
    <div class="tet-stat"><span>Nächster</span><canvas id="tetNext" width="80" height="60"></canvas></div>
    <button class="g-btn" onclick="newTetris()">Neu</button>`;
  st.textContent = tet.over ? '💀 Game Over — Enter für neu' : tet.running ? '← → ↓ · ↑ drehen · Leertaste = Drop · P = Pause' : '▶ Leertaste oder Klick zum Starten';
  const nc = document.getElementById('tetNext'); if (!nc) return;
  const ctx = nc.getContext('2d'); ctx.clearRect(0, 0, 80, 60);
  const m = tet.next.m, cs = 14, ox = (80 - m[0].length * cs) / 2, oy = (60 - m.length * cs) / 2;
  m.forEach((row, r) => row.forEach((v, c) => { if (v) tetCellDraw(ctx, ox + c*cs, oy + r*cs, cs, TET_SHAPES[tet.next.k].c); }));
}
function tetCellDraw(ctx, px, py, s, col) {   // Block mit Bevel: heller Rand oben/links, dunkler unten/rechts
  ctx.fillStyle = col; ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(px + 1, py + 1, s - 2, 3); ctx.fillRect(px + 1, py + 1, 3, s - 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(px + 1, py + s - 4, s - 2, 3); ctx.fillRect(px + s - 4, py + 1, 3, s - 2);
}
function tetDraw() {
  const cv = document.getElementById('tetCanvas'); if (!cv || !tet) return;
  const ctx = cv.getContext('2d'), S = cv.width / TET_W;
  ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < TET_W; x++) for (let y = 0; y < TET_H; y++) ctx.fillRect(x*S + S/2 - 0.5, y*S + S/2 - 0.5, 1, 1);
  const cell = (x, y, col, ghost) => {
    if (y < 0) return;
    if (ghost) {
      ctx.strokeStyle = col; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.5;
      ctx.strokeRect(x*S + 2.5, y*S + 2.5, S - 5, S - 5); ctx.globalAlpha = 1; return;
    }
    tetCellDraw(ctx, x*S, y*S, S, col);
  };
  tet.grid.forEach((row, y) => row.forEach((v, x) => { if (v) cell(x, y, v); }));
  if (!tet.over) {
    let gy = 0; while (!tetCollide(tet.cur, 0, gy + 1)) gy++;
    const col = TET_SHAPES[tet.cur.k].c;
    if (gy > 0) tet.cur.m.forEach((row, r) => row.forEach((v, c) => { if (v) cell(tet.cur.x + c, tet.cur.y + r + gy, col, true); }));
    tet.cur.m.forEach((row, r) => row.forEach((v, c) => { if (v) cell(tet.cur.x + c, tet.cur.y + r, col); }));
  }
  if (tet.over) canvasOverlay(ctx, cv.width, cv.height, 'Game Over', `${tet.score} Punkte · Enter für neu`);
  else if (!tet.running) canvasOverlay(ctx, cv.width, cv.height, (tet.score || tet.lines) ? 'Pause' : '▶ Start', 'Leertaste zum Starten');
}
GAMES.tetris = {
  init()  { tetEnsurePanel(); if (!tet) newTetris(); else tetRenderHud(); G_FIT['gpanel-tetris'](); tetDraw(); },
  pause() { tetPause(); },
  key(e) {
    if (!tet) return false;
    if (tet.over) { if (e.key === 'Enter') { newTetris(); return true; } return false; }
    if (e.key === 'p' || e.key === 'P') { tet.running ? tetPause() : tetStart(); return true; }
    if (!tet.running) { if (e.key === ' ' || e.key === 'Enter') { tetStart(); return true; } return false; }
    switch (e.key) {
      case 'ArrowLeft':  case 'a': tetMove(-1); return true;
      case 'ArrowRight': case 'd': tetMove(1);  return true;
      case 'ArrowDown':  case 's': tetDrop(); tet.score++; return true;
      case 'ArrowUp':    case 'w': tetRotate(); return true;
      case ' ': tetHardDrop(); return true;
    }
    return false;
  },
};

// ============================================================
//  SCHACH  (gegen den Computer in 3 Stufen oder zu zweit)
//  Brett: Array(64), Index 0 = a8 … 63 = h1. Weiss = Grossbuchstaben, Schwarz = klein, '' = leer.
//  Regeln: Rochade, en passant, Umwandlung (Figur wählbar), Schach, Matt, Patt, Remis bei zu wenig
//  Material, dreifacher Stellungswiederholung und nach der 50-Züge-Regel.
//  Computer: Alpha-Beta-Suche + Schlagabtausch-Suche, Material + Felder-Tabellen.
// ============================================================
const CH_START = 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR';
const CH_GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const CH_TEXT  = String.fromCharCode(0xFE0E);   // hinter ein Symbol gesetzt: als Text darstellen, nicht als farbiges Emoji
const CH_VAL   = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CH_KN    = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const CH_KG    = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const CH_DIAG  = [[-1,-1],[-1,1],[1,-1],[1,1]];
const CH_ORTH  = [[-1,0],[1,0],[0,-1],[0,1]];
const CH_LEVELS = { leicht: { depth: 1, noise: 90, q: 2 }, mittel: { depth: 2, noise: 15, q: 4 }, schwer: { depth: 3, noise: 0, q: 6 } };
// Felder-Tabellen aus Sicht von Weiss (Index 0 = a8), nach "Simplified Evaluation Function"
const CH_PST = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
      0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
      -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
      -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
      -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
      0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
};

const chColor = p => !p ? null : (p === p.toUpperCase() ? 'w' : 'b');
const chOpp   = c => (c === 'w' ? 'b' : 'w');

// Wird Feld sq von Farbe "by" angegriffen?
function chAttacked(b, sq, by) {
  const r = sq >> 3, c = sq & 7, W = by === 'w';
  const at = (rr, cc) => (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 ? b[rr * 8 + cc] : null);
  const P = W ? 'P' : 'p', N = W ? 'N' : 'n', B = W ? 'B' : 'b', R = W ? 'R' : 'r', Q = W ? 'Q' : 'q', K = W ? 'K' : 'k';
  const pr = W ? r + 1 : r - 1;                       // weisse Bauern greifen nach oben an
  if (at(pr, c - 1) === P || at(pr, c + 1) === P) return true;
  for (const [dr, dc] of CH_KN) if (at(r + dr, c + dc) === N) return true;
  for (const [dr, dc] of CH_KG) if (at(r + dr, c + dc) === K) return true;
  for (const [dirs, a1, a2] of [[CH_DIAG, B, Q], [CH_ORTH, R, Q]]) {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) { if (p === a1 || p === a2) return true; break; }
        rr += dr; cc += dc;
      }
    }
  }
  return false;
}

// Alle Züge ohne Rücksicht auf das eigene Schach
function chPseudo(s) {
  const out = [], b = s.b, me = s.turn;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || chColor(p) !== me) continue;
    const t = p.toLowerCase(), r = i >> 3, c = i & 7;
    const free = (rr, cc) => {                          // -1 = blockiert/aus dem Brett, 0 = leer, 1 = Schlag
      if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return -1;
      const q = b[rr * 8 + cc];
      return !q ? 0 : chColor(q) === me ? -1 : 1;
    };
    if (t === 'p') {
      const dir = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7, r1 = r + dir;
      if (r1 < 0 || r1 > 7) continue;
      if (!b[r1 * 8 + c]) {
        out.push({ from: i, to: r1 * 8 + c, promo: r1 === last });
        if (r === start && !b[(r + 2 * dir) * 8 + c]) out.push({ from: i, to: (r + 2 * dir) * 8 + c, dbl: true });
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc; if (cc < 0 || cc > 7) continue;
        const j = r1 * 8 + cc;
        if (b[j] && chColor(b[j]) !== me) out.push({ from: i, to: j, promo: r1 === last });
        else if (j === s.ep) out.push({ from: i, to: j, ep: true });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [dr, dc] of t === 'n' ? CH_KN : CH_KG) if (free(r + dr, c + dc) >= 0) out.push({ from: i, to: (r + dr) * 8 + c + dc });
      if (t === 'k') {
        if (me === 'w' && i === 60) {
          if (s.castle.K && !b[61] && !b[62] && b[63] === 'R') out.push({ from: 60, to: 62, castle: 'K' });
          if (s.castle.Q && !b[59] && !b[58] && !b[57] && b[56] === 'R') out.push({ from: 60, to: 58, castle: 'Q' });
        }
        if (me === 'b' && i === 4) {
          if (s.castle.k && !b[5] && !b[6] && b[7] === 'r') out.push({ from: 4, to: 6, castle: 'k' });
          if (s.castle.q && !b[3] && !b[2] && !b[1] && b[0] === 'r') out.push({ from: 4, to: 2, castle: 'q' });
        }
      }
    } else {
      const dirs = t === 'b' ? CH_DIAG : t === 'r' ? CH_ORTH : CH_DIAG.concat(CH_ORTH);
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        for (;;) {
          const f = free(rr, cc); if (f < 0) break;
          out.push({ from: i, to: rr * 8 + cc });
          if (f === 1) break;
          rr += dr; cc += dc;
        }
      }
    }
  }
  return out;
}

// Zug ausführen → neue Stellung (die alte bleibt unverändert)
function chMake(s, m) {
  const b = s.b.slice(), p = b[m.from], me = s.turn;
  const epSq = me === 'w' ? m.to + 8 : m.to - 8;
  const cap = m.ep ? b[epSq] : b[m.to];
  // Umwandlung: gewählte Figur (m.pp = 'q' | 'r' | 'b' | 'n'), sonst Dame (Computer, Suche)
  b[m.to] = m.promo ? (me === 'w' ? (m.pp || 'q').toUpperCase() : (m.pp || 'q')) : p;
  b[m.from] = '';
  if (m.ep) b[epSq] = '';
  if (m.castle) { const [rf, rt] = { K: [63, 61], Q: [56, 59], k: [7, 5], q: [0, 3] }[m.castle]; b[rt] = b[rf]; b[rf] = ''; }
  const castle = { ...s.castle };
  if (p === 'K') castle.K = castle.Q = 0;
  if (p === 'k') castle.k = castle.q = 0;
  for (const [sq, key] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.from === sq || m.to === sq) castle[key] = 0;
  return { b, turn: chOpp(me), castle, ep: m.dbl ? (m.from + m.to) / 2 : -1, cap };
}

function chInCheck(s, color) {
  const k = s.b.indexOf(color === 'w' ? 'K' : 'k');
  return k >= 0 && chAttacked(s.b, k, chOpp(color));
}

function chLegal(s) {
  const me = s.turn, opp = chOpp(me);
  return chPseudo(s).filter(m => {
    if (m.castle) {                                     // nicht aus, durch oder ins Schach rochieren
      const pass = { K: [60, 61], Q: [60, 59], k: [4, 5], q: [4, 3] }[m.castle];
      if (pass.some(q => chAttacked(s.b, q, opp))) return false;
    }
    return !chInCheck(chMake(s, m), me);
  });
}

// Bewertung aus Sicht von Weiss
function chEval(b) {
  let sc = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const t = p.toLowerCase();
    if (p !== t) sc += CH_VAL[t] + CH_PST[t][i];
    else         sc -= CH_VAL[t] + CH_PST[t][i ^ 56];   // gespiegelt für Schwarz
  }
  return sc;
}

// Gute Züge zuerst prüfen → Alpha-Beta schneidet mehr ab
function chOrder(s, m) {
  const victim = m.ep ? 'p' : s.b[m.to]?.toLowerCase();
  return (victim ? CH_VAL[victim] * 10 - CH_VAL[s.b[m.from].toLowerCase()] : 0) + (m.promo ? 8000 : 0);
}

// Am Suchhorizont noch alle Schlagzüge zu Ende rechnen (sonst lässt der Computer Figuren hängen)
function chQuiesce(s, alpha, beta, qd) {
  const stand = (s.turn === 'w' ? 1 : -1) * chEval(s.b);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (qd <= 0) return stand;
  const caps = chLegal(s).filter(m => s.b[m.to] || m.ep || m.promo).sort((a, b) => chOrder(s, b) - chOrder(s, a));
  for (const m of caps) {
    const v = -chQuiesce(chMake(s, m), -beta, -alpha, qd - 1);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function chSearch(s, depth, alpha, beta, ply, qd) {
  const moves = chLegal(s);
  if (!moves.length) return chInCheck(s, s.turn) ? -100000 + ply : 0;   // Matt (früher = besser) / Patt
  if (depth === 0) return chQuiesce(s, alpha, beta, qd);
  moves.sort((a, b) => chOrder(s, b) - chOrder(s, a));
  let best = -Infinity;
  for (const m of moves) {
    const v = -chSearch(chMake(s, m), depth - 1, -beta, -alpha, ply + 1, qd);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

// --- Bots: Spielstärke über Suchtiefe, Schlagabtausch-Tiefe (q), Zufall (noise in Centipawns),
//     ganz zufällige Züge (rand) und Eröffnungsbuch (book). Elo-Werte sind ungefähre Einstufungen.
const CH_BOTS = [
  { id: 'ben',   name: 'Ben',   emoji: '🐣', elo: 250,  desc: 'Kennt gerade mal die Regeln und lässt oft Figuren stehen.', p: { depth: 1, q: 0, noise: 250, rand: 0.3 } },
  { id: 'tina',  name: 'Tina',  emoji: '🐢', elo: 400,  desc: 'Schlägt gerne, sieht aber selten, was danach passiert.',   p: { depth: 1, q: 0, noise: 150, rand: 0.15 } },
  { id: 'felix', name: 'Felix', emoji: '🦊', elo: 600,  desc: 'Deckt seine Figuren meistens – übersieht aber Drohungen.',  p: { depth: 1, q: 2, noise: 90, rand: 0.05 } },
  { id: 'bruno', name: 'Bruno', emoji: '🐻', elo: 800,  desc: 'Solider Vereinsanfänger, macht ab und zu grobe Fehler.',    p: { depth: 2, q: 2, noise: 60, rand: 0.03 } },
  { id: 'olga',  name: 'Olga',  emoji: '🦉', elo: 1000, desc: 'Rechnet zwei Züge voraus und nutzt hängende Figuren aus.',  p: { depth: 2, q: 3, noise: 50, rand: 0.02 } },
  { id: 'wolf',  name: 'Wolf',  emoji: '🐺', elo: 1200, desc: 'Spielt die Eröffnung nach Buch und bestraft Fehler.',       p: { depth: 2, q: 5, noise: 6, book: 1 } },
  { id: 'adler', name: 'Adler', emoji: '🦅', elo: 1400, desc: 'Sieht drei Halbzüge weit – Taktik ist seine Stärke.',       p: { depth: 3, q: 4, noise: 20, book: 1 } },
  { id: 'drago', name: 'Drago', emoji: '🐉', elo: 1600, desc: 'Präzise und ohne Zufall. Gib ihm keine Chance.',            p: { depth: 3, q: 6, noise: 0, book: 1 } },
  { id: 'max',   name: 'Max',   emoji: '🤖', elo: 1800, desc: 'Der stärkste Bot: rechnet vier Halbzüge tief.',            p: { depth: 4, q: 6, noise: 0, book: 1 } },
];
const CH_BOT_ALIAS = { leicht: 'felix', mittel: 'wolf', schwer: 'drago' };   // alte Stufen
const chBot = id => CH_BOTS.find(b => b.id === (CH_BOT_ALIAS[id] || id)) || CH_BOTS[3];

// Buchzug aus den Eröffnungslinien, solange die Partie einer davon folgt
function chBookMove(s) {
  if (!s.sans || typeof CH_OPENINGS === 'undefined') return null;
  const played = s.sans.map(x => x.replace(/[+#]/g, ''));
  const cand = [];
  for (const O of CH_OPENINGS) O.lines.forEach((_, i) => {
    const L = chOpParse(O.id, i);
    if (L.length > played.length && played.every((x, k) => L[k].san === x)) cand.push(L[played.length]);
  });
  if (!cand.length) return null;
  const w = cand[Math.floor(Math.random() * cand.length)];
  return chLegal(s).find(m => m.from === w.from && m.to === w.to && (!m.promo || m.pp === w.pp)) || null;
}

function chBestMove(s, level) {
  const { depth, noise = 0, q, rand = 0, book } = CH_LEVELS[level] || chBot(level).p;
  const moves = chLegal(s).sort((a, b) => chOrder(s, b) - chOrder(s, a));
  if (!moves.length) return null;
  if (book) { const bm = chBookMove(s); if (bm) return bm; }
  if (rand && Math.random() < rand) return moves[Math.floor(Math.random() * moves.length)];
  if (depth >= 4) {                                      // Vorsortierung mit flacher Suche → mehr Abschnitte
    const pre = new Map(moves.map(m => [m, -chSearch(chMake(s, m), 1, -Infinity, Infinity, 1, 2)]));
    moves.sort((a, b) => pre.get(b) - pre.get(a));
  }
  // Suchfenster an der Wurzel: Züge, die mehr als 2×noise schlechter sind als der beste, können nie gewählt werden
  let best = null, bestT = -Infinity, maxRaw = -Infinity;
  for (const m of moves) {
    const alpha = maxRaw - 2 * noise;
    const v = -chSearch(chMake(s, m), depth - 1, -Infinity, -alpha, 1, q);
    if (best && v <= alpha) continue;
    if (v > maxRaw) maxRaw = v;
    const t = v + (Math.random() - 0.5) * 2 * noise;
    if (t > bestT) { bestT = t; best = m; }
  }
  return best;
}

// Nur Könige (+ höchstens eine Leichtfigur) → kein Matt mehr möglich
function chInsufficient(b) {
  const rest = b.filter(p => p && p.toLowerCase() !== 'k');
  return rest.length === 0 || (rest.length === 1 && 'nb'.includes(rest[0].toLowerCase()));
}

// --- Spielzustand + Oberfläche ---
// Die Figuren sind eigene, absolut positionierte Elemente mit fester ID (ch.ids läuft parallel zu ch.b).
// Ihre Lage steht in --x/--y; ändert sie sich, gleitet die Figur per CSS-Transition dorthin —
// bei eigenen Zügen, Computerzügen, dem Rochade-Turm und beim Zurücknehmen.
const CH_BASE = 52;                                     // Feldgrösse in px bei 100 % (manueller Zoom)
const CH_ZOOM_MIN = 0.5, CH_ZOOM_MAX = 2.4, CH_ZOOM_STEP = 0.1;
const CH_ROOK_MOVE = { K: [63, 61], Q: [56, 59], k: [7, 5], q: [0, 3] };
let ch = null;
let chUI = null;                                        // DOM-Referenzen des aufgebauten Bretts
let chDrag = null;
let chZoom = parseFloat(localStorage.getItem('chessZoom')) || 0;   // 0 = automatisch ans Fenster anpassen

const chSqName = i => 'abcdefgh'[i & 7] + (8 - (i >> 3));
const chPosKey = s => s.b.join(',') + s.turn + s.castle.K + s.castle.Q + s.castle.k + s.castle.q + s.ep;
function chXY(i) { let x = i & 7, y = i >> 3; if (ch.flip) { x = 7 - x; y = 7 - y; } return [x, y]; }
const chMyTurn = () => !ch.over && !ch.thinking && !ch.promoPick && (ch.mode === 'pvp' || ch.turn === ch.color) &&
  (ch.mode !== 'online' || (chNet.connected && ch.net?.you === ch.color));

function newChess(opts = {}) {
  const prev = ch;
  const b = CH_START.split('').map(c => (c === '.' ? '' : c));
  let n = 0;
  ch = {
    id: (prev?.id || 0) + 1,
    b, ids: b.map(p => (p ? ++n : 0)), nextId: n + 1,
    turn: 'w', castle: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, half: 0,
    hist: [], sans: [], keys: [], sel: -1, last: null, over: null, thinking: false,
    hint: null, promoPick: null, resultHidden: false, evalPct: 50, cls: [], acc: [],
    gid: Date.now(), recorded: false, coachMsg: null, puzzle: null, op: null, unrated: false, eloRes: null, spent: 0,
    mode:  opts.mode  || (!CH_TRAIN.includes(prev?.mode) && prev?.mode) || 'ai',
    level: chBot(opts.level || prev?.level || 'bruno').id,
    color: opts.color || (!CH_TRAIN.includes(prev?.mode) && prev?.color) || 'w',
  };
  ch.flip = ch.mode === 'ai' && ch.color === 'b';
  ch.keys.push(chPosKey(ch));
  ch.legal = chLegal(ch);
  chBuild(true);
  chSave();
  chMaybeAI();
}

// --- Partie speichern / laden (übersteht Neuladen) ---
const CH_SAVE_KEYS = ['b', 'ids', 'nextId', 'turn', 'castle', 'ep', 'half', 'hist', 'sans', 'cls', 'keys', 'last', 'over',
                      'mode', 'level', 'color', 'flip', 'evalPct', 'acc', 'gid', 'recorded', 'coachMsg', 'puzzle', 'op', 'unrated', 'eloRes', 'spent', 'net'];
function chSave() {
  try { const o = {}; CH_SAVE_KEYS.forEach(k => o[k] = ch[k]); localStorage.setItem('chessGame', JSON.stringify(o)); } catch {}
}
function chLoad() {
  try {
    const o = JSON.parse(localStorage.getItem('chessGame') || 'null');
    if (!o || !Array.isArray(o.b) || o.b.length !== 64 || !Array.isArray(o.ids)) return false;
    ch = { sel: -1, hint: null, promoPick: null, resultHidden: false, ...o, id: (ch?.id || 0) + 1, thinking: false };
    if (!Array.isArray(ch.cls)) ch.cls = [];
    if (!Array.isArray(ch.acc)) ch.acc = [];
    ch.legal = chLegal(ch);
    return true;
  } catch { return false; }
}

// --- Notation (Figurensymbole statt Buchstaben, z. B. ♞f3, exd5, O-O, e8=♛, +, #) ---
function chSAN(s, m) {
  if (m.castle) return 'Kk'.includes(m.castle) ? 'O-O' : 'O-O-O';
  const p = s.b[m.from], t = p.toLowerCase(), cap = !!(s.b[m.to] || m.ep);
  if (t === 'p') {
    return (cap ? 'abcdefgh'[m.from & 7] + 'x' : '') + chSqName(m.to) + (m.promo ? '=' + CH_GLYPH[m.pp || 'q'] + CH_TEXT : '');
  }
  let out = CH_GLYPH[t] + CH_TEXT;
  const rivals = s.legal.filter(o => o.to === m.to && o.from !== m.from && s.b[o.from] === p);
  if (rivals.length) {
    const sameFile = rivals.some(o => (o.from & 7) === (m.from & 7));
    const sameRank = rivals.some(o => (o.from >> 3) === (m.from >> 3));
    out += !sameFile ? 'abcdefgh'[m.from & 7] : !sameRank ? String(8 - (m.from >> 3)) : chSqName(m.from);
  }
  return out + (cap ? 'x' : '') + chSqName(m.to);
}

function chCheckOver() {
  const reps = ch.keys.filter(k => k === ch.keys[ch.keys.length - 1]).length;
  if (!ch.legal.length) ch.over = chInCheck(ch, ch.turn) ? { type: 'mate', winner: chOpp(ch.turn) } : { type: 'stalemate' };
  else if (chInsufficient(ch.b)) ch.over = { type: 'material' };
  else if (reps >= 3)            ch.over = { type: 'repetition' };
  else if (ch.half >= 100)       ch.over = { type: 'fifty' };
  else ch.over = null;
}

// --- Zug ausführen ---
function chPlay(m) {
  ch.hist.push({ b: ch.b, ids: ch.ids, turn: ch.turn, castle: ch.castle, ep: ch.ep, half: ch.half, last: ch.last, over: ch.over });
  const san = chSAN(ch, m);
  const before = { b: ch.b, turn: ch.turn, castle: ch.castle, ep: ch.ep };   // Stellung vor dem Zug (für die Bewertung)
  const human = ch.mode === 'pvp' || ch.turn === ch.color;
  const n = chMake(ch, m);
  const ids = ch.ids.slice();
  if (m.ep) ids[ch.turn === 'w' ? m.to + 8 : m.to - 8] = 0;
  ids[m.to] = ids[m.from]; ids[m.from] = 0;
  if (m.castle) { const [rf, rt] = CH_ROOK_MOVE[m.castle]; ids[rt] = ids[rf]; ids[rf] = 0; }
  const pawnOrCapture = ch.b[m.from].toLowerCase() === 'p' || !!n.cap;
  Object.assign(ch, { b: n.b, ids, turn: n.turn, castle: n.castle, ep: n.ep, half: pawnOrCapture ? 0 : ch.half + 1,
                      last: { from: m.from, to: m.to }, sel: -1, hint: null, promoPick: null, resultHidden: false, spawnPick: null });
  ch.legal = chLegal(ch);
  ch.keys.push(chPosKey(ch));
  chCheckOver();
  ch.sans.push(san + (ch.over?.type === 'mate' ? '#' : chInCheck(ch, ch.turn) ? '+' : ''));
  if (ch.mode === 'puzzle') {
    chSync();
    chSave();
    chUpdateEval();
    if (human) chPuzzleCheck(before, m);
    return;
  }
  if (ch.mode === 'opening') {
    chSync();
    chSave();
    chUpdateEval();
    chOpCheck(m, human);
    return;
  }
  if (ch.mode === 'online') {
    chNetAfterMove(m, human);
    if (chNet.replay) return;
    chQueueClassify(before, m, ch.sans.length - 1, human && !chNet.applying);
    chSync();
    chSave();
    chUpdateEval();
    if (!human) chTryPremoveSoon();
    return;
  }
  chQueueClassify(before, m, ch.sans.length - 1, human);
  chSync();
  chSave();
  chUpdateEval();
  chRecordGame();
  chMaybeAI();
  if (!human) chTryPremoveSoon();
}

// Eigener Zug: bei Umwandlung erst die Figur wählen lassen
function chTry(m) {
  if (m.promo) { ch.promoPick = m; ch.sel = -1; chSync(); return; }
  chPlay(m);
}

function chMaybeAI() {
  if (ch.mode !== 'ai' || ch.over || ch.turn === ch.color) { chSync(); return; }
  ch.thinking = true;
  chSync();
  const id = ch.id, t0 = performance.now();
  setTimeout(() => {                                    // erst zeichnen ("denkt…"), dann rechnen
    if (!ch || ch.id !== id || !ch.thinking) return;
    const reply = chBestMove(ch, ch.level);
    // eigene Zuganimation fertig laufen lassen, bevor der Computer zieht
    setTimeout(() => {
      if (!ch || ch.id !== id || !ch.thinking) return;
      ch.thinking = false;
      if (reply) chPlay(reply); else chSync();
    }, Math.max(0, 420 - (performance.now() - t0)));
  }, 40);
}

function chUndo() {
  if (!ch || !ch.hist.length || ch.mode === 'online') return;
  chRelease();
  ch.thinking = false;
  if (ch.mode === 'ai' && !ch.over) ch.unrated = true;   // Zurücknehmen → Partie zählt nicht für die Elo
  ch.id++;                                              // laufende Computerberechnung verwerfen
  ch.spawnPick = null;
  ch.premove = null;
  do {
    const { spawn, ...h } = ch.hist.pop();
    Object.assign(ch, h);
    if (spawn) chSpawnRefund(spawn);                    // gekaufte Figur zurückgenommen → Elo zurück
    ch.sans.pop();
    ch.cls.length = ch.sans.length;
    ch.acc.length = ch.sans.length;
    ch.keys.pop();
  } while ((ch.mode === 'ai' || CH_TRAIN.includes(ch.mode)) && ch.turn !== ch.color && ch.hist.length);
  Object.assign(ch, { sel: -1, hint: null, promoPick: null, resultHidden: false });
  if (ch.op) Object.assign(ch.op, { done: false, msg: '' });
  ch.legal = chLegal(ch);
  chCheckOver();
  chSync();
  chSave();
  chUpdateEval();
  if (ch.mode === 'opening') chOpResume(); else chMaybeAI();   // falls man mit Schwarz ganz zurück ist
}

function chFlip() { ch.flip = !ch.flip; chBuildSquares(); chSync(); chSave(); }

function chHint() {
  if (!chMyTurn() || ch.mode === 'online') return;
  const m = ch.mode === 'puzzle' ? chPzHint() : ch.mode === 'opening' ? chOpHint() : chBestMove(ch, 'mittel');
  if (!m) return;
  if (ch.mode === 'ai') ch.unrated = true;              // Tipp → ungewertet
  ch.hint = { from: m.from, to: m.to };
  chSync();
  const id = ch.id, mark = ch.hint;
  setTimeout(() => { if (ch && ch.id === id && ch.hint === mark) { ch.hint = null; chSync(); } }, 3000);
}

// Bewertungsleiste: Schlagabtausch-Suche aus Sicht von Weiss, weich auf 0–100 % abgebildet
function chUpdateEval() {
  const id = ch.id;
  setTimeout(() => {
    if (!ch || ch.id !== id) return;
    let pct;
    if (ch.over?.type === 'mate') pct = ch.over.winner === 'w' ? 100 : 0;
    else if (ch.over) pct = 50;
    else {
      const v = chQuiesce(ch, -1e9, 1e9, 4);
      pct = 50 + 50 * Math.tanh((ch.turn === 'w' ? v : -v) / 500);
    }
    ch.evalPct = pct;
    chSyncEval();
  }, 0);
}

// --- Zoom ---
function chSetZoom(z) {
  chZoom = z;
  localStorage.setItem('chessZoom', String(z));
  G_FIT['gpanel-chess']();
}
function chZoomBy(dir) {
  const cur = chZoom || (chUI ? parseFloat(chUI.board.style.getPropertyValue('--ch-cell')) / CH_BASE : 1) || 1;
  const z = Math.round(Math.min(CH_ZOOM_MAX, Math.max(CH_ZOOM_MIN, cur + dir * CH_ZOOM_STEP)) * 10) / 10;
  chSetZoom(z);
}

function chFit() {
  const el = document.getElementById('gpanel-chess');
  if (!chUI || !el || el.clientWidth < 60 || el.classList.contains('ch-view-stats')) return;
  const main = chUI.main, wrap = chUI.wrap;
  const ws = getComputedStyle(wrap);
  const extraW = chUI.evalbar.offsetWidth + 8 + parseFloat(ws.paddingLeft) + parseFloat(ws.paddingRight) + 2;
  const extraH = parseFloat(ws.paddingTop) + parseFloat(ws.paddingBottom) + 2;
  const s = gPanelSpace(el, main);
  let cell;
  if (chZoom > 0) {
    cell = Math.round(CH_BASE * chZoom);
    // Passt das Brett nicht ins Fenster → Fenster mitwachsen lassen (sofern nicht maximiert)
    const w = fwEl('games'), st = fwState('games');
    const needW = cell * 8 + extraW - s.w, needH = cell * 8 + extraH - s.h;
    if (w && !st.maximized && !st.minimized && (needW > 1 || needH > 1)) {
      const nw = Math.min(innerWidth - 16,  w.offsetWidth  + Math.max(0, needW));
      const nh = Math.min(innerHeight - 16, w.offsetHeight + Math.max(0, needH));
      w.style.width  = nw + 'px';
      w.style.height = nh + 'px';
      w.style.left = Math.max(8, Math.min(w.offsetLeft, innerWidth  - nw - 8)) + 'px';
      w.style.top  = Math.max(8, Math.min(w.offsetTop,  innerHeight - nh - 8)) + 'px';
    }
  } else {
    cell = Math.floor(Math.min((s.w - extraW) / 8, (s.h - extraH) / 8));
  }
  cell = Math.max(22, Math.min(130, cell));
  // Grösse ändert sich → Figuren sofort mitnehmen (sonst gleiten sie den Feldern hinterher)
  if (chUI.board.style.getPropertyValue('--ch-cell') !== cell + 'px') {
    chUI.board.classList.add('ch-resizing');
    chUI.board.style.setProperty('--ch-cell', cell + 'px');
    void chUI.board.offsetWidth;
    requestAnimationFrame(() => chUI?.board.classList.remove('ch-resizing'));
  }
  chUI.zoomLabel.textContent = chZoom > 0 ? Math.round(chZoom * 100) + ' %' : 'Auto';
}

// --- Aufbau ---
function chBuild(entering) {
  chDrag = null;
  const el = document.getElementById('gpanel-chess');
  if (!el) return;
  el.classList.remove('ch-view-stats');
  el.innerHTML = `
    <div class="ch-top"></div>
    <div class="ch-main">
      <div class="ch-evalbar" title="Bewertung der Stellung (weiss = Vorteil Weiss)"><div class="ch-evalfill"></div></div>
      <div class="g-board ch-wrap">
        <div class="ch-board">
          <div class="ch-squares"></div>
          <div class="ch-pieces"></div>
          <div class="ch-fx"></div>
          <div class="ch-overlay"></div>
        </div>
      </div>
    </div>
    <div class="ch-info"><span class="ch-caps" data-side="top"></span><span class="ch-caps" data-side="bottom"></span></div>
    <div class="g-status ch-status"></div>
    <div class="ch-shop" hidden></div>
    <div class="ch-coach"></div>
    <div class="ch-moves"></div>
    <div class="ch-actions">
      <div class="ch-zoom">
        <button class="ch-ibtn" data-act="zoom-" title="Brett verkleinern (−)">−</button>
        <button class="ch-zoomlbl" data-act="zoom-auto" title="An Fenster anpassen"></button>
        <button class="ch-ibtn" data-act="zoom+" title="Brett vergrössern (+)">+</button>
      </div>
      <button class="ch-ibtn" data-act="flip" title="Brett drehen (F)">⇅</button>
      <button class="ch-ibtn" data-act="hint" title="Tipp zeigen (H) – gegen einen Bot wird die Partie dann ungewertet">💡</button>
      <button class="ch-ibtn" data-act="coach" title="Coach (C): erklärt deine Züge, zeigt bessere Züge und warnt vor Figuren in Gefahr">🎓</button>
      <button class="ch-ibtn" data-act="stats" title="Statistik (S)">📊</button>
      <button class="ch-ibtn" data-act="shop" title="Figuren mit Elo-Punkten kaufen (K)">🛒</button>
      <button class="ch-ibtn" data-act="resign" title="Aufgeben">🏳</button>
      <button class="g-btn g-btn-dim" data-act="undo" title="Zug zurücknehmen (Z / ←) – gegen einen Bot wird die Partie dann ungewertet">↶ Zurück</button>
      <button class="g-btn" data-act="new">Neues Spiel</button>
    </div>
    <div class="ch-statsview"></div>`;
  chUI = {
    el, top: el.querySelector('.ch-top'), main: el.querySelector('.ch-main'), wrap: el.querySelector('.ch-wrap'),
    board: el.querySelector('.ch-board'), squaresEl: el.querySelector('.ch-squares'), layer: el.querySelector('.ch-pieces'),
    overlay: el.querySelector('.ch-overlay'), evalbar: el.querySelector('.ch-evalbar'), evalfill: el.querySelector('.ch-evalfill'),
    capsTop: el.querySelector('[data-side="top"]'), capsBottom: el.querySelector('[data-side="bottom"]'),
    status: el.querySelector('.ch-status'), moves: el.querySelector('.ch-moves'),
    zoomLabel: el.querySelector('.ch-zoomlbl'), undoBtn: el.querySelector('[data-act="undo"]'),
    hintBtn: el.querySelector('[data-act="hint"]'), coachBtn: el.querySelector('[data-act="coach"]'),
    resignBtn: el.querySelector('[data-act="resign"]'), newBtn: el.querySelector('.ch-actions [data-act="new"]'),
    coach: el.querySelector('.ch-coach'), statsView: el.querySelector('.ch-statsview'), coachHTML: '', overlayHTML: null,
    shop: el.querySelector('.ch-shop'), shopBtn: el.querySelector('[data-act="shop"]'), shopHTML: '',
    fx: el.querySelector('.ch-fx'), badge: null, badgeKey: '',
    pieces: new Map(), movesSig: '', entering,
  };
  chUI.el.querySelector('.ch-actions').addEventListener('click', chOnAction);
  chUI.top.addEventListener('click', chOnAction);
  chUI.overlay.addEventListener('click', chOnAction);
  chUI.coach.addEventListener('click', chOnAction);
  chUI.shop.addEventListener('click', chOnAction);
  chUI.statsView.addEventListener('click', chOnAction);
  chUI.board.addEventListener('pointerdown', chOnPointerDown);
  chUI.board.addEventListener('contextmenu', e => e.preventDefault());
  chUI.board.addEventListener('wheel', e => {          // Ctrl + Mausrad = Zoom
    if (!e.ctrlKey) return;
    e.preventDefault();
    chZoomBy(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  chBuildSquares();
  chFit();
  chSync();
  chSyncEval();
}

function chBuildSquares() {
  let html = '';
  for (let vy = 0; vy < 8; vy++) {
    for (let vx = 0; vx < 8; vx++) {
      const i = ch.flip ? (7 - vy) * 8 + (7 - vx) : vy * 8 + vx;
      const coord = (vx === 0 ? `<span class="ch-rank">${8 - (i >> 3)}</span>` : '') +
                    (vy === 7 ? `<span class="ch-file">${'abcdefgh'[i & 7]}</span>` : '');
      html += `<div class="ch-sq ${((i >> 3) + (i & 7)) % 2 ? 'ch-dark' : 'ch-light'}" data-i="${i}">${coord}</div>`;
    }
  }
  chUI.squaresEl.innerHTML = html;
  chUI.squares = [...chUI.squaresEl.children];
  chUI.evalbar.classList.toggle('ch-eval-flip', ch.flip);
}

function chOnAction(e) {
  const b = e.target.closest('[data-act]');
  if (!b || !ch) return;
  const act = b.dataset.act, val = b.dataset.val;
  if (act === 'mode' && ch.mode !== val)  chSwitchMode(val);
  if (act === 'pzsrc') chStartPuzzle(val);
  if (act === 'shop')  { ch.shopOpen = !ch.shopOpen; ch.spawnPick = null; chSync(); chFit(); }
  if (act === 'spawn' && chMyTurn() && ch.mode === 'ai') { chRelease(); ch.sel = -1; ch.spawnPick = ch.spawnPick === val ? null : val; chSync(); }
  if (act === 'net-create') chNetCreate(val);
  if (act === 'net-copy')   chNetCopy();
  if (act === 'net-server') chNetSaveServer();
  if (act === 'net-new' && (ch.over || !ch.net?.moves?.length || confirm('Neuen Raum erstellen? Die laufende Partie bleibt über den alten Link erreichbar.'))) chOnlineStart(null);
  if (act === 'bots')       chShowBots(true);
  if (act === 'bots-close') chShowBots(false);
  if (act === 'bot-pick')   chPickBot(val);
  if (act === 'op-open')  chShowOpenings(true);
  if (act === 'op-close') chShowOpenings(false);
  if (act === 'op-pick')  { const [oid, li] = val.split(':'); chStartOpening(oid, +li); }
  if (act === 'op-stage' && ch.op) chStartOpening(ch.op.oid, ch.op.li, val);
  if (act === 'op-restart' && ch.op) chStartOpening(ch.op.oid, ch.op.li, ch.op.stage);
  if (act === 'op-next' && ch.op) chOpNextLine();
  if (act === 'op-play' && ch.op) chOpPlayOn();
  if (act === 'coach') {
    chCoach.on = !chCoach.on;
    try { localStorage.setItem('chessCoach', JSON.stringify(chCoach)); } catch {}
    chSync();
    chFit();
  }
  if (act === 'stats') chToggleStats();
  if (act === 'stats-reset' && confirm('Schach-Statistik wirklich löschen? (Partien, Elo-Wertung, Rätsel-Fortschritt und gespeicherte eigene Fehler)')) {
    try { localStorage.removeItem(CH_STATS_KEY); localStorage.removeItem(CH_POOL_KEY); localStorage.removeItem(CH_ELO_KEY); } catch {}
    chRenderStats();
  }
  if (act === 'resign') chResign();
  if (act === 'color' && ch.color !== val) newChess({ color: val });
  if (act === 'level') { ch.level = val; chSync(); chSave(); }
  if (act === 'new')   { if (ch.mode === 'online') { if (ch.over) chNetSend({ t: 'rematch' }); } else if (ch.mode === 'puzzle') chPzNext(); else if (ch.mode === 'opening') chStartOpening(ch.op.oid, ch.op.li, ch.op.stage); else newChess(); }
  if (act === 'undo')  chUndo();
  if (act === 'flip')  chFlip();
  if (act === 'hint')  chHint();
  if (act === 'zoom+') chZoomBy(1);
  if (act === 'zoom-') chZoomBy(-1);
  if (act === 'zoom-auto') chSetZoom(0);
  if (act === 'promo' && ch.promoPick) chPlay({ ...ch.promoPick, pp: val });
  if (act === 'promo-cancel') { ch.promoPick = null; chSync(); }
  if (act === 'result-hide') { ch.resultHidden = true; chSync(); }
}

// --- Bedienung wie bei chess.com ---
// Linke Maustaste: Drücken hebt die Figur an (sie folgt dem Zeiger), Ziehen + Loslassen = Zug.
//   Nur klicken = auswählen (Punkte zeigen die Ziele), dann aufs Zielfeld klicken; nochmals auf die Figur = abwählen.
//   Ist der Gegner am Zug, wird der Zug als Vorauszug (Premove) gemerkt und sofort gespielt, sobald du dran bist.
// Rechte Maustaste: ziehen = Pfeil, klicken = Feld markieren (Shift grün, Strg rot, Alt blau). Linksklick löscht alles.
function chSquareAt(e) {
  const r = chUI.board.getBoundingClientRect(), cell = r.width / 8;
  let x = Math.floor((e.clientX - r.left) / cell), y = Math.floor((e.clientY - r.top) / cell);
  if (x < 0 || x > 7 || y < 0 || y > 7) return -1;
  if (ch.flip) { x = 7 - x; y = 7 - y; }
  return y * 8 + x;
}

function chFollow(e) {
  const d = chDrag;
  if (!d?.pe || !chUI) return;
  const r = chUI.board.getBoundingClientRect(), cell = r.width / 8;
  // leichte Neigung in Bewegungsrichtung, klingt ab, sobald die Maus stillsteht
  const dx = d.lx === undefined ? 0 : e.clientX - d.lx;
  d.lx = e.clientX;
  d.tilt = Math.max(-14, Math.min(14, (d.tilt || 0) * 0.6 + dx * 0.9));
  d.pe.classList.add('ch-dragging');
  // Auf das Brett (+ kleinen Rand) begrenzen: weiter draussen würde der Spielbereich scrollen und das Brett verrutschen
  const clamp = v => Math.max(-cell * 0.15, Math.min(cell * 7.15, v));
  d.pe.style.translate = `${clamp(e.clientX - r.left - cell / 2)}px ${clamp(e.clientY - r.top - cell / 2)}px`;
  d.pe.style.rotate = d.tilt.toFixed(1) + 'deg';
  clearTimeout(d.tiltTimer);
  d.tiltTimer = setTimeout(() => { if (chDrag === d) { d.tilt = 0; d.pe.style.rotate = '0deg'; } }, 90);
  const t = chSquareAt(e);
  if (t !== d.over) {
    d.over = t;
    chUI.squares.forEach(sq => sq.classList.toggle('ch-over', +sq.dataset.i === t && t !== d.i));
  }
}

// Loslassen: Figur gleitet von der Zeigerposition auf ihr Feld (bzw. nach chPlay aufs Zielfeld)
function chRelease() {
  const d = chDrag;
  if (!d) return;
  chDrag = null;
  clearTimeout(d.tiltTimer);
  window.removeEventListener('pointermove', chOnPointerMove);
  chUI?.squares?.forEach(sq => sq.classList.remove('ch-over'));
  if (d.pe) { d.pe.classList.remove('ch-dragging'); d.pe.style.translate = ''; d.pe.style.rotate = ''; }
}

// --- Vorauszüge (Premoves) gegen Bot / Online-Gegner ---
function chCanPremove() {
  if (!ch || ch.over || ch.promoPick || ch.spawnPick || ch.turn === ch.color) return false;
  if (ch.mode === 'ai') return true;
  return ch.mode === 'online' && chNet.connected && ch.net?.you === ch.color;
}
// Ziele so, als wärst du am Zug – plus schräge Bauernfelder (dort könnte gleich etwas zum Schlagen stehen)
function chPremoveMoves() {
  const out = chPseudo({ ...ch, turn: ch.color, ep: -1 }), seen = new Set(out.map(m => m.from * 64 + m.to));
  const dir = ch.color === 'w' ? -8 : 8;
  ch.b.forEach((p, i) => {
    if (!p || chColor(p) !== ch.color || p.toLowerCase() !== 'p') return;
    for (const dx of [-1, 1]) {
      const x = (i & 7) + dx, to = i + dir + dx;
      if (x < 0 || x > 7 || to < 0 || to > 63 || seen.has(i * 64 + to)) continue;
      if (ch.b[to] && chColor(ch.b[to]) === ch.color) continue;
      out.push({ from: i, to, promo: to < 8 || to > 55 });
    }
  });
  return out;
}
const chSide = () => (chMyTurn() ? ch.turn : ch.color);
const chMovesNow = () => (chMyTurn() ? ch.legal : chCanPremove() ? chPremoveMoves() : []);

function chDoMove(m) {
  if (chMyTurn()) { chTry(m); return; }
  ch.premove = { from: m.from, to: m.to };
  ch.sel = -1;
  chSync();
}
function chTryPremove() {
  const pm = ch?.premove;
  if (!pm) return;
  ch.premove = null;
  const m = chMyTurn() && ch.legal.find(x => x.from === pm.from && x.to === pm.to);
  if (m) chPlay(m.promo ? { ...m, pp: 'q' } : m);       // Umwandlung beim Vorauszug: automatisch Dame
  else if (chUI) chSync();
}
function chTryPremoveSoon() {
  if (!ch?.premove) return;
  const id = ch.id;
  setTimeout(() => { if (ch && ch.id === id) chTryPremove(); }, 60);
}

function chPickUp(i, e) {
  ch.sel = i;
  chSync();
  chDrag = { i, pe: chUI.pieces.get(ch.ids[i]), x0: e.clientX, y0: e.clientY, moved: false };
  window.addEventListener('pointermove', chOnPointerMove);
  chFollow(e);
}

function chOnPointerDown(e) {
  if (!ch || e.target.closest('.ch-overlay > *')) return;
  if (e.button === 2) { chMarkStart(e); return; }
  if (e.button !== 0) return;
  e.preventDefault();
  chMarksClear();
  if (!chMyTurn() && !chCanPremove()) return;
  const i = chSquareAt(e);
  if (ch.spawnPick) {                                   // gekaufte Figur aufs Brett setzen
    if (i >= 0 && chSpawnOk(i, ch.spawnPick)) chSpawn(i);
    else { ch.spawnPick = null; chSync(); }
    return;
  }
  // Ausgewählte Figur → Klick auf ein Zielfeld
  if (ch.sel >= 0 && i >= 0 && i !== ch.sel) {
    const m = chMovesNow().find(x => x.from === ch.sel && x.to === i);
    if (m) { chRelease(); chDoMove(m); return; }
  }
  if (i >= 0 && ch.b[i] && chColor(ch.b[i]) === chSide()) {
    const wasSel = ch.sel === i;
    if (!chMyTurn()) ch.premove = null;                 // neuer Vorauszug ersetzt den alten
    chPickUp(i, e);
    chDrag.wasSel = wasSel;
  } else if (ch.sel >= 0 || ch.premove) {
    ch.sel = -1;
    ch.premove = null;
    chSync();
  }
}

function chOnPointerMove(e) {
  const d = chDrag;
  if (!d) return;
  if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 4) d.moved = true;
  chFollow(e);
}

function chOnPointerUp(e) {
  if (e.button === 2) { chMarkEnd(); return; }
  const d = chDrag;
  if (!d || e.button !== 0 || !chUI) return;
  const t = chSquareAt(e);
  chRelease();
  if (d.moved && t !== d.i) {
    const m = t >= 0 && chMovesNow().find(x => x.from === d.i && x.to === t);
    if (m) chDoMove(m); else chSync();                  // sonst gleitet sie zurück und bleibt ausgewählt
    return;
  }
  if (d.wasSel && !d.moved) { ch.sel = -1; chSync(); }  // nochmals auf die gewählte Figur geklickt → abwählen
}
window.addEventListener('pointerup', chOnPointerUp);
window.addEventListener('pointercancel', () => { if (chDrag) chRelease(); if (chMark) { chMark = null; chRenderMarks(); } });

// --- Pfeile und Markierungen (rechte Maustaste) ---
let chMark = null;                                      // laufender Rechtsklick: { from, to, color }
const CH_MARK_COLORS = { o: 'rgba(255,170,0,0.8)', g: 'rgba(130,190,70,0.85)', r: 'rgba(235,80,70,0.85)', b: 'rgba(72,160,230,0.85)' };
const chMarks = () => (chUI.marks ||= { sq: new Map(), ar: new Map(), ply: ch.sans.length });

function chMarkStart(e) {
  e.preventDefault();
  if (chDrag) { chRelease(); ch.sel = -1; chSync(); return; }     // Rechtsklick während des Ziehens = abbrechen
  if (ch.premove) { ch.premove = null; chSync(); return; }        // Rechtsklick löscht den Vorauszug
  const i = chSquareAt(e);
  if (i < 0) return;
  chMark = { from: i, to: i, color: e.shiftKey ? 'g' : e.ctrlKey ? 'r' : e.altKey ? 'b' : 'o' };
  window.addEventListener('pointermove', chMarkMove);
}
function chMarkMove(e) {
  if (!chMark || !chUI) return;
  const t = chSquareAt(e);
  if (t >= 0 && t !== chMark.to) { chMark.to = t; chRenderMarks(); }
}
function chMarkEnd() {
  window.removeEventListener('pointermove', chMarkMove);
  const k = chMark;
  chMark = null;
  if (!k || !chUI) return;
  const M = chMarks();
  if (k.from === k.to) M.sq.get(k.from) === k.color ? M.sq.delete(k.from) : M.sq.set(k.from, k.color);
  else { const key = k.from + '-' + k.to; M.ar.get(key) === k.color ? M.ar.delete(key) : M.ar.set(key, k.color); }
  chRenderMarks();
}
function chMarksClear() {
  if (!chUI?.marks || (!chUI.marks.sq.size && !chUI.marks.ar.size)) return;
  chUI.marks.sq.clear();
  chUI.marks.ar.clear();
  chRenderMarks();
}

// Pfeil im 8×8-Koordinatensystem; Springerzüge als „L“ wie bei chess.com
function chArrowSVG(from, to, color) {
  const [x1, y1] = chXY(from), [x2, y2] = chXY(to);
  const a = [x1 + 0.5, y1 + 0.5], b = [x2 + 0.5, y2 + 0.5];
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  const pts = (dx === 1 && dy === 2) ? [a, [a[0], b[1]], b] : (dx === 2 && dy === 1) ? [a, [b[0], a[1]], b] : [a, b];
  const n = pts.length, p = pts[n - 2], q = pts[n - 1];
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len;
  const head = 0.48, hw = 0.3;
  const base = [q[0] - ux * head, q[1] - uy * head];
  const s0 = pts[0], s1 = pts[1], l0 = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
  const start = n === 2 ? [s0[0] + (s1[0] - s0[0]) / l0 * 0.22, s0[1] + (s1[1] - s0[1]) / l0 * 0.22] : s0;
  const shaft = [start, ...pts.slice(1, -1), base].map(v => v.map(c => c.toFixed(3)).join(',')).join(' ');
  const tri = [q, [base[0] - uy * hw, base[1] + ux * hw], [base[0] + uy * hw, base[1] - ux * hw]].map(v => v.map(c => c.toFixed(3)).join(',')).join(' ');
  return `<g opacity="0.82" fill="${color}" stroke="${color}"><polyline points="${shaft}" fill="none" stroke-width="0.19" stroke-linejoin="miter"/>` +
         `<polygon points="${tri}" stroke="none"/></g>`;
}

function chRenderMarks() {
  if (!chUI || !ch) return;
  const M = chMarks();
  if (M.ply !== ch.sans.length) { M.sq.clear(); M.ar.clear(); M.ply = ch.sans.length; }   // Zug gespielt → weg
  for (const sq of chUI.squares) {
    const c = M.sq.get(+sq.dataset.i);
    sq.classList.toggle('ch-mark', !!c);
    if (c) sq.style.setProperty('--mk', CH_MARK_COLORS[c]); else sq.style.removeProperty('--mk');
  }
  const list = [...M.ar].map(([k, c]) => { const [f, t] = k.split('-').map(Number); return [f, t, c]; });
  if (chMark && chMark.from !== chMark.to) list.push([chMark.from, chMark.to, chMark.color]);
  const key = list.map(x => x.join(':')).join('|') + ch.flip;
  if (key === chUI.marksKey) return;
  chUI.marksKey = key;
  if (!chUI.uarrows || !chUI.fx.contains(chUI.uarrows)) {
    chUI.uarrows = document.createElement('div');
    chUI.uarrows.className = 'ch-uarrows';
    chUI.fx.appendChild(chUI.uarrows);
  }
  chUI.uarrows.innerHTML = list.length ? `<svg viewBox="0 0 8 8">${list.map(([f, t, c]) => chArrowSVG(f, t, CH_MARK_COLORS[c])).join('')}</svg>` : '';
}

// --- Darstellung aktualisieren ---
function chSync() {
  if (!chUI || !document.body.contains(chUI.el) || !ch) return;
  const seg = (act, items, cur) => `<div class="seg">${items.map(([k, label]) =>
    `<button class="seg-btn${cur === k ? ' active' : ''}" data-act="${act}" data-val="${k}">${label}</button>`).join('')}</div>`;
  const pool = ch.mode === 'puzzle' ? chPoolLoad().length : 0;
  chUI.top.innerHTML =
    seg('mode', [['ai', 'vs. Computer'], ['pvp', '2 Spieler'], ['puzzle', '🧩 Training'], ['opening', '📖 Eröffnungen'], ['online', '🌐 Online']], ch.mode) +
    (ch.mode === 'online' ? chNetBarHTML() : '') +
    (ch.mode === 'opening'
      ? `<button class="seg-btn ch-op-pickbtn" data-act="op-open" title="Eröffnung wählen (O)">📖 ${chOpFind(ch.op.oid).name} · ${chOpFind(ch.op.oid).lines[ch.op.li].name} ▾</button>` +
        seg('op-stage', [['learn', 'Lernen'], ['practice', 'Üben']], ch.op.stage)
      : '') +
    (ch.mode === 'puzzle'
      ? seg('pzsrc', [['tactic', `Taktik ${ch.puzzle.src === 'tactic' ? ch.puzzle.idx + 1 : (chStatsLoad().puzzles.next % CH_PUZZLES.length) + 1}/${CH_PUZZLES.length}`],
                      ['mine', `Meine Fehler (${pool})`]], ch.puzzle.src)
      : '') +
    (ch.mode === 'ai'
      ? seg('color', [['w', '♔' + CH_TEXT + ' Weiss'], ['b', '♚' + CH_TEXT + ' Schwarz']], ch.color) +
        `<button class="seg-btn ch-op-pickbtn" data-act="bots" title="Gegner wählen (B)">${chBot(ch.level).emoji} ${chBot(ch.level).name} (${chBot(ch.level).elo}) ▾</button>` +
        `<span class="ch-elo-chip" title="${ch.unrated ? 'Diese Partie ist ungewertet (Zurück oder Tipp benutzt)' : 'Deine Elo-Wertung'}">Elo <b>${chEloLoad().r}</b>${ch.unrated && !ch.over ? ' <i>ungewertet</i>' : ''}</span>`
      : '');

  // Felder
  const checkSq = chInCheck(ch, ch.turn) ? ch.b.indexOf(ch.turn === 'w' ? 'K' : 'k') : -1;
  const targets = new Map(ch.sel >= 0 ? chMovesNow().filter(m => m.from === ch.sel).map(m => [m.to, m]) : []);
  for (const sq of chUI.squares) {
    const i = +sq.dataset.i;
    sq.classList.toggle('ch-sel',   i === ch.sel);
    sq.classList.toggle('ch-last',  !!ch.last && (i === ch.last.from || i === ch.last.to));
    sq.classList.toggle('ch-check', i === checkSq);
    sq.classList.toggle('ch-hint',  !!ch.hint && (i === ch.hint.from || i === ch.hint.to));
    const t = targets.get(i);
    sq.classList.toggle('ch-move', !!t && !ch.b[i] && !t.ep);
    sq.classList.toggle('ch-pre', !!ch.premove && (i === ch.premove.from || i === ch.premove.to));
    sq.classList.toggle('ch-spawn-ok', !!ch.spawnPick && chSpawnOk(i, ch.spawnPick));
    sq.classList.toggle('ch-cap',  !!t && (!!ch.b[i] || !!t.ep));
  }

  // Figuren: vorhandene verschieben, neue einblenden, geschlagene wegdrehen
  const present = new Set();
  let n = 0;
  ch.ids.forEach((id, i) => {
    if (!id) return;
    present.add(id);
    const p = ch.b[i], color = chColor(p), glyph = CH_GLYPH[p.toLowerCase()] + CH_TEXT;
    let pe = chUI.pieces.get(id);
    const [x, y] = chXY(i);
    if (!pe) {
      pe = document.createElement('div');
      // Klasse + Lage VOR dem Festhalten setzen — sonst ist die Startlage "kein transform" (= Ecke a8)
      // und die Figur fliegt von dort auf ihr Feld
      pe.className = `ch-pc ch-${color}`;
      pe.textContent = glyph;
      pe.style.transition = 'none';
      pe.style.setProperty('--x', x); pe.style.setProperty('--y', y);
      chUI.layer.appendChild(pe);
      chUI.pieces.set(id, pe);
      void pe.offsetWidth;                               // Startlage festhalten, dann Übergänge wieder an
      pe.style.transition = '';
      // Spielstart: Figuren fallen reihenweise aufs Brett; sonst (Zurücknehmen) kurz aufploppen
      pe.animate(chUI.entering
        ? [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }]
        : [{ scale: '0.3', opacity: 0 }, { scale: '1', opacity: 1 }],
        { duration: chUI.entering ? 380 : 220, delay: chUI.entering ? (color === 'w' ? 7 - y : y) * 45 + (n++ % 8) * 12 : 0,
          easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
    }
    pe.className = `ch-pc ch-${color}` +
      (i === ch.sel ? ' ch-lift' : '') +
      (ch.over?.type === 'mate' && p.toLowerCase() === 'k' ? (color === ch.over.winner ? ' ch-king-win' : ' ch-king-fallen') : '') +
      (chDrag?.pe === pe ? ' ch-dragging' : '');
    if (pe.textContent !== glyph) pe.textContent = glyph;      // Umwandlung
    pe.style.setProperty('--x', x);
    pe.style.setProperty('--y', y);
  });
  chUI.entering = false;
  for (const [id, pe] of chUI.pieces) {
    if (present.has(id)) continue;
    chUI.pieces.delete(id);
    pe.classList.add('ch-captured');
    pe.animate([{ scale: '1', opacity: 1, rotate: '0deg' }, { scale: '0.2', opacity: 0, rotate: '-35deg' }],
               { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = () => pe.remove();
  }

  // Overlay: Umwandlungs-Auswahl oder Ergebnis
  let ov = '';
  const puzzleCard = ch.mode === 'puzzle' && ch.puzzle.done;
  if (ch.promoPick) {
    const [x] = chXY(ch.promoPick.to), white = ch.turn === 'w';
    ov = `<div class="ch-promo${(white && ch.flip) || (!white && !ch.flip) ? ' ch-promo-bottom' : ''}" style="--x:${x}" data-act="promo-cancel">` +
      ['q', 'r', 'b', 'n'].map(t => `<button class="ch-promo-btn ch-${ch.turn}" data-act="promo" data-val="${t}">${CH_GLYPH[t]}${CH_TEXT}</button>`).join('') +
      `</div>`;
  } else if (ch.mode === 'online' && chNetOverlayHTML() !== null) {
    ov = chNetOverlayHTML();
  } else if (ch.mode === 'opening' && ch.op.done && !ch.resultHidden) {
    ov = chOpCardHTML();
  } else if ((puzzleCard || (ch.over && ch.mode !== 'puzzle')) && !ch.resultHidden) {
    const r = puzzleCard ? chPzResult() : chResultText();
    ov = `<div class="ch-result"><div class="ch-result-icon">${r.icon}</div><div class="ch-result-text">${r.text}</div>
      <div class="ch-result-sub">${r.sub}</div>${puzzleCard ? '' : chGameSummaryHTML()}<div class="ch-result-btns">
      <button class="g-btn" data-act="new">${puzzleCard ? 'Nächstes Rätsel' : ch.mode === 'online' ? '🔁 Revanche' : 'Neues Spiel'}</button><button class="g-btn g-btn-dim" data-act="result-hide">Brett ansehen</button></div></div>`;
  }
  if (ov !== chUI.overlayHTML) { chUI.overlay.innerHTML = ov; chUI.overlayHTML = ov; }

  // Geschlagene Figuren + Materialvorteil (oben die Seite, die oben spielt)
  const topColor = ch.flip ? 'w' : 'b';
  chUI.capsTop.innerHTML    = chCapturedHTML(chOpp(topColor), topColor);
  chUI.capsBottom.innerHTML = chCapturedHTML(topColor, chOpp(topColor));

  // Status
  let status = '';
  if (ch.mode === 'puzzle') status = chPzStatus();
  else if (ch.mode === 'opening' && !ch.over) status = chOpStatus();
  else if (ch.mode === 'online' && !ch.over) status = chNetStatus();
  else if (ch.over) status = chResultText().text;
  else if (ch.thinking) status = `<span class="ch-dots">${ch.mode === 'ai' ? chBot(ch.level).emoji + ' ' + chBot(ch.level).name : '⏳ Computer'} denkt</span>`;
  else if (ch.promoPick) status = 'Figur für die Umwandlung wählen';
  else {
    status = ch.mode === 'ai' ? `Du bist am Zug (${ch.color === 'w' ? 'Weiss' : 'Schwarz'})` : `${ch.turn === 'w' ? 'Weiss' : 'Schwarz'} am Zug`;
    if (checkSq >= 0) status += ' – <b>Schach!</b>';
  }
  chUI.status.innerHTML = status;
  chUI.status.classList.toggle('ch-status-check', checkSq >= 0 && !ch.over);

  // Zugliste (nur neu aufbauen, wenn sich die Anzahl geändert hat → neuer Eintrag gleitet herein)
  const sig = ch.sans.length + '|' + ch.cls.join(',');
  if (chUI.movesSig !== sig) {
    const prevLen = +chUI.movesSig.split('|')[0];
    const grew = !!chUI.movesSig && ch.sans.length > prevLen;
    chUI.moves.innerHTML = ch.sans.length
      ? ch.sans.map((s, k) => (k % 2 === 0 ? `<span class="ch-mv-no">${k / 2 + 1}.</span>` : '') +
          `<span class="ch-mv${k === ch.sans.length - 1 ? ' ch-mv-last' + (grew ? ' ch-mv-new' : '') : ''}"${ch.cls[k] ? ` title="${CH_CLS[ch.cls[k]].label}"` : ''}>${s}${chAnnHTML(ch.cls[k])}</span>`).join('')
      : '<span class="ch-mv-empty">Noch keine Züge</span>';
    chUI.moves.scrollTop = chUI.moves.scrollHeight;
    chUI.movesSig = sig;
  }

  chRenderBadge();
  chRenderMarks();
  chRenderShop();
  chRenderCoach();
  chRenderArrows();
  chUI.resignBtn.hidden = ch.mode !== 'ai' && ch.mode !== 'online';
  chUI.resignBtn.disabled = ch.mode === 'online' ? !!ch.over || !chNet.connected || ch.net.you === 's' || !(ch.net.joined.w && ch.net.joined.b) : !!ch.over || !chMyIdx().length;
  chUI.el.classList.toggle('ch-no-eval', ch.mode === 'online' && !ch.over);
  chUI.newBtn.textContent = ch.mode === 'puzzle' ? 'Nächstes ›' : ch.mode === 'opening' ? 'Neu starten' : 'Neues Spiel';
  chUI.undoBtn.disabled = !ch.hist.length || ch.mode === 'online';
  chUI.hintBtn.disabled = !chMyTurn() || ch.mode === 'online';
  if (ch.mode === 'online') { chUI.newBtn.textContent = '🔁 Revanche'; chUI.newBtn.disabled = !ch.over || ch.net.you === 's'; } else chUI.newBtn.disabled = false;
}

function chSyncEval() {
  if (!chUI) return;
  chUI.evalfill.style.height = ch.evalPct.toFixed(1) + '%';
  const adv = (ch.evalPct - 50) / 50;
  chUI.evalbar.title = `Bewertung: ${adv > 0.05 ? 'Vorteil Weiss' : adv < -0.05 ? 'Vorteil Schwarz' : 'ausgeglichen'}`;
}

function chResultText() {
  const o = ch.over;
  if (ch.mode === 'online' && ch.net?.you !== 's' && o.winner) {
    const win = o.winner === ch.color;
    if (o.type === 'resign') return win ? { icon: '🏆', text: 'Dein Gegner hat aufgegeben – du gewinnst!', sub: '' } : { icon: '🏳', text: 'Aufgegeben – dein Gegner gewinnt', sub: 'Revanche?' };
    return win ? { icon: '🏆', text: 'Schachmatt – du gewinnst!', sub: 'Stark gespielt.' } : { icon: '😵', text: 'Schachmatt – dein Gegner gewinnt', sub: 'Revanche?' };
  }
  if (o.type === 'resign' && ch.mode === 'online') return { icon: '🏳', text: `Aufgegeben – ${o.winner === 'w' ? 'Weiss' : 'Schwarz'} gewinnt`, sub: '' };
  if (o.type === 'mate') {
    if (ch.mode === 'ai') return o.winner === ch.color
      ? { icon: '🏆', text: 'Schachmatt – du gewinnst!', sub: 'Stark gespielt.' }
      : { icon: chBot(ch.level).emoji, text: `Schachmatt – ${chBot(ch.level).name} gewinnt`, sub: 'Mit „Zurück“ kannst du es nochmals versuchen (dann ungewertet).' };
    return { icon: '🏁', text: `Schachmatt – ${o.winner === 'w' ? 'Weiss' : 'Schwarz'} gewinnt`, sub: '' };
  }
  if (o.type === 'resign') return { icon: '🏳', text: `Aufgegeben – ${chBot(ch.level).name} gewinnt`, sub: 'Nächstes Mal klappt es!' };
  const sub = { stalemate: 'Patt: kein Zug möglich, aber kein Schach.', material: 'Zu wenig Material für ein Matt.',
                repetition: 'Dreimal dieselbe Stellung.', fifty: '50 Züge ohne Schlag oder Bauernzug.' }[o.type];
  return { icon: '🤝', text: 'Remis', sub };
}

// Geschlagene Figuren von "lost" (Farbe) + Materialvorteil von "gain"
function chCapturedHTML(lost, gain) {
  const start = { q: 1, r: 2, b: 2, n: 2, p: 8 };
  const count = c => { const o = {}; ch.b.forEach(p => { if (p && chColor(p) === c) { const t = p.toLowerCase(); o[t] = (o[t] || 0) + 1; } }); return o; };
  const onBoard = count(lost);
  const glyphs = ['q', 'r', 'b', 'n', 'p'].map(t => (CH_GLYPH[t] + CH_TEXT).repeat(Math.max(0, start[t] - (onBoard[t] || 0)))).join('');
  const mat = c => Object.entries(count(c)).reduce((s, [t, k]) => s + CH_VAL[t] * k, 0);
  const diff = Math.round((mat(gain) - mat(lost)) / 100);
  return `<span class="ch-caps-pcs ch-${lost}">${glyphs}</span>${diff > 0 ? `<span class="ch-adv">+${diff}</span>` : ''}`;
}

// --- Zugbewertung wie bei chess.com ---
// Nach jedem Zug werden ALLE Züge der Stellung davor bewertet (Tiefe 2 + Schlagabtausch).
// Aus dem Unterschied zwischen bestem und gespieltem Zug (als Gewinnchance) ergibt sich die Klasse.
const CH_CLS = {
  brilliant:  { sym: '!!', label: 'Brillant',      color: '#26c2a3', ann: true },
  great:      { sym: '!',  label: 'Grossartig',    color: '#5c8bb0', ann: true },
  best:       { sym: '★',  label: 'Bester Zug',    color: '#81b64c', ann: true },
  excellent:  { sym: '✓',  label: 'Ausgezeichnet', color: '#96bc4b' },
  good:       { sym: '✓',  label: 'Gut',           color: '#8a9a78' },
  book:       { sym: '📖', label: 'Buchzug',       color: '#a88865' },
  forced:     { sym: '→',  label: 'Erzwungen',     color: '#97a1ab' },
  inaccuracy: { sym: '?!', label: 'Ungenauigkeit', color: '#f0c22c', ann: true },
  mistake:    { sym: '?',  label: 'Fehler',        color: '#e58f2a', ann: true },
  blunder:    { sym: '??', label: 'Patzer',        color: '#ca3431', ann: true },
  spawn:      { sym: '+',  label: 'Gekauft',       color: '#c9a227', ann: true },
};

// Centipawns → Gewinnchance 0..1 (wie bei chess.com: grosse Vorteile zählen kaum noch mehr)
function chWinP(cp) { cp = Math.max(-1500, Math.min(1500, cp)); return 1 / (1 + Math.pow(10, -cp / 400)); }

// Opfer: Figur (kein Bauer/König) steht nach dem Zug so, dass der Gegner Material gewinnen kann
function chIsSacrifice(s0, m) {
  const t = s0.b[m.from].toLowerCase();
  if (t === 'p' || t === 'k') return false;
  const v = CH_VAL[t];
  const capV = m.ep ? 100 : (s0.b[m.to] ? CH_VAL[s0.b[m.to].toLowerCase()] : 0);
  if (capV >= v) return false;                          // gleich- oder höherwertig geschlagen → kein Opfer
  const s1 = chMake(s0, m);
  const attackers = chLegal(s1).filter(x => x.to === m.to);
  if (!attackers.length) return false;
  const minAtt = Math.min(...attackers.map(x => CH_VAL[s1.b[x.from].toLowerCase()]));
  const defended = chAttacked(s1.b, m.to, s0.turn);
  return capV + (defended ? minAtt : 0) < v;            // nach Schlagen + Zurückschlagen bleibt ein Verlust
}

const CH_CLS_DEPTH = 2;                                 // + 1 für den Zug selbst = Tiefe 3 (sieht Opfer mit Matt danach)
const chClsScore = (s0, mm) => -chSearch(chMake(s0, mm), CH_CLS_DEPTH, -Infinity, Infinity, 1, 5);

// Klasse aus den Bewertungen aller Züge (scores) und des gespielten Zugs (played)
function chClassFromScores(s0, m, ply, scores, played) {
  const all = scores.slice().sort((a, b) => b - a);
  const best = all[0], second = all[1] ?? best;
  const wBest = chWinP(best), wPlayed = chWinP(played), drop = Math.max(0, wBest - wPlayed);

  if (drop >= 0.20) return 'blunder';
  if (drop >= 0.10) return 'mistake';
  if (drop >= 0.05) return 'inaccuracy';
  const isBest = played >= best - 5;
  const matePlan = played > 50000;                      // Zug führt in ein erzwungenes Matt
  if (drop < 0.02 && wPlayed >= 0.45 && (wBest < 0.97 || matePlan) && chIsSacrifice(s0, m)) return 'brilliant';
  if (isBest && wBest - chWinP(second) >= 0.12 && wBest < 0.97) return 'great';   // einziger guter Zug
  if (isBest && matePlan) return 'best';                // Matt ist nie nur ein "Buchzug"
  if (ply < 8 && drop < 0.03) return 'book';            // Eröffnung: solide Züge als Buchzug
  if (isBest) return 'best';
  if (drop < 0.02) return 'excellent';
  return 'good';
}

function chClassify(s0, m, ply) {                      // synchron (für Tests)
  const moves = chLegal(s0);
  if (moves.length === 1) return 'forced';
  return chClassFromScores(s0, m, ply, moves.map(mm => chClsScore(s0, mm)), chClsScore(s0, m));
}

// Asynchron in Häppchen von max. 8 ms → Seite und eine am Zeiger hängende Figur ruckeln nicht
function chQueueClassify(s0, m, idx, human) {
  const id = ch.id, san = ch.sans[idx];
  const alive = () => ch && ch.id === id && ch.sans[idx] === san;   // nicht zurückgenommen / kein neues Spiel
  const moves = chLegal(s0), scores = [];
  let k = 0;
  const finish = (c, played) => {
    if (!alive()) return;
    ch.cls[idx] = c;
    let bi = 0;
    scores.forEach((v, j) => { if (v > scores[bi]) bi = j; });
    const best = scores.length ? scores[bi] : played;
    ch.acc[idx] = c === 'forced' || c === 'book' ? 100 : Math.round(chAccuracy(chWinP(best) - chWinP(played)) * 10) / 10;
    if (human && ch.mode === 'ai' && moves.length > 1) {
      chPoolAdd(s0, moves[bi], best, c, san);
      ch.coachMsg = chCoachExplain(s0, m, moves[bi], best, played, c, idx);
    }
    chSave();
    chSync();
    if (human && idx === ch.sans.length - 1) chMoveFx(c, m.to);
    chRecordGame();
  };
  const step = () => {
    if (!alive()) return;
    const t0 = performance.now();
    while (k < moves.length && performance.now() - t0 < 8) scores.push(chClsScore(s0, moves[k++]));
    if (k < moves.length) { setTimeout(step, 0); return; }
    const played = chClsScore(s0, m);
    finish(chClassFromScores(s0, m, idx, scores, played), played);
  };
  if (moves.length === 1) setTimeout(() => finish('forced', 0), 30);
  else setTimeout(step, 30);
}

function chAnnHTML(c) {
  const k = c && CH_CLS[c];
  return k?.ann ? `<span class="ch-ann" style="color:${k.color}">${k.sym}</span>` : '';
}

// Abzeichen oben rechts im Zielfeld des letzten Zugs
function chRenderBadge() {
  if (!chUI) return;
  const idx = ch.sans.length - 1, c = ch.cls[idx];
  const key = c && ch.last ? `${idx}:${c}:${ch.last.to}:${ch.flip}` : '';
  if (key === chUI.badgeKey) return;
  chUI.badgeKey = key;
  chUI.badge?.remove();
  chUI.badge = null;
  if (!key) return;
  const k = CH_CLS[c], [x, y] = chXY(ch.last.to);
  const bd = document.createElement('div');
  bd.className = `ch-badge ch-badge-${c}`;
  bd.style.setProperty('--x', x);
  bd.style.setProperty('--y', y);
  bd.style.background = k.color;
  bd.textContent = k.sym;
  bd.title = k.label;
  chUI.fx.appendChild(bd);
  chUI.badge = bd;
}

// Effekte für eigene Züge: Einblendung + je nach Klasse Funken, Ring oder rotes Aufblitzen
function chMoveFx(c, sq) {
  if (!chUI) return;
  const k = CH_CLS[c], [x, y] = chXY(sq), fx = chUI.fx;
  const cell = parseFloat(chUI.board.style.getPropertyValue('--ch-cell')) || CH_BASE;
  const cx = (x + 0.5) * cell, cy = (y + 0.5) * cell;

  // Einblendung oben auf dem Brett
  fx.querySelector('.ch-toast')?.remove();
  const toast = document.createElement('div');
  toast.className = `ch-toast ch-toast-${c}`;
  toast.innerHTML = `<span class="ch-toast-sym" style="background:${k.color}">${k.sym}</span>${k.label}${c === 'brilliant' ? '!!' : c === 'great' ? '!' : ''}`;
  fx.appendChild(toast);
  toast.animate([
    { opacity: 0, translate: '-50% -12px', scale: '0.8' },
    { opacity: 1, translate: '-50% 0', scale: '1', offset: 0.12 },
    { opacity: 1, translate: '-50% 0', scale: '1', offset: 0.82 },
    { opacity: 0, translate: '-50% -8px', scale: '0.95' },
  ], { duration: 1900, easing: 'ease-out', fill: 'forwards' }).onfinish = () => toast.remove();

  const ring = (color, size, dur) => {
    const r = document.createElement('div');
    r.className = 'ch-ring';
    r.style.cssText = `left:${cx}px;top:${cy}px;border-color:${color}`;
    fx.appendChild(r);
    r.animate([{ scale: '0.3', opacity: 0.95 }, { scale: String(size), opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => r.remove();
  };
  const sparks = (n, colors, dist) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div');
      s.className = 'ch-spark';
      s.style.cssText = `left:${cx}px;top:${cy}px;background:${colors[i % colors.length]}`;
      fx.appendChild(s);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = cell * (dist + Math.random() * 0.6);
      s.animate([
        { translate: '0 0', scale: '1', opacity: 1 },
        { translate: `${Math.cos(a) * d}px ${Math.sin(a) * d}px`, scale: '0.2', opacity: 0 },
      ], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => s.remove();
    }
  };
  const flash = color => {
    const f = document.createElement('div');
    f.className = 'ch-flash';
    f.style.cssText = `--x:${x};--y:${y};background:${color}`;
    fx.appendChild(f);
    f.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => f.remove();
  };

  if (c === 'brilliant') { flash(k.color); ring(k.color, 3.2, 800); ring('#ffffff', 2.2, 650); sparks(18, [k.color, '#ffffff', '#9ff3e1'], 1.2); }
  else if (c === 'great') { ring(k.color, 2.8, 750); sparks(10, [k.color, '#ffffff'], 0.9); }
  else if (c === 'best')  { ring(k.color, 2.2, 650); sparks(6, [k.color], 0.7); }
  else if (c === 'spawn') { flash(k.color); ring(k.color, 2.8, 750); sparks(16, [k.color, '#fff3b0', '#ffffff'], 1.1); }
  else if (c === 'blunder') { flash(k.color); }
  else if (c === 'mistake') { flash(k.color); }
}


// --- Genauigkeit wie bei chess.com: aus dem Verlust an Gewinnchance pro Zug ---
const CH_BAD = ['inaccuracy', 'mistake', 'blunder'];
function chAccuracy(drop) { return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, drop) * 100) - 3.1669)); }
function chAccColor(a) { return a >= 90 ? '#26c2a3' : a >= 80 ? '#81b64c' : a >= 65 ? '#f0c22c' : a >= 50 ? '#e58f2a' : '#ca3431'; }
const chSanIn = (s, m) => chSAN({ ...s, legal: s.legal || chLegal(s) }, m);
const chMv = m => m && { from: m.from, to: m.to };
const chIsHumanIdx = k => ch.mode === 'pvp' || (k % 2 === 0) === (ch.color === 'w');
// Nominativ / Akkusativ / "… gewinnen"
const CH_PIECE = {
  p: ['Dein Bauer', 'deinen Bauern', 'einen Bauern'],       n: ['Dein Springer', 'deinen Springer', 'einen Springer'],
  b: ['Dein Läufer', 'deinen Läufer', 'einen Läufer'],      r: ['Dein Turm', 'deinen Turm', 'einen Turm'],
  q: ['Deine Dame', 'deine Dame', 'die Dame'],              k: ['Dein König', 'deinen König', 'den König'],
};

// ============================================================
//  COACH: erklärt deine Züge, warnt vor hängenden Figuren
// ============================================================
let chCoach = (() => { try { return { on: false, ...JSON.parse(localStorage.getItem('chessCoach') || '{}') }; } catch { return { on: false }; } })();

// Erklärung zum eigenen Zug (nach der Bewertung). best/played = Bewertung in Centipawns aus Sicht des Ziehenden.
function chCoachExplain(s0, m, bm, best, played, c, idx) {
  const msg = { idx, cls: c, text: '', best: null, threat: null };
  const same = bm.from === m.from && bm.to === m.to;
  const bestSan = chSanIn(s0, bm);
  if (!CH_BAD.includes(c)) {
    msg.text = {
      brilliant: 'Ein starkes Opfer – genau so spielt man auf Angriff!',
      great:     'Der einzige wirklich gute Zug – super gefunden!',
      best:      'Genau der Zug, den auch der Computer spielen würde.',
      excellent: 'Sehr stark – fast so gut wie der beste Zug.',
      good:      'Ordentlicher Zug.',
      book:      'Ein bekannter, solider Eröffnungszug.',
      forced:    'Der einzige legale Zug.',
    }[c] || '';
    if (!same && (c === 'good' || c === 'excellent')) { msg.text += ` Noch etwas besser war ${bestSan}.`; msg.best = chMv(bm); }
    return msg;
  }
  msg.best = chMv(bm);
  // Stärkste Antwort des Gegners auf den gespielten Zug
  const s1 = chMake(s0, m);
  s1.legal = chLegal(s1);
  let reply = null, rv = -Infinity;
  for (const r of s1.legal) {
    const v = -chSearch(chMake(s1, r), 1, -Infinity, Infinity, 2, 4);
    if (v > rv) { rv = v; reply = r; }
  }
  const parts = [];
  if (reply && played < -50000) {
    parts.push(`Danach kann der Gegner mit ${chSanIn(s1, reply)} Matt setzen.`);
    msg.threat = chMv(reply);
  } else if (reply && (s1.b[reply.to] || reply.ep)) {
    const t = reply.ep ? 'p' : s1.b[reply.to].toLowerCase(), rs = chSanIn(s1, reply);
    msg.threat = chMv(reply);
    parts.push(reply.to === m.to
      ? `${CH_PIECE[t][0]} auf ${chSqName(m.to)} ist nicht sicher – der Gegner schlägt mit ${rs}.`
      : `Danach kann der Gegner mit ${rs} ${CH_PIECE[t][1]} schlagen.`);
  }
  const bt = s0.b[bm.to];
  if (best > 50000) parts.push(`${parts.length ? 'Und: Hier' : 'Hier'} gab es ein erzwungenes Matt – beginnend mit ${bestSan}.`);
  else {
    if (bt && !same) parts.push(`Mit ${bestSan} hättest du ${CH_PIECE[bt.toLowerCase()][2]} gewinnen können.`);
    else parts.push(`Besser war ${bestSan}.`);
  }
  const drop = Math.round((chWinP(best) - chWinP(played)) * 100);
  msg.text = parts.join(' ') + (drop > 0 ? ` <span class="ch-coach-dim">(−${drop} % Gewinnchance)</span>` : '');
  return msg;
}

// Eigene Figuren, die angegriffen und nicht ausreichend gedeckt sind
function chHanging(s, color) {
  const caps = chLegal({ ...s, turn: chOpp(color), ep: -1 });
  const out = [];
  s.b.forEach((p, sq) => {
    if (!p || chColor(p) !== color || p.toLowerCase() === 'k') return;
    const att = caps.filter(m => m.to === sq);
    if (!att.length) return;
    const v = CH_VAL[p.toLowerCase()], minA = Math.min(...att.map(m => CH_VAL[s.b[m.from].toLowerCase()]));
    if (!chAttacked(s.b, sq, color) || minA + 50 < v) out.push(sq);   // Springer gegen Läufer gilt als gleichwertig
  });
  return out;
}

const CH_TIPS = {
  o: ['Entwickle zuerst Springer und Läufer – die Dame nicht zu früh herausholen.', 'Rochiere früh: Ein König in der Mitte ist gefährdet.',
      'Kämpfe um das Zentrum (e4, d4, e5, d5).', 'Ziehe in der Eröffnung nicht mehrmals dieselbe Figur.'],
  m: ['Vor jedem Zug: Welche Schachs, Schlagzüge und Drohungen gibt es?', 'Was will der Gegner mit seinem letzten Zug?',
      'Jede Figur sollte gedeckt sein – ungedeckte Figuren gehen leicht verloren.', 'Suche nach Gabeln, Fesselungen und Spiessen.',
      'Bist du Material vorne? Tausche Figuren und vereinfache.'],
  e: ['Im Endspiel ist der König stark: bring ihn ins Zentrum.', 'Freibauern müssen laufen!', 'Türme gehören hinter Freibauern.'],
};
function chTip() {
  const n = ch.sans.length;
  const np = ch.b.reduce((s, p) => s + (p && !'pPkK'.includes(p) ? CH_VAL[p.toLowerCase()] : 0), 0);
  const list = n < 16 ? CH_TIPS.o : np <= 2600 ? CH_TIPS.e : CH_TIPS.m;
  return list[Math.floor(n / 2) % list.length];
}

function chRenderCoach() {
  if (ch.mode === 'opening') {                         // Eröffnungen: Erklärbox immer sichtbar
    chUI.el.classList.add('ch-coach-on');
    chUI.coachBtn.disabled = true;
    for (const sq of chUI.squares) sq.classList.remove('ch-danger');
    const html = chOpCoachHTML();
    if (html !== chUI.coachHTML) { chUI.coach.innerHTML = html; chUI.coachHTML = html; }
    return;
  }
  const on = chCoach.on && ch.mode !== 'puzzle' && ch.mode !== 'online';
  chUI.el.classList.toggle('ch-coach-on', on);
  chUI.coachBtn.classList.toggle('active', chCoach.on);
  chUI.coachBtn.disabled = ch.mode === 'puzzle' || ch.mode === 'online';
  const myTurn = on && chMyTurn();
  let hang = [];
  if (myTurn) {
    const key = chPosKey(ch);
    if (chUI.hangKey !== key) { chUI.hangKey = key; chUI.hang = chHanging(ch, ch.turn); }
    hang = chUI.hang;
  }
  const set = new Set(hang);
  for (const sq of chUI.squares) sq.classList.toggle('ch-danger', set.has(+sq.dataset.i));
  if (!on) { if (chUI.coachHTML) { chUI.coach.innerHTML = ''; chUI.coachHTML = ''; } return; }

  const n = ch.sans.length;
  const msg = ch.mode === 'ai' && ch.coachMsg && ch.coachMsg.idx < n && ch.coachMsg.idx >= n - 2 ? ch.coachMsg : null;
  const lastMine = n && chIsHumanIdx(n - 1) ? n - 1 : n - 2;
  const pending = ch.mode === 'ai' && lastMine >= 0 && !ch.cls[lastMine] && !msg;
  let main, sub = '', btn = '';
  if (ch.over) main = 'Partie vorbei – unter 📊 siehst du, was gut lief und wo du dich verbessern kannst.';
  else if (msg) {
    const k = CH_CLS[msg.cls];
    main = `<span class="ch-coach-sym" style="background:${k.color}">${k.sym}</span><b>${k.label}.</b> ${msg.text}`;
    if (CH_BAD.includes(msg.cls) && ch.hist.length) btn = '<button class="g-btn g-btn-dim ch-coach-btn" data-act="undo" title="Zug zurücknehmen und nochmal versuchen">↶ Nochmal</button>';
  } else if (pending) main = '<span class="ch-dots">Ich schaue mir deinen Zug an</span>';
  else main = chTip();
  if (hang.length) {
    sub = '<span class="ch-coach-warn">⚠ In Gefahr: ' +
      hang.map(sq => CH_GLYPH[ch.b[sq].toLowerCase()] + CH_TEXT + chSqName(sq)).join(', ') + '</span>';
  } else if (msg && myTurn) sub = '<span class="ch-coach-dim">💡 ' + chTip() + '</span>';
  else if (ch.thinking) sub = '<span class="ch-coach-dim">Der Computer überlegt – was könnte er vorhaben?</span>';
  const html = `<span class="ch-coach-ico">🎓</span><div class="ch-coach-txt"><div class="ch-coach-main">${main}</div>` +
               (sub ? `<div class="ch-coach-sub">${sub}</div>` : '') + `</div>${btn}`;
  if (html !== chUI.coachHTML) { chUI.coach.innerHTML = html; chUI.coachHTML = html; }
}

// Pfeile: grün = besserer Zug, rot = Antwort des Gegners
function chRenderArrows() {
  const n = ch.sans.length;
  const msg = chCoach.on && ch.mode === 'ai' && !ch.over && ch.coachMsg && ch.coachMsg.idx < n && ch.coachMsg.idx >= n - 2 ? ch.coachMsg : null;
  const list = [];
  if (msg?.best) list.push([msg.best, 'best']);
  if (msg?.threat) list.push([msg.threat, 'threat']);
  const opA = ch.mode === 'opening' && chOpArrow();
  if (opA) list.push([opA, 'best']);
  const key = list.map(([a, t]) => `${t}${a.from}-${a.to}`).join() + ch.flip;
  if (key === chUI.arrowKey) return;
  chUI.arrowKey = key;
  chUI.arrows?.remove();
  chUI.arrows = null;
  if (!list.length) return;
  const arrow = (a, cls) => {
    const [x1, y1] = chXY(a.from), [x2, y2] = chXY(a.to);
    const ax = x1 + 0.5, ay = y1 + 0.5, bx = x2 + 0.5, by = y2 + 0.5;
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, px = -uy, py = ux;
    const w = 0.09, hw = 0.24, head = 0.42;
    const sx = ax + ux * 0.2, sy = ay + uy * 0.2, ex = bx - ux * 0.1, ey = by - uy * 0.1;
    const hx = ex - ux * head, hy = ey - uy * head;
    const pts = [sx + px * w, sy + py * w, hx + px * w, hy + py * w, hx + px * hw, hy + py * hw, ex, ey,
                 hx - px * hw, hy - py * hw, hx - px * w, hy - py * w, sx - px * w, sy - py * w];
    return `<polygon class="ch-arrow-${cls}" points="${pts.map(v => v.toFixed(3)).join(' ')}"/>`;
  };
  const d = document.createElement('div');
  d.className = 'ch-arrows';
  d.innerHTML = `<svg viewBox="0 0 8 8">${list.map(([a, t]) => arrow(a, t)).join('')}</svg>`;
  chUI.fx.prepend(d);
  chUI.arrows = d;
}

// ============================================================
//  STATISTIK: Siege / Niederlagen, Genauigkeit, Zugqualität
// ============================================================
const CH_STATS_KEY = 'chessStats', CH_POOL_KEY = 'chessMistakes';
function chStatsLoad() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(CH_STATS_KEY) || 'null'); } catch {}
  if (!s || !Array.isArray(s.games)) s = { games: [] };
  s.puzzles = { tried: 0, solved: 0, streak: 0, best: 0, next: 0, ...(s.puzzles || {}) };
  return s;
}
function chStatsSave(s) { try { localStorage.setItem(CH_STATS_KEY, JSON.stringify(s)); } catch {} }

function chPhaseOf(k) {
  if (k < 20) return 'o';
  const b = ch.hist[k]?.b || ch.b;
  const np = b.reduce((s, p) => s + (p && !'pPkK'.includes(p) ? CH_VAL[p.toLowerCase()] : 0), 0);
  return np <= 2600 ? 'e' : 'm';
}
const chMyIdx = () => ch.sans.map((_, k) => k).filter(chIsHumanIdx);

// Fertige Partie gegen den Computer einmal speichern (wartet, bis alle eigenen Züge bewertet sind)
function chRecordGame() {
  if (!ch || ch.mode !== 'ai' || !ch.over || ch.recorded) return;
  const mine = chMyIdx();
  if (!mine.length || mine.some(k => !ch.cls[k])) return;
  ch.recorded = true;
  const o = ch.over, c = {}, ph = { o: 0, m: 0, e: 0 };
  mine.forEach(k => {
    c[ch.cls[k]] = (c[ch.cls[k]] || 0) + 1;
    if (ch.cls[k] === 'mistake' || ch.cls[k] === 'blunder') ph[chPhaseOf(k)]++;
  });
  const am = mine.filter(k => ch.cls[k] !== 'spawn'), acc = am.length ? am.reduce((s, k) => s + (ch.acc[k] ?? 100), 0) / am.length : 100;
  const st = chStatsLoad();
  const r = o.winner ? (o.winner === ch.color ? 'w' : 'l') : 'd';
  const bot = chBot(ch.level), entry = { id: ch.gid, t: Date.now(), r, end: o.type,
                  lvl: bot.id, be: bot.elo, col: ch.color, n: mine.length, acc: Math.round(acc * 10) / 10, c, ph, ...(ch.spent ? { sp: ch.spent } : {}) };
  if (!ch.unrated) {
    const E = chEloLoad(), before = E.r;
    const d = chEloDelta(before, bot.elo, r === 'w' ? 1 : r === 'd' ? 0.5 : 0, E.n);
    E.r = Math.max(100, before + d);
    E.n++;
    E.best = Math.max(E.best, E.r);
    E.hist = [...E.hist, E.r].slice(-200);
    chEloSave(E);
    ch.eloRes = { before, after: E.r, d: E.r - before };
    Object.assign(entry, { er: E.r, d: E.r - before });
  } else entry.ur = 1;
  st.games.push(entry);
  if (st.games.length > 500) st.games = st.games.slice(-500);
  chStatsSave(st);
  chSave();
  chSync();
  if (chUI?.el.classList.contains('ch-view-stats') && chUI.view === 'stats') chRenderStats();
}

// Ergebniskarte: Genauigkeit + Zugqualität der Partie
function chGameSummaryHTML() {
  if (ch.mode !== 'ai') return '';
  const mine = chMyIdx();
  if (!mine.length) return '';
  if (mine.some(k => !ch.cls[k])) return '<div class="ch-result-sum"><span class="ch-dots">Auswertung läuft</span></div>';
  const am = mine.filter(k => ch.cls[k] !== 'spawn'), acc = am.length ? am.reduce((s, k) => s + (ch.acc[k] ?? 100), 0) / am.length : 100, c = {};
  mine.forEach(k => { c[ch.cls[k]] = (c[ch.cls[k]] || 0) + 1; });
  const chips = ['brilliant', 'great', 'best', 'inaccuracy', 'mistake', 'blunder'].filter(k => c[k])
    .map(k => `<span class="ch-sum-chip" style="--c:${CH_CLS[k].color}" title="${CH_CLS[k].label}">${CH_CLS[k].sym} ${c[k]}</span>`).join('');
  const e = ch.eloRes;
  const elo = e ? `<div class="ch-result-elo">Elo ${e.before} → <b>${e.after}</b> <span class="${e.d > 0 ? 'chs-tw' : e.d < 0 ? 'chs-tl' : ''}">(${e.d > 0 ? '+' : ''}${e.d})</span></div>`
               : ch.unrated ? '<div class="ch-result-elo chs-dim">Ungewertet – Zurück oder Tipp benutzt</div>' : '';
  return `<div class="ch-result-sum"><span class="ch-sum-acc" style="color:${chAccColor(acc)}">${acc.toFixed(1)} %</span>Genauigkeit ${chips}</div>${elo}`;
}

// --- Elo-Wertung ---
const CH_ELO_KEY = 'chessElo', CH_ELO_START = 100000
;
function chEloLoad() {
  let e = null;
  try { e = JSON.parse(localStorage.getItem(CH_ELO_KEY) || 'null'); } catch {}
  return { r: CH_ELO_START, best: CH_ELO_START, n: 0, hist: [], ...(e && typeof e === 'object' ? e : {}) };
}
function chEloSave(e) { try { localStorage.setItem(CH_ELO_KEY, JSON.stringify(e)); } catch {} }
// Standard-Elo: erwartetes Ergebnis aus der Differenz; K = 40 in den ersten 20 Partien (vorläufig), danach 20
const chEloExpect = (me, opp) => 1 / (1 + Math.pow(10, (opp - me) / 400));
const chEloDelta = (me, opp, score, n) => Math.round((n < 20 ? 40 : 20) * (score - chEloExpect(me, opp)));

// Gegner wählen: Bot-Karten mit Bilanz gegen dich und Elo-Gewinn/-Verlust
function chShowBots(show = true) {
  chRelease();
  chUI.view = 'bots';
  chUI.el.classList.toggle('ch-view-stats', show);
  if (!show) { chFit(); return; }
  const E = chEloLoad(), g = chStatsLoad().games;
  const rec = CH_BOTS.reduce((best, b) => (Math.abs(b.elo - (E.r + 100)) < Math.abs(best.elo - (E.r + 100)) ? b : best));
  const cards = CH_BOTS.map(b => {
    const a = g.filter(x => chBot(x.lvl).id === b.id), w = a.filter(x => x.r === 'w').length, d = a.filter(x => x.r === 'd').length;
    const win = chEloDelta(E.r, b.elo, 1, E.n), loss = chEloDelta(E.r, b.elo, 0, E.n);
    return `<button class="ch-bot${b.id === chBot(ch.level).id ? ' active' : ''}" data-act="bot-pick" data-val="${b.id}">` +
      `<span class="ch-bot-emo">${b.emoji}</span><span class="ch-bot-body"><span class="ch-bot-name"><b>${b.name}</b><span class="ch-bot-elo">${b.elo}</span>` +
      `${b.id === rec.id ? '<i>Empfohlen</i>' : ''}</span><span class="ch-bot-desc">${b.desc}</span>` +
      `<span class="ch-bot-meta">${a.length ? `<span class="chs-tw">${w} S</span> · ${d} R · <span class="chs-tl">${a.length - w - d} N</span>` : 'Noch nie gespielt'}` +
      ` <span class="chs-dim">· Sieg <span class="chs-tw">+${win}</span> / Niederlage <span class="chs-tl">${loss}</span></span></span></span></button>`;
  }).join('');
  chUI.statsView.innerHTML =
    `<div class="chs-head"><b>🤖 Gegner wählen</b><button class="g-btn g-btn-dim" data-act="bots-close">✕ Zum Brett</button></div>` +
    `<div class="ch-op-intro">Deine Elo: <b>${E.r}</b>${E.n < 20 ? ` <span class="chs-dim">(vorläufig, ${E.n}/20 Partien)</span>` : ''} · Bestwert ${E.best}. ` +
    `Jede fertige Partie zählt – ausser du nimmst Züge zurück oder holst dir einen 💡 Tipp. Der 🎓 Coach ist erlaubt.</div>` +
    `<div class="ch-bots">${cards}</div>`;
  chUI.statsView.scrollTop = 0;
}

// --- Figuren mit Elo kaufen: kostet Elo-Punkte und den eigenen Zug ---
const CH_SPAWN = [['p', 10, 'Bauer'], ['n', 30, 'Springer'], ['b', 30, 'Läufer'], ['r', 50, 'Turm'], ['q', 70, 'Dame']];
const CH_ELO_MIN = 100;                                  // tiefer kann man sich nicht kaufen
const chSpawnCost = t => CH_SPAWN.find(x => x[0] === t)?.[1] || 0;
// Leeres Feld; Bauern nicht auf die erste/letzte Reihe
const chSpawnOk = (sq, t) => !ch.b[sq] && !(t === 'p' && (sq < 8 || sq >= 56));

function chSpawn(sq) {
  const t = ch.spawnPick, cost = chSpawnCost(t), E = chEloLoad();
  if (!t || ch.mode !== 'ai' || !chMyTurn() || !chSpawnOk(sq, t) || E.r - cost < CH_ELO_MIN) return;
  E.r -= cost;
  E.spent = (E.spent || 0) + cost;
  chEloSave(E);
  chRelease();
  ch.hist.push({ b: ch.b, ids: ch.ids, turn: ch.turn, castle: ch.castle, ep: ch.ep, half: ch.half, last: ch.last, over: ch.over, spawn: cost });
  const b = ch.b.slice(), ids = ch.ids.slice();
  b[sq] = ch.color === 'w' ? t.toUpperCase() : t;
  ids[sq] = ch.nextId++;
  Object.assign(ch, { b, ids, turn: chOpp(ch.turn), ep: -1, half: ch.half + 1, last: { from: sq, to: sq },
                      sel: -1, hint: null, promoPick: null, spawnPick: null, resultHidden: false, spent: (ch.spent || 0) + cost });
  ch.legal = chLegal(ch);
  ch.keys.push(chPosKey(ch));
  chCheckOver();
  ch.sans.push(CH_GLYPH[t] + CH_TEXT + '@' + chSqName(sq) + (ch.over?.type === 'mate' ? '#' : chInCheck(ch, ch.turn) ? '+' : ''));
  ch.cls[ch.sans.length - 1] = 'spawn';
  ch.acc[ch.sans.length - 1] = null;
  chSync();
  chMoveFx('spawn', sq);
  chSave();
  chUpdateEval();
  chRecordGame();
  chMaybeAI();
}

function chSpawnRefund(cost) {
  const E = chEloLoad();
  E.r += cost;
  E.spent = Math.max(0, (E.spent || 0) - cost);
  chEloSave(E);
  ch.spent = Math.max(0, (ch.spent || 0) - cost);
}

function chRenderShop() {
  const ai = ch.mode === 'ai';
  chUI.shopBtn.hidden = !ai;
  chUI.shopBtn.classList.toggle('active', !!ch.shopOpen && ai);
  const show = ai && ch.shopOpen && !ch.over;
  chUI.shop.hidden = !show;
  if (!show) { if (ch.spawnPick) ch.spawnPick = null; if (chUI.shopHTML) { chUI.shop.innerHTML = ''; chUI.shopHTML = ''; } return; }
  const E = chEloLoad(), my = chMyTurn();
  const html = `<span class="ch-shop-lbl">🛒 <b>${E.r}</b> Elo</span>` +
    CH_SPAWN.map(([t, cost, name]) => {
      const off = !my || E.r - cost < CH_ELO_MIN;
      return `<button class="ch-shop-btn${ch.spawnPick === t ? ' active' : ''}" data-act="spawn" data-val="${t}"${off ? ' disabled' : ''} ` +
             `title="${name} für ${cost} Elo – kostet deinen Zug"><span class="ch-shop-pc ch-shop-${ch.color}">${CH_GLYPH[t]}${CH_TEXT}</span>−${cost}</button>`;
    }).join('') +
    `<span class="ch-shop-hint">${ch.spawnPick ? 'Leeres Feld anklicken · Esc = abbrechen' : ch.spent ? `Diese Partie: −${ch.spent} Elo ausgegeben` : 'Kaufen kostet Elo und deinen Zug · ↶ gibt die Elo zurück'}</span>`;
  if (html !== chUI.shopHTML) { chUI.shop.innerHTML = html; chUI.shopHTML = html; }
}

function chPickBot(id) {
  const inGame = ch.mode === 'ai' && !ch.over && chMyIdx().length;
  if (inGame && chBot(ch.level).id !== id && !confirm('Laufende Partie abbrechen und gegen den neuen Gegner beginnen? Die Partie wird nicht gewertet.')) return;
  if (inGame && chBot(ch.level).id === id) { chShowBots(false); return; }
  newChess({ level: id });
}

function chResign() {
  if (ch?.mode === 'online') {
    if (!ch.over && ch.net.joined?.w && ch.net.joined?.b && ch.net.you !== 's' && confirm('Partie aufgeben?')) chNetSend({ t: 'resign' });
    return;
  }
  if (!ch || ch.mode !== 'ai' || ch.over || !chMyIdx().length) return;
  if (!confirm('Partie aufgeben? Sie zählt dann als Niederlage.')) return;
  chRelease();
  Object.assign(ch, { thinking: false, over: { type: 'resign', winner: chOpp(ch.color) }, sel: -1, promoPick: null, resultHidden: false, hint: null });
  chSync();
  chSave();
  chUpdateEval();
  chRecordGame();
}

function chToggleStats(show = !(chUI.el.classList.contains('ch-view-stats') && chUI.view === 'stats')) {
  chRelease();
  chUI.view = 'stats';
  chUI.el.classList.toggle('ch-view-stats', show);
  if (show) { chRenderStats(); chUI.statsView.scrollTop = 0; }
  else chFit();
}

function chStatsTips(st, pool) {
  const g = st.games, N = g.length, tips = [];
  if (N < 3) tips.push('Spiel ein paar Partien gegen den Computer – je mehr Partien, desto genauer werden diese Tipps.');
  if (N) {
    const per = k => g.reduce((s, x) => s + (x.c[k] || 0), 0) / N;
    const ph = { o: 0, m: 0, e: 0 };
    g.forEach(x => { for (const k in x.ph || {}) ph[k] += x.ph[k]; });
    if (per('blunder') >= 1) tips.push(`Im Schnitt ${per('blunder').toFixed(1)} Patzer pro Partie. Schalte den 🎓 Coach ein: Er markiert Figuren, die angegriffen und nicht genug gedeckt sind.`);
    else if (per('blunder') > 0.3) tips.push('Ab und zu ein Patzer: Prüfe vor dem Loslassen, ob die gezogene Figur auf dem Zielfeld sicher steht.');
    const worst = ['o', 'm', 'e'].reduce((a, b) => (ph[b] > ph[a] ? b : a));
    if (ph[worst] > 0) tips.push({
      o: 'Die meisten Fehler passieren dir in der <b>Eröffnung</b>: Springer und Läufer raus, früh rochieren, die Dame nicht zu früh herausholen.',
      m: 'Die meisten Fehler passieren im <b>Mittelspiel</b>: Frag dich nach jedem gegnerischen Zug „Was droht er?“. Die Taktik-Rätsel (🧩) trainieren genau das.',
      e: 'Die meisten Fehler passieren im <b>Endspiel</b>: König aktivieren, Freibauern vorschieben, tauschen, wenn du vorne bist.',
    }[worst]);
    CH_BOTS.slice(0, -1).forEach((b, i) => {
      const a = g.filter(x => chBot(x.lvl).id === b.id).slice(-8), w = a.filter(x => x.r === 'w').length;
      if (a.length >= 4 && w / a.length >= 0.6 && !g.some(x => chBot(x.lvl).elo > b.elo && x.t > a[a.length - 1].t)) {
        const nb = CH_BOTS[i + 1];
        tips.push(`Gegen ${b.emoji} ${b.name} gewinnst du ${Math.round(w / a.length * 100)} % – Zeit für ${nb.emoji} ${nb.name} (${nb.elo})!`);
      }
    });
    const last5 = g.slice(-5);
    if (last5.length === 5 && last5.filter(x => x.r === 'l').length >= 4)
      tips.push('4 von 5 Partien zuletzt verloren: Nimm dir pro Zug mehr Zeit oder spiel eine Stufe tiefer, bis du sicherer bist.');
    if (N >= 6) {
      const avg = a => a.reduce((s, x) => s + x.acc, 0) / a.length;
      const now = avg(g.slice(-3)), before = avg(g.slice(-6, -3));
      if (now - before >= 3) tips.push(`📈 Deine Genauigkeit steigt (${before.toFixed(0)} → ${now.toFixed(0)} %). Weiter so!`);
      else if (before - now >= 3) tips.push(`📉 Deine Genauigkeit ist zuletzt gesunken (${before.toFixed(0)} → ${now.toFixed(0)} %). Langsamer spielen hilft.`);
    }
    if (per('brilliant') + per('great') > 0) tips.push('Du findest auch starke Züge (!! und !) – Taktik liegt dir. Übe sie weiter mit den Rätseln.');
  }
  if (pool.length) tips.push(`${pool.length} Stellung${pool.length === 1 ? '' : 'en'} aus deinen Partien ${pool.length === 1 ? 'wartet' : 'warten'} unter 🧩 Training → „Meine Fehler“. Wer seine eigenen Fehler übt, macht sie seltener.`);
  if (st.puzzles.tried < 5) tips.push('Löse regelmässig ein paar Taktik-Rätsel – Gabel, Spiess und Grundreihenmatt erkennt man dann in der Partie sofort.');
  return tips;
}

function chRenderStats() {
  const st = chStatsLoad(), g = st.games, P = st.puzzles, pool = chPoolLoad();
  const N = g.length, W = g.filter(x => x.r === 'w').length, D = g.filter(x => x.r === 'd').length, L = N - W - D;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const avg = a => (a.length ? a.reduce((s, x) => s + x.acc, 0) / a.length : 0);
  const cls = {}, ph = { o: 0, m: 0, e: 0 };
  let moves = 0;
  g.forEach(x => {
    moves += x.n;
    for (const k in x.c) cls[k] = (cls[k] || 0) + x.c[k];
    for (const k in x.ph || {}) ph[k] += x.ph[k];
  });
  const card = (label, val, color) =>
    `<div class="chs-card"><div class="chs-val"${color ? ` style="color:${color}"` : ''}>${val}</div><div class="chs-lbl">${label}</div></div>`;
  const section = (title, body) => `<section class="chs-sec"><h4>${title}</h4>${body}</section>`;
  const resName = r => (r === 'w' ? 'Sieg' : r === 'l' ? 'Niederlage' : 'Remis');

  let h = `<div class="chs-head"><b>📊 Schach-Statistik</b><button class="g-btn g-btn-dim" data-act="stats">✕ Zum Brett</button></div>`;
  const E = chEloLoad();
  {
    const hs = [CH_ELO_START, ...E.hist], lo = Math.min(...hs) - 20, hi = Math.max(...hs) + 20, W2 = 100, H2 = 30;
    const pts = hs.map((v, i) => `${(hs.length > 1 ? i / (hs.length - 1) : 0.5) * W2},${H2 - ((v - lo) / (hi - lo)) * H2}`).join(' ');
    const last5 = g.filter(x => x.d !== undefined).slice(-5).reduce((s, x) => s + x.d, 0);
    h += `<div class="chs-cards">${card('Deine Elo', E.r, '#81b64c')}${card('Bestwert', E.best)}${card('Gewertete Partien', E.n + (E.n < 20 ? ' <small>vorläufig</small>' : ''))}` +
         `${card('Letzte 5', (last5 > 0 ? '+' : '') + last5, last5 > 0 ? '#81b64c' : last5 < 0 ? '#ca3431' : '')}` +
         `${E.spent ? card('🛒 Für Figuren ausgegeben', E.spent, '#c9a227') : ''}</div>`;
    if (E.hist.length) h += section('Elo-Verlauf', `<svg class="chs-elo" viewBox="0 0 ${W2} ${H2}" preserveAspectRatio="none"><polyline points="${pts}"/></svg>` +
      `<div class="chs-legend"><span>Start ${CH_ELO_START}</span><span>min ${Math.min(...hs)}</span><span>max ${Math.max(...hs)}</span><span>jetzt ${E.r}</span></div>`);
  }
  if (!N) {
    h += `<div class="chs-empty">Noch keine fertige Partie gegen den Computer. Spiel eine Partie zu Ende (oder gib mit 🏳 auf) – dann siehst du hier Siege, Niederlagen und die Qualität deiner Züge.</div>`;
  } else {
    h += `<div class="chs-cards">${card('Partien', N)}${card('Siege', W, '#81b64c')}${card('Remis', D, '#97a1ab')}${card('Niederlagen', L, '#ca3431')}` +
         `${card('Siegquote', pct(W, N) + ' %')}${card('Ø Genauigkeit', avg(g).toFixed(1) + ' %', chAccColor(avg(g)))}</div>`;
    h += `<div class="chs-wdl">${[['w', W], ['d', D], ['l', L]].filter(([, n]) => n)
          .map(([r, n]) => `<span class="chs-${r}" style="flex:${n}" title="${resName(r)}: ${n}">${pct(n, N)} %</span>`).join('')}</div>`;

    const rows = CH_BOTS.map(b => {
      const a = g.filter(x => chBot(x.lvl).id === b.id);
      if (!a.length) return '';
      const w = a.filter(x => x.r === 'w').length, d = a.filter(x => x.r === 'd').length;
      return `<tr><td>${b.emoji} ${b.name} <span class="chs-dim">${b.elo}</span></td><td>${a.length}</td><td class="chs-tw">${w}</td><td>${d}</td><td class="chs-tl">${a.length - w - d}</td>` +
             `<td>${pct(w, a.length)} %</td><td style="color:${chAccColor(avg(a))}">${avg(a).toFixed(1)} %</td></tr>`;
    }).join('');
    h += section('Nach Gegner', `<table class="chs-table"><thead><tr><th>Gegner</th><th>Partien</th><th>S</th><th>R</th><th>N</th><th>Siegquote</th><th>Ø Genauigkeit</th></tr></thead><tbody>${rows}</tbody></table>`);

    const last = g.slice(-20);
    h += section(`Genauigkeit – letzte ${last.length} Partie${last.length === 1 ? '' : 'n'}`,
      `<div class="chs-bars">${last.map(x => `<span class="chs-bar chs-${x.r}" style="height:${Math.max(4, x.acc)}%" ` +
        `title="${new Date(x.t).toLocaleDateString('de-CH')} · ${resName(x.r)} · ${x.acc.toFixed(1)} %"></span>`).join('')}</div>` +
      `<div class="chs-legend"><span><i class="chs-w"></i>Sieg</span><span><i class="chs-d"></i>Remis</span><span><i class="chs-l"></i>Niederlage</span></div>`);

    const order = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'forced', 'inaccuracy', 'mistake', 'blunder'];
    const max = Math.max(1, ...order.map(k => cls[k] || 0));
    h += section(`Deine Züge (${moves})`, `<div class="chs-cls">${order.map(k => {
      const n = cls[k] || 0, K = CH_CLS[k];
      return `<div class="chs-cls-row"><span class="chs-sym" style="background:${K.color}">${K.sym}</span><span class="chs-cls-lbl">${K.label}</span>` +
             `<span class="chs-track"><span style="width:${(n / max) * 100}%;background:${K.color}"></span></span>` +
             `<span class="chs-n">${n}</span><span class="chs-pg">${pct(n, moves)} %</span></div>`;
    }).join('')}</div>`);

    const phMax = Math.max(ph.o, ph.m, ph.e);
    h += section('Fehler und Patzer nach Spielphase', `<div class="chs-phases">${[['o', 'Eröffnung'], ['m', 'Mittelspiel'], ['e', 'Endspiel']]
      .map(([k, l]) => `<div class="chs-phase${phMax && ph[k] === phMax ? ' chs-phase-max' : ''}"><b>${ph[k]}</b><span>${l}</span></div>`).join('')}</div>`);
  }

  h += section('🧩 Training', `<div class="chs-cards">${card('Rätsel gelöst', `${P.solved}/${P.tried}`)}${card('Serie', P.streak)}` +
       `${card('Beste Serie', P.best)}${card('Eigene Fehler offen', pool.length)}${(() => {
         const o = chOpLoad(), all = CH_OPENINGS.flatMap(O => O.lines.map((_, i) => chOpProg(o, O.id, i)));
         return card('Eröffnungslinien gemeistert', `${all.filter(p => p.ok >= CH_OP_MASTER).length}/${all.length}`);
       })()}</div>`);
  h += section('🎓 Tipps für dich', `<ul class="chs-tips">${chStatsTips(st, pool).map(t => `<li>${t}</li>`).join('')}</ul>`);

  if (N) {
    const endName = { mate: 'Matt', resign: 'Aufgabe', stalemate: 'Patt', material: 'Material', repetition: 'Wiederholung', fifty: '50 Züge' };
    h += section('Letzte Partien', `<div class="chs-games">${g.slice(-10).reverse().map(x => {
      const marks = ['brilliant', 'great', 'blunder'].filter(k => x.c[k])
        .map(k => `<span style="color:${CH_CLS[k].color}">${CH_CLS[k].sym}${x.c[k] > 1 ? '×' + x.c[k] : ''}</span>`).join(' ');
      return `<div class="chs-game"><span class="chs-res chs-${x.r}">${resName(x.r)}</span>` +
             `<span>${new Date(x.t).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit' })}</span>` +
             `<span>${chBot(x.lvl).emoji} ${chBot(x.lvl).name} · ${x.col === 'w' ? '♔' : '♚'}${CH_TEXT}</span>` +
             `<span class="chs-dim">${endName[x.end] || ''} · ${x.n} Züge</span>` +
             `<span style="color:${chAccColor(x.acc)}">${x.acc.toFixed(1)} %</span>` +
             `<span class="${x.d > 0 ? 'chs-tw' : x.d < 0 ? 'chs-tl' : 'chs-dim'}" title="${x.er ? 'Elo danach: ' + x.er : 'ungewertet'}">${x.d !== undefined ? (x.d > 0 ? '+' : '') + x.d : '–'}</span><span>${marks}</span></div>`;
    }).join('')}</div>`);
  }
  h += `<div class="chs-foot"><button class="btn-defaults btn-defaults-reset" data-act="stats-reset">Statistik zurücksetzen</button></div>`;
  chUI.statsView.innerHTML = h;
}

// ============================================================
//  TRAINING: Taktik-Rätsel + Stellungen aus eigenen Fehlern
// ============================================================
const CH_PUZZLES = [
  { title: 'Grundreihe',           fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - -',                               goal: 'mate', n: 1, sol: 'd1d8' },
  { title: 'Schäfermatt',          fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq -', goal: 'mate', n: 1, sol: 'h5f7' },
  { title: 'Narrenmatt',           fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq -',       goal: 'mate', n: 1, sol: 'd8h4' },
  { title: 'Springergabel',        fen: 'r3k3/8/8/3N4/8/8/7P/4K3 w - -',                                   goal: 'win',  n: 2, sol: 'd5c7' },
  { title: 'Ersticktes Matt',      fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - -',                                   goal: 'mate', n: 1, sol: 'g5f7' },
  { title: 'Spiess',               fen: '7K/8/8/8/q2k4/8/8/7R w - -',                                      goal: 'win',  n: 2, sol: 'h1h4' },
  { title: 'Dame und König',       fen: '7k/Q7/6K1/8/8/8/8/8 w - -',                                       goal: 'mate', n: 1, sol: 'a7g7' },
  { title: 'Bauerngabel',          fen: '4k3/8/3n1n2/8/4P3/8/8/4K3 w - -',                                 goal: 'win',  n: 2, sol: 'e4e5' },
  { title: 'Turmwalze',            fen: '7k/8/8/8/8/8/R7/1R4K1 w - -',                                     goal: 'mate', n: 2, sol: 'a2a7' },
  { title: 'Abzugsangriff',        fen: '7k/3q4/8/8/3B4/8/8/K2R4 w - -',                                   goal: 'win',  n: 2, sol: 'd4e5' },
  { title: 'Philidors Matt',       fen: '3r3k/6pp/7N/8/2Q5/8/6PP/6K1 w - -',                               goal: 'mate', n: 2, sol: 'c4g8' },
];
const CH_GOAL = { mate: n => `Matt in ${n}`, win: () => 'Gewinne Material', best: () => 'Finde den besseren Zug' };

function chFromFEN(fen) {
  const [pos, turn = 'w', cas = '-', ep = '-'] = fen.trim().split(/\s+/);
  const b = [];
  for (const c of pos.replace(/\//g, '')) {
    if (c >= '1' && c <= '8') for (let i = 0; i < +c; i++) b.push('');
    else b.push(c);
  }
  return { b, turn, castle: { K: +cas.includes('K'), Q: +cas.includes('Q'), k: +cas.includes('k'), q: +cas.includes('q') },
           ep: ep === '-' ? -1 : (8 - +ep[1]) * 8 + 'abcdefgh'.indexOf(ep[0]) };
}

function chPoolLoad() { try { const a = JSON.parse(localStorage.getItem(CH_POOL_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } }
function chPoolSave(a) { try { localStorage.setItem(CH_POOL_KEY, JSON.stringify(a.slice(-60))); } catch {} }
// Eigene Fehler/Patzer als Übungsstellung merken
function chPoolAdd(s0, bm, score, c, san) {
  if (c !== 'mistake' && c !== 'blunder') return;
  const key = chPosKey(s0);
  const pool = chPoolLoad().filter(e => e.key !== key);
  pool.push({ key, b: s0.b.slice(), turn: s0.turn, castle: { ...s0.castle }, ep: s0.ep, san, cls: c,
              best: { from: bm.from, to: bm.to, promo: bm.promo, pp: bm.pp, ep: bm.ep, castle: bm.castle, dbl: bm.dbl }, score, t: Date.now() });
  chPoolSave(pool);
}

function chStartPuzzle(src, pick) {
  src = src || ch?.puzzle?.src || 'tactic';
  let pos, meta, note = '';
  if (src === 'mine') {
    const pool = chPoolLoad();
    if (!pool.length) { src = 'tactic'; note = 'nomine'; }
    else {
      let i = pick ?? Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && ch?.puzzle?.key === pool[i].key) i = (i + 1) % pool.length;
      const e = pool[i];
      pos = { b: e.b, turn: e.turn, castle: e.castle, ep: e.ep };
      meta = { src, key: e.key, n: 1, goal: 'best', score: e.score, best: e.best, title: `Du spieltest ${e.san}${CH_CLS[e.cls]?.sym || ''}` };
    }
  }
  if (src === 'tactic') {
    const i = (pick ?? chStatsLoad().puzzles.next) % CH_PUZZLES.length, p = CH_PUZZLES[i];
    pos = chFromFEN(p.fen);
    meta = { src, idx: i, n: p.n, goal: p.goal, title: p.title };
  }
  const prev = ch;
  let n = 0;
  chRelease();
  ch = {
    id: (prev?.id || 0) + 1, b: pos.b.slice(), ids: pos.b.map(p => (p ? ++n : 0)), nextId: n + 1,
    turn: pos.turn, castle: { ...pos.castle }, ep: pos.ep, half: 0,
    hist: [], sans: [], keys: [], cls: [], acc: [], sel: -1, last: null, over: null, thinking: false,
    hint: null, promoPick: null, resultHidden: false, evalPct: 50, gid: Date.now(), recorded: false, coachMsg: null,
    mode: 'puzzle', level: prev?.level || 'mittel', color: pos.turn, flip: pos.turn === 'b',
    puzzle: { ...meta, done: false, failed: false, hinted: false, counted: false, msg: note },
  };
  ch.keys.push(chPosKey(ch));
  ch.legal = chLegal(ch);
  chBuild(true);
  chSave();
  chUpdateEval();
}

function chPzNext() {
  const pz = ch.puzzle;
  if (pz.src === 'tactic') {
    const st = chStatsLoad();
    st.puzzles.next = (pz.idx + 1) % CH_PUZZLES.length;
    chStatsSave(st);
  }
  chStartPuzzle(pz.src);
}

const chPzStep = () => Math.ceil(ch.hist.length / 2);          // Anzahl eigener Züge (Rätsel beginnt immer mit dem eigenen Zug)
// Suchtiefe nach einem eigenen Zug, wenn noch "left" eigene Züge (inkl. diesem) fehlen
function chPzDepth(left) {
  const pz = ch.puzzle;
  if (pz.src === 'mine') return CH_CLS_DEPTH;
  return pz.goal === 'mate' ? Math.max(0, 2 * left - 2) : Math.max(1, 2 * left - 1);
}
const chPzScore = (s, m, depth) => -chSearch(chMake(s, m), depth, -Infinity, Infinity, 1, 5);
function chPzBest(s, depth) {
  let best = null, bv = -Infinity;
  for (const m of chLegal(s).sort((a, b) => chOrder(s, b) - chOrder(s, a))) {
    const v = chPzScore(s, m, depth);
    if (v > bv) { bv = v; best = m; }
  }
  return { m: best, v: bv };
}

// Ist der eigene Zug m (aus Stellung "before") eine Lösung? step = eigene Züge inkl. diesem
function chPzIsGood(before, m, step, mated) {
  if (mated) return true;
  const pz = ch.puzzle, left = pz.n - step + 1;
  if (pz.goal === 'mate' && left <= 1) return false;            // letzter Zug muss Matt sein
  const depth = chPzDepth(left);
  const v = chPzScore(before, m, depth);
  if (pz.goal === 'mate') return v > 50000;
  const ref = pz.src === 'mine' && step === 1 ? pz.score : chPzBest(before, depth).v;
  return v >= ref - 30;
}

function chPzCount(clean) {
  const pz = ch.puzzle;
  if (pz.counted) return;
  pz.counted = true;
  const st = chStatsLoad(), P = st.puzzles;
  P.tried++;
  if (clean) { P.solved++; P.streak++; P.best = Math.max(P.best, P.streak); }
  else P.streak = 0;
  chStatsSave(st);
}

function chPzFlash(sq, color) {
  if (!chUI) return;
  const [x, y] = chXY(sq), f = document.createElement('div');
  f.className = 'ch-flash';
  f.style.cssText = `--x:${x};--y:${y};background:${color}`;
  chUI.fx.appendChild(f);
  f.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => f.remove();
}

// Nach dem eigenen Zug im Rätsel: prüfen → richtig (Gegner antwortet / gelöst) oder falsch (Zug zurück)
function chPuzzleCheck(before, m) {
  const pz = ch.puzzle;
  if (pz.done) return;
  ch.thinking = true;
  pz.msg = '';
  chSync();
  const id = ch.id;
  setTimeout(() => {
    if (!ch || ch.id !== id) return;
    const step = chPzStep();
    const mated = ch.over?.type === 'mate' && ch.over.winner === ch.color;
    const ok = chPzIsGood(before, m, step, mated);
    ch.thinking = false;
    if (!ok) {
      pz.failed = true;
      pz.msg = 'wrong';
      chPzCount(false);
      chPzFlash(m.to, '#ca3431');
      chSync();
      chSave();
      setTimeout(() => {
        if (!ch || ch.id !== id) return;
        chUndo();
        if (ch.puzzle) ch.puzzle.msg = 'retry';
        chSync();
        chSave();
      }, 800);
      return;
    }
    chPzFlash(m.to, '#81b64c');
    if (mated || step >= pz.n) { chPuzzleSolved(); return; }
    pz.msg = 'good';
    chPzReply();
  }, 30);
}

function chPzReply() {
  const id = ch.id;
  ch.thinking = true;
  chSync();
  setTimeout(() => {
    if (!ch || ch.id !== id) return;
    const left = ch.puzzle.n - chPzStep();                       // eigene Züge, die danach noch kommen
    const reply = chPzBest(ch, Math.max(1, 2 * left - 1)).m;
    ch.thinking = false;
    if (reply) chPlay(reply); else chSync();
  }, 450);
}

function chPuzzleSolved() {
  const pz = ch.puzzle;
  pz.done = true;
  pz.msg = 'solved';
  const clean = !pz.failed && !pz.hinted;
  chPzCount(clean);
  if (pz.src === 'tactic') {
    const st = chStatsLoad();
    st.puzzles.next = (pz.idx + 1) % CH_PUZZLES.length;
    chStatsSave(st);
  } else if (clean) {
    chPoolSave(chPoolLoad().filter(e => e.key !== pz.key));     // sauber gelöst → aus "Meine Fehler" entfernen
  }
  chSave();
  chSync();
}

// Nach dem Neuladen: angefangene Antwort / Rücknahme fortsetzen
function chPzResume() {
  const pz = ch.puzzle;
  if (!pz || pz.done || ch.over || ch.turn === ch.color) return;
  if (pz.msg === 'wrong') { chUndo(); pz.msg = 'retry'; chSync(); chSave(); }
  else chPzReply();
}

function chPzHint() {
  const pz = ch.puzzle;
  if (!pz.hinted) { pz.hinted = true; chPzCount(false); }
  const step = chPzStep() + 1;
  return pz.src === 'mine' && step === 1 ? pz.best : chPzBest(ch, chPzDepth(pz.n - step + 1)).m;
}

function chPzStatus() {
  const pz = ch.puzzle;
  if (pz.msg === 'wrong') return '<span class="ch-pz-bad">✗ Nicht der beste Zug – versuch es nochmal</span>';
  if (pz.done) return `<span class="ch-pz-good">✓ Gelöst!</span>${pz.failed || pz.hinted ? ' (mit Hilfe)' : ''}`;
  if (ch.thinking) return pz.msg === 'good' ? '<span class="ch-pz-good">✓ Richtig!</span> <span class="ch-dots">Gegner antwortet</span>' : '<span class="ch-dots">Prüfe</span>';
  if (pz.msg === 'nomine') return 'Noch keine eigenen Fehler gespeichert – hier ein Taktik-Rätsel';
  const side = ch.color === 'w' ? 'Weiss' : 'Schwarz';
  return `🧩 <b>${pz.title}</b> – ${CH_GOAL[pz.goal](pz.n - chPzStep())} (${side} am Zug)`;
}

function chPzResult() {
  const pz = ch.puzzle, P = chStatsLoad().puzzles;
  return pz.failed || pz.hinted
    ? { icon: '✓', text: 'Gelöst – mit Hilfe', sub: 'Zählt nicht für die Serie. Das nächste schaffst du ohne Tipp!' }
    : { icon: '🎉', text: 'Rätsel gelöst!', sub: `Serie: ${P.streak} · gelöst ${P.solved} von ${P.tried}` };
}

// Zwischen Partie und Training wechseln, ohne die laufende Partie zu verlieren
function chSwitchMode(val) {
  if (ch.mode === 'online' && val !== 'online') chNetClose();
  if (val === 'online') { chOnlineStart(null); return; }
  if (CH_TRAIN.includes(val)) {
    if (!CH_TRAIN.includes(ch.mode)) { try { localStorage.setItem('chessGameMain', localStorage.getItem('chessGame') || ''); } catch {} }
    if (val === 'puzzle') chStartPuzzle();
    else { chStartOpening(); chShowOpenings(true); }
    return;
  }
  if (CH_TRAIN.includes(ch.mode)) {
    let saved = null;
    try { saved = localStorage.getItem('chessGameMain'); } catch {}
    if (saved) {
      try { localStorage.setItem('chessGame', saved); } catch {}
      if (chLoad() && ch.mode === val) { chBuild(false); chUpdateEval(); chMaybeAI(); return; }
    }
  }
  newChess({ mode: val });
}

// ============================================================
//  ERÖFFNUNGEN: Linien lernen (Pfeil + Erklärung) und aus dem Gedächtnis üben
// ============================================================
const CH_TRAIN = ['puzzle', 'opening', 'online'];
const CH_OP_KEY = 'chessOpenings';
// Züge in normaler Notation (K D T L S auf Englisch: K Q R B N), {…} = Erklärung zum vorherigen Zug
const CH_OPENINGS = [
  { id: 'ital', name: 'Italienisch', side: 'w', desc: 'Schnelle Entwicklung, der Läufer zielt auf f7 – die schwächste Stelle von Schwarz.', lines: [
    { name: 'Giuoco Piano', moves: 'e4 {Besetzt das Zentrum und öffnet Dame und Läufer.} e5 Nf3 {Entwickelt und greift e5 an.} Nc6 {Deckt e5.} Bc4 {Zielt auf f7, das nur der König deckt.} Bc5 c3 {Bereitet d4 vor.} Nf6 d4 {Jetzt der Zentrumsvorstoss.} exd4 cxd4 {Zwei Bauern im Zentrum!} Bb4+ Bd2 {Blockt das Schach und bietet Tausch an.} Bxd2+ Nbxd2 d5 {Schwarz befreit sich im Zentrum.} exd5 Nxd5 Qb3 {Druck auf d5 und b7.} Nce7 O-O {König in Sicherheit – Weiss hat das freiere Spiel.}' },
    { name: 'Zweispringerspiel', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Schwarz greift e4 an statt Bc5.} Ng5 {Greift f7 doppelt an!} d5 {Der beste Konter.} exd5 Na5 {Nicht Nxd5? – dann droht Sxf7.} Bb5+ c6 dxc6 bxc6 Be2 {Der Läufer zieht sich zurück, Weiss hat einen Bauern mehr.} h6 Nf3 e4 {Schwarz bekommt Tempo und Raum für den Bauern.} Ne5 {Der Springer steht im Zentrum stark.}' },
  ] },
  { id: 'span', name: 'Spanisch', side: 'w', desc: 'Die klassische Eröffnung: Der Läufer übt langfristig Druck auf den Springer c6 und damit auf e5 aus.', lines: [
    { name: 'Geschlossene Variante', moves: 'e4 e5 Nf3 Nc6 Bb5 {Greift den Verteidiger von e5 an.} a6 {Fragt den Läufer.} Ba4 {Bleibt auf der Diagonale.} Nf6 O-O {e4 hängt scheinbar – aber Weiss holt ihn zurück.} Be7 Re1 {Deckt e4.} b5 Bb3 {Der Läufer zielt weiter auf f7.} d6 c3 {Platz für den Läufer und Vorbereitung von d4.} O-O h3 {Verhindert Lg4 – dann folgt d4.}' },
    { name: 'Abtauschvariante', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {Weiss gibt den Läufer für den Springer.} dxc6 {Schwarz bekommt das Läuferpaar, aber Doppelbauern.} O-O f6 {Deckt e5.} d4 exd4 Nxd4 c5 Nb3 Qxd1 {Damentausch – Weiss spielt aufs Endspiel mit der besseren Bauernstruktur.} Rxd1' },
    { name: 'Berliner Verteidigung', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 {Die solide „Berliner Mauer“.} O-O Nxe4 {Schwarz nimmt den Bauern …} Re1 {… aber der Springer muss weg.} Nd6 Nxe5 {Weiss holt den Bauern zurück.} Be7 Bf1 {Rückzug – der Springer e5 steht stark.} Nxe5 Rxe5 O-O d4 {Weiss hat mehr Raum im Zentrum.}' },
  ] },
  { id: 'qg', name: 'Damengambit', side: 'w', desc: 'Weiss bietet den c-Bauern an, um Schwarz aus dem Zentrum zu locken.', lines: [
    { name: 'Abgelehnt', moves: 'd4 d5 c4 {Das Gambit: greift d5 an.} e6 {Schwarz hält d5 – solide.} Nc3 Nf6 Bg5 {Fesselt den Springer.} Be7 {Hebt die Fesselung auf.} e3 O-O Nf3 Nbd7 Rc1 {Der Turm auf die halboffene c-Linie.} c6 Bd3 dxc4 {Schwarz schlägt erst, wenn der Läufer schon gezogen hat.} Bxc4 {Weiss holt den Bauern zurück.} Nd5 {Schwarz tauscht Figuren, um sich zu befreien.} Bxe7 {Weiss tauscht – die Stellung bleibt etwas angenehmer für Weiss.}' },
    { name: 'Angenommen', moves: 'd4 d5 c4 dxc4 {Schwarz nimmt – kann den Bauern aber nicht halten.} Nf3 {Verhindert e5.} Nf6 e3 {Öffnet den Läufer, der c4 zurückholt.} e6 Bxc4 {Bauer zurück, Weiss hat das Zentrum.} c5 {Schwarz greift d4 an.} O-O a6 {Plant b5 mit Tempo gegen den Läufer.} Bb3 {Weicht vorsorglich aus.}' },
    { name: 'Slawisch', moves: 'd4 d5 c4 c6 {Deckt d5 mit einem Bauern, der Läufer c8 bleibt frei.} Nf3 Nf6 Nc3 dxc4 a4 {Verhindert b5, mit dem Schwarz den Bauern halten würde.} Bf5 {Der Läufer kommt vor e6 heraus.} e3 e6 Bxc4 {Bauer zurück.} Bb4 O-O {Beide Seiten sind entwickelt – Weiss plant De2 und e4.}' },
  ] },
  { id: 'london', name: 'Londoner System', side: 'w', desc: 'Ein einfaches System: Immer d4, Lf4, e3, c3 – fast unabhängig davon, was Schwarz spielt.', lines: [
    { name: 'Gegen d5', moves: 'd4 d5 Bf4 {Der Läufer kommt vor e3 heraus.} Nf6 e3 c5 c3 {Die typische Pyramide c3–d4–e3.} Nc6 Nd2 e6 Ngf3 Bd6 Bg3 {Kein Tausch auf f4 – sonst Doppelbauern.} O-O Bd3 {Alle Figuren zielen auf den Königsflügel.}' },
    { name: 'Gegen Königsindisch', moves: 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 {Bescheiden, aber solide.} d6 h3 {Ein Loch für den Läufer auf h2.} c5 c3 {Die Pyramide steht – sicher und schwer anzugreifen.}' },
  ] },
  { id: 'schott', name: 'Schottisch', side: 'w', desc: 'Weiss öffnet sofort das Zentrum mit d4 – offenes, aktives Spiel.', lines: [
    { name: 'Klassisch', moves: 'e4 e5 Nf3 Nc6 d4 {Sofort ins Zentrum.} exd4 Nxd4 {Weiss hat freies Spiel.} Bc5 {Greift den Springer an.} Be3 {Deckt ihn.} Qf6 {Doppelangriff auf d4.} c3 {Deckt d4 nochmals.} Nge7 Bc4 {Aktive Entwicklung.}' },
    { name: 'Mieses-Variante', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 {Greift e4 an.} Nxc6 bxc6 e5 {Vertreibt den Springer.} Qe7 {Fesselt den Bauern e5.} Qe2 {Hebt die Fesselung auf.} Nd5 c4 {Mit Tempo gegen den Springer.}' },
  ] },
  { id: 'sizil', name: 'Sizilianisch', side: 'b', desc: 'Die beliebteste Antwort auf 1.e4: Schwarz kämpft asymmetrisch um d4 und spielt auf Sieg.', lines: [
    { name: 'Najdorf', moves: 'e4 c5 {Kontrolliert d4 von der Seite.} Nf3 d6 d4 cxd4 {Tauscht einen Flügelbauern gegen einen Zentrumsbauern.} Nxd4 Nf6 {Greift e4 an.} Nc3 a6 {Der Najdorf-Zug: kontrolliert b5, bereitet e5 vor.} Be3 e5 {Vertreibt den Springer aus dem Zentrum.} Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 {Die Könige stehen auf verschiedenen Seiten – jetzt zählt das Tempo des Angriffs.}' },
    { name: 'Drachenvariante', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 {Der Drache: Der Läufer kommt nach g7.} Be3 Bg7 {Zielt über die lange Diagonale auf b2.} f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 {Der Turm kommt auf die offene c-Linie gegen den weissen König.}' },
    { name: 'Gegen Alapin (c3)', moves: 'e4 c5 c3 {Weiss will d4 mit dem c-Bauern stützen.} Nf6 {Greift e4 sofort an.} e5 Nd5 {Der Springer steht zentral.} d4 cxd4 Nf3 Nc6 cxd4 d6 {Greift das weisse Zentrum an.} Bc4 Nb6 {Mit Tempo gegen den Läufer.} Bb5 dxe5 {Schwarz öffnet das Spiel.}' },
  ] },
  { id: 'franz', name: 'Französisch', side: 'b', desc: 'Solide und kämpferisch: Schwarz baut mit e6 und d5 eine feste Bauernkette.', lines: [
    { name: 'Vorstossvariante', moves: 'e4 e6 {Bereitet d5 vor.} d4 d5 e5 {Weiss gewinnt Raum.} c5 {Greift die Basis der Bauernkette an.} c3 Nc6 {Mehr Druck auf d4.} Nf3 Qb6 {Dritter Angreifer auf d4 – und auf b2.} a3 c4 {Schliesst den Damenflügel und gewinnt Raum.}' },
    { name: 'Winawer', moves: 'e4 e6 d4 d5 Nc3 Bb4 {Fesselt den Springer.} e5 c5 a3 Bxc3+ bxc3 {Weiss hat Doppelbauern, aber das Läuferpaar.} Ne7 Qg4 {Greift g7 an.} O-O {Der König bringt sich in Sicherheit.}' },
    { name: 'Tarrasch', moves: 'e4 e6 d4 d5 Nd2 {Vermeidet die Fesselung Lb4.} c5 {Sofortiger Gegenangriff.} exd5 exd5 Ngf3 Nc6 Bb5 Bd6 {Schwarz hat aktive Figuren, aber einen isolierten Bauern d5.}' },
  ] },
  { id: 'caro', name: 'Caro-Kann', side: 'b', desc: 'Sehr solide gegen 1.e4: c6 stützt d5, und der Läufer c8 kommt vor e6 heraus.', lines: [
    { name: 'Klassisch', moves: 'e4 c6 {Bereitet d5 vor.} d4 d5 Nc3 dxe4 Nxe4 Bf5 {Der Läufer kommt heraus und greift den Springer an.} Ng3 Bg6 h4 {Droht h5 mit Fang des Läufers.} h6 Nf3 Nd7 {Verhindert Se5.} h5 Bh7 Bd3 Bxd3 Qxd3 e6 {Eine feste Stellung ohne Schwächen.}' },
    { name: 'Vorstossvariante', moves: 'e4 c6 d4 d5 e5 Bf5 {Der Läufer vor der Bauernkette – der Vorteil von Caro-Kann.} Nf3 e6 Be2 c5 {Greift die Basis d4 an.} Be3 Nd7 O-O Ne7 {Schwarz entwickelt und bereitet Sc6 vor.}' },
  ] },
  { id: 'skandi', name: 'Skandinavisch', side: 'b', desc: 'Schwarz greift e4 sofort an – einfach zu lernen und direkt.', lines: [
    { name: 'Hauptvariante (Da5)', moves: 'e4 d5 {Sofortiger Angriff auf e4.} exd5 Qxd5 {Die Dame schlägt zurück …} Nc3 {… und wird mit Tempo angegriffen.} Qa5 {Sicheres Feld, fesselt den Springer.} d4 Nf6 Nf3 Bf5 {Der Läufer kommt vor e6 heraus.} Bc4 e6 Bd2 c6 {Feste Stellung – die Dame kann nach c7 zurück.}' },
    { name: 'Mit Sf6', moves: 'e4 d5 exd5 Nf6 {Schwarz schlägt mit dem Springer statt mit der Dame.} d4 Nxd5 Nf3 g6 c4 Nb6 {Der Springer weicht aus.} Nc3 Bg7 {Druck über die lange Diagonale auf d4.}' },
  ] },
  { id: 'kid', name: 'Königsindisch', side: 'b', desc: 'Schwarz überlässt Weiss zuerst das Zentrum und greift es später mit e5 an.', lines: [
    { name: 'Klassisch', moves: 'd4 Nf6 c4 g6 {Fianchetto: der Läufer nach g7.} Nc3 Bg7 e4 d6 {Hält e5 unter Kontrolle.} Nf3 O-O {König sicher, bevor es losgeht.} Be2 e5 {Der typische Gegenschlag im Zentrum.} O-O Nc6 d5 Ne7 {Der Springer geht Richtung Königsflügel – Schwarz plant f5.}' },
  ] },
];

const CH_OP_START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const chOpFind = id => CH_OPENINGS.find(o => o.id === id) || CH_OPENINGS[0];
const chOpLineKey = (oid, li) => oid + ':' + li;
const chOpCache = {};
// Linie in Züge umwandeln: [{from, to, pp, san (mit Figurensymbolen), note}]
function chOpParse(oid, li) {
  const key = chOpLineKey(oid, li);
  if (chOpCache[key]) return chOpCache[key];
  const src = chOpFind(oid).lines[li].moves;
  let s = chFromFEN(CH_OP_START);
  const out = [];
  const re = /\{([^}]*)\}|(\S+)/g;
  let t;
  while ((t = re.exec(src))) {
    if (t[1] !== undefined) { if (out.length) out[out.length - 1].note = t[1].trim(); continue; }
    const tok = t[2].replace(/[+#!?]/g, '');
    if (/^\d+\.+$/.test(tok)) continue;
    const want = tok.replace(/^[KQRBN]/, c => CH_GLYPH[c.toLowerCase()] + CH_TEXT).replace(/=([QRBN])/, (_, c) => '=' + CH_GLYPH[c.toLowerCase()] + CH_TEXT);
    s.legal = chLegal(s);
    const m = s.legal.find(x => chSAN(s, x) === want);
    if (!m) { console.warn('Eröffnung: ungültiger Zug', key, tok); break; }
    out.push({ from: m.from, to: m.to, pp: m.promo ? (m.pp || 'q') : undefined, san: chSAN(s, m), note: '' });
    s = chMake(s, m);
  }
  return (chOpCache[key] = out);
}

function chOpLoad() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(CH_OP_KEY) || 'null'); } catch {}
  if (!o || typeof o !== 'object') o = {};
  o.lines = o.lines && typeof o.lines === 'object' ? o.lines : {};
  return o;
}
function chOpSave(o) { try { localStorage.setItem(CH_OP_KEY, JSON.stringify(o)); } catch {} }
const chOpProg = (o, oid, li) => ({ seen: 0, ok: 0, fail: 0, ...(o.lines[chOpLineKey(oid, li)] || {}) });
const CH_OP_MASTER = 3;                                          // 3 fehlerfreie Durchgänge = gemeistert
const chOpStars = p => '★'.repeat(Math.min(CH_OP_MASTER, p.ok)) + '☆'.repeat(CH_OP_MASTER - Math.min(CH_OP_MASTER, p.ok));

function chStartOpening(oid, li, stage) {
  const o = chOpLoad();
  oid = oid || ch?.op?.oid || o.last?.oid || CH_OPENINGS[0].id;
  const op = chOpFind(oid);
  oid = op.id;
  li = Math.max(0, Math.min(op.lines.length - 1, li ?? (ch?.op?.oid === oid ? ch.op.li : o.last?.oid === oid ? o.last.li : 0) ?? 0));
  stage = stage || (chOpProg(o, oid, li).seen ? 'practice' : 'learn');
  o.last = { oid, li };
  chOpSave(o);
  const prev = ch;
  const pos = chFromFEN(CH_OP_START);
  let n = 0;
  chRelease();
  ch = {
    id: (prev?.id || 0) + 1, b: pos.b, ids: pos.b.map(p => (p ? ++n : 0)), nextId: n + 1,
    turn: 'w', castle: { ...pos.castle }, ep: -1, half: 0,
    hist: [], sans: [], keys: [], cls: [], acc: [], sel: -1, last: null, over: null, thinking: false,
    hint: null, promoPick: null, resultHidden: false, evalPct: 50, gid: Date.now(), recorded: false, coachMsg: null, puzzle: null,
    mode: 'opening', level: prev?.level || 'mittel', color: op.side, flip: op.side === 'b',
    op: { oid, li, stage, errs: 0, hinted: false, msg: '', done: false },
  };
  ch.keys.push(chPosKey(ch));
  ch.legal = chLegal(ch);
  chBuild(true);
  chSave();
  chUpdateEval();
  chOpResume();
}

const chOpLine = () => chOpParse(ch.op.oid, ch.op.li);
const chOpNext = () => chOpLine()[ch.sans.length] || null;
const chOpSame = (a, b) => a && b && a.from === b.from && a.to === b.to && (!a.pp || a.pp === (b.pp || 'q'));

// Nach jedem Zug: eigener Zug richtig? → Gegner antwortet aus dem Buch; falsch → zurück
function chOpCheck(m, human) {
  const op = ch.op, line = chOpLine(), k = ch.sans.length - 1;
  if (op.done) return;
  if (!human) {
    if (k + 1 >= line.length) chOpDone();
    return;
  }
  const id = ch.id;
  if (!chOpSame(line[k], m)) {
    op.errs++;
    op.msg = 'wrong';
    op.wrong = ch.sans[k];
    chPzFlash(m.to, '#ca3431');
    chSync();
    chSave();
    setTimeout(() => {
      if (!ch || ch.id !== id) return;
      chUndo();
      if (ch.op) { ch.op.msg = 'retry'; chSync(); chSave(); }
    }, 750);
    return;
  }
  op.msg = 'good';
  chPzFlash(m.to, '#81b64c');
  if (k + 1 >= line.length) { chOpDone(); return; }
  chOpReply();
}

function chOpReply() {
  const id = ch.id;
  ch.thinking = true;
  chSync();
  setTimeout(() => {
    if (!ch || ch.id !== id) return;
    ch.thinking = false;
    const want = chOpNext(), m = want && ch.legal.find(x => chOpSame(want, x));
    if (m) chPlay(m.promo ? { ...m, pp: want.pp } : m); else chSync();
  }, ch.sans.length ? 500 : 350);
}

function chOpDone() {
  const op = ch.op;
  op.done = true;
  op.msg = '';
  const o = chOpLoad(), key = chOpLineKey(op.oid, op.li), p = chOpProg(o, op.oid, op.li);
  op.clean = !op.errs && !op.hinted;
  if (op.stage === 'learn') p.seen = 1;
  else if (op.clean) { p.seen = 1; p.ok++; }
  else { p.fail++; p.ok = Math.max(0, p.ok - 1); }
  p.t = Date.now();
  o.lines[key] = p;
  chOpSave(o);
  chSave();
  chSync();
}

// Nach dem Neuladen / Zurücknehmen: Gegnerzug fortsetzen
function chOpResume() {
  const op = ch.op;
  if (!op || op.done || ch.over || ch.turn === ch.color) return;
  if (op.msg === 'wrong') { chUndo(); if (ch.op) { ch.op.msg = 'retry'; chSync(); chSave(); } }
  else chOpReply();
}

function chOpHint() {
  const nx = chOpNext();
  if (nx) ch.op.hinted = true;
  return nx;
}

// Nächste Linie: beim Lernen der Reihe nach, beim Üben die schwächste (am längsten nicht geübte zuerst)
function chOpNextLine() {
  const op = ch.op, O = chOpFind(op.oid), o = chOpLoad();
  if (op.stage === 'learn') {
    const unseen = O.lines.map((_, i) => i).filter(i => i !== op.li && !chOpProg(o, op.oid, i).seen);
    chStartOpening(op.oid, unseen.length ? unseen[0] : (op.li + 1) % O.lines.length, unseen.length ? 'learn' : 'practice');
    return;
  }
  const idx = O.lines.map((_, i) => i);
  const cand = idx.length > 1 ? idx.filter(i => i !== op.li) : idx;
  cand.sort((a, b) => { const A = chOpProg(o, op.oid, a), B = chOpProg(o, op.oid, b); return A.ok - B.ok || (A.t || 0) - (B.t || 0); });
  const pick = cand[0];
  chStartOpening(op.oid, pick, chOpProg(o, op.oid, pick).seen ? 'practice' : 'learn');
}

// Aus der Linie heraus gegen den Computer weiterspielen
function chOpPlayOn() {
  let main = null;
  try { main = JSON.parse(localStorage.getItem('chessGameMain') || 'null'); } catch {}
  if (main && !main.over && main.sans?.length && main.mode !== 'opening' && !confirm('Deine gespeicherte Partie wird dabei ersetzt. Trotzdem weiterspielen?')) return;
  try { localStorage.removeItem('chessGameMain'); } catch {}
  chRelease();
  Object.assign(ch, {
    id: ch.id + 1, mode: 'ai', op: null, thinking: false, sel: -1, hint: null, resultHidden: false,
    cls: ch.sans.map(() => 'book'), acc: ch.sans.map(() => 100), gid: Date.now(), recorded: false, coachMsg: null,
    unrated: false, eloRes: null, level: chBot(ch.level).id,
  });
  chBuild(false);
  chSave();
  chUpdateEval();
  chMaybeAI();
}

function chOpStatus() {
  const op = ch.op, O = chOpFind(op.oid), line = chOpLine();
  if (op.msg === 'wrong') return `<span class="ch-pz-bad">✗ ${op.wrong} ist nicht der Zug dieser Linie – nochmal</span>`;
  if (op.done) return `<span class="ch-pz-good">✓ Linie geschafft</span>${op.stage === 'practice' && !op.clean ? ' (mit Fehlern)' : ''}`;
  if (ch.thinking) return `${op.msg === 'good' ? '<span class="ch-pz-good">✓ Richtig</span> ' : ''}<span class="ch-dots">Gegner zieht</span>`;
  const mine = line.filter((_, k) => (k % 2 === 0) === (ch.color === 'w')).length;
  const done = ch.sans.filter((_, k) => (k % 2 === 0) === (ch.color === 'w')).length;
  return `📖 <b>${O.name}</b> · ${O.lines[op.li].name} – ${op.stage === 'learn' ? 'folge dem Pfeil' : 'aus dem Gedächtnis'} <span class="ch-coach-dim">(${done}/${mine})</span>`;
}

const chOpNo = k => `${Math.floor(k / 2) + 1}.${k % 2 ? '..' : ''}`;
function chOpCoachHTML() {
  const op = ch.op, O = chOpFind(op.oid), line = chOpLine(), n = ch.sans.length;
  const last = n ? line[n - 1] : null, next = !op.done && chMyTurn() ? line[n] : null;
  let main = last && chOpSame(last, ch.last) && last.note ? `<b>${chOpNo(n - 1)} ${last.san}</b> ${last.note}` : '';
  let sub = '';
  if (op.done) {
    main = op.stage === 'learn' ? 'Linie gelernt – jetzt aus dem Gedächtnis üben!' : op.clean ? 'Fehlerfrei! Jeder saubere Durchgang gibt einen Stern.' : 'Geschafft. Fehlerfrei gibt es einen Stern.';
  } else if (next) {
    if (op.stage === 'learn') sub = `👉 Spiele <b>${next.san}</b>${next.note ? ' – ' + next.note : ''}`;
    else if (op.msg === 'retry' && op.errs >= 2) sub = `💡 Richtig ist <b>${next.san}</b>${next.note ? ' – ' + next.note : ''}`;
    else sub = op.msg === 'retry' ? 'Nicht ganz – welcher Zug gehört in diese Linie?' : 'Welcher Zug kommt jetzt?';
  }
  if (!main && !n) main = O.desc;
  if (!main) { main = sub; sub = ''; }
  return `<span class="ch-coach-ico">📖</span><div class="ch-coach-txt"><div class="ch-coach-main">${main}</div>` +
         (sub ? `<div class="ch-coach-sub">${sub}</div>` : '') + `</div>`;
}

// Pfeil für den nächsten Buchzug (Lernen immer, Üben nach zwei Fehlversuchen)
function chOpArrow() {
  const op = ch.op;
  if (!op || op.done || !chMyTurn()) return null;
  return op.stage === 'learn' || (op.msg === 'retry' && op.errs >= 2) ? chMv(chOpNext()) : null;
}

function chOpCardHTML() {
  const op = ch.op, o = chOpLoad(), p = chOpProg(o, op.oid, op.li), O = chOpFind(op.oid);
  const learn = op.stage === 'learn';
  const icon = learn ? '📖' : op.clean ? (p.ok >= CH_OP_MASTER ? '🏆' : '🎉') : '✓';
  const text = learn ? 'Linie gelernt!' : op.clean ? (p.ok >= CH_OP_MASTER ? 'Linie gemeistert!' : 'Fehlerfrei!') : `Geschafft – ${op.errs + (op.hinted ? 1 : 0)} Fehler/Tipp${op.errs + (op.hinted ? 1 : 0) === 1 ? '' : 's'}`;
  const sub = `${O.name} · ${O.lines[op.li].name} <span class="ch-op-stars">${chOpStars(p)}</span>`;
  const btns = (learn
    ? '<button class="g-btn" data-act="op-stage" data-val="practice">Jetzt üben</button>'
    : `<button class="g-btn" data-act="op-next">Nächste Linie</button><button class="g-btn g-btn-dim" data-act="op-restart">Nochmal</button>`) +
    (learn ? '<button class="g-btn g-btn-dim" data-act="op-next">Nächste Linie</button>' : '') +
    '<button class="g-btn g-btn-dim" data-act="op-play" title="Ab dieser Stellung gegen den Computer weiterspielen">▶ Weiterspielen</button>' +
    '<button class="g-btn g-btn-dim" data-act="result-hide">Brett ansehen</button>';
  return `<div class="ch-result"><div class="ch-result-icon">${icon}</div><div class="ch-result-text">${text}</div>
    <div class="ch-result-sub">${sub}</div><div class="ch-result-btns ch-op-btns">${btns}</div></div>`;
}

// Auswahl: alle Eröffnungen mit Fortschritt
function chShowOpenings(show = true) {
  chRelease();
  chUI.view = 'openings';
  chUI.el.classList.toggle('ch-view-stats', show);
  if (!show) { chFit(); return; }
  const o = chOpLoad(), cur = ch.op;
  let total = 0, mastered = 0;
  const card = O => {
    const ps = O.lines.map((_, i) => chOpProg(o, O.id, i));
    const m = ps.filter(p => p.ok >= CH_OP_MASTER).length;
    total += O.lines.length; mastered += m;
    const pct = Math.round(ps.reduce((s, p) => s + Math.min(CH_OP_MASTER, p.ok) + (p.seen ? 1 : 0), 0) / (O.lines.length * (CH_OP_MASTER + 1)) * 100);
    return `<div class="ch-op-card${cur?.oid === O.id ? ' ch-op-cur' : ''}"><div class="ch-op-title"><b>${O.name}</b><span class="chs-dim">${m}/${O.lines.length} gemeistert</span></div>` +
      `<div class="ch-op-desc">${O.desc}</div><div class="ch-op-prog"><span style="width:${pct}%"></span></div><div class="ch-op-lines">` +
      O.lines.map((L, i) => {
        const p = ps[i];
        return `<button class="ch-op-line${cur?.oid === O.id && cur.li === i ? ' active' : ''}" data-act="op-pick" data-val="${O.id}:${i}" ` +
               `title="${p.seen ? 'Üben' : 'Neu – zuerst lernen'}">${p.seen ? '' : '<i>neu</i> '}${L.name} <span class="ch-op-stars">${chOpStars(p)}</span></button>`;
      }).join('') + `</div></div>`;
  };
  const w = CH_OPENINGS.filter(O => O.side === 'w').map(card).join(''), b = CH_OPENINGS.filter(O => O.side === 'b').map(card).join('');
  chUI.statsView.innerHTML =
    `<div class="chs-head"><b>📖 Eröffnungen lernen</b><button class="g-btn g-btn-dim" data-act="op-close">✕ Zum Brett</button></div>` +
    `<div class="ch-op-intro">Wähle eine Linie. <b>Lernen</b>: Pfeil und Erklärung zeigen jeden Zug. <b>Üben</b>: Spiele sie aus dem Gedächtnis – ` +
    `jeder fehlerfreie Durchgang gibt einen Stern, nach ${CH_OP_MASTER} Sternen ist die Linie gemeistert. <span class="chs-dim">${mastered}/${total} Linien gemeistert</span></div>` +
    `<section class="chs-sec"><h4>♔${CH_TEXT} Mit Weiss</h4><div class="ch-op-grid">${w}</div></section>` +
    `<section class="chs-sec"><h4>♚${CH_TEXT} Mit Schwarz</h4><div class="ch-op-grid">${b}</div></section>`;
  chUI.statsView.scrollTop = 0;
}

// ============================================================
//  ONLINE: Link schicken → gegeneinander spielen (Server: cloudflare/src/index.js)
// ============================================================
const CH_NET_KEY = 'chessNet';
const chNet = { ws: null, room: null, connected: false, retry: 0, timer: null, replay: false, applying: false };
const chIsHttp = () => /^https?:$/.test(location.protocol);
// Server: die Seite selbst (auf Cloudflare) – lokal (file://) die eingetragene Adresse
function chNetServer() {
  let s = '';
  try { s = localStorage.getItem('chessServer') || ''; } catch {}
  return (chIsHttp() ? location.origin : s).replace(/\/+$/, '');
}
function chNetLink(room) {
  const s = chNetServer();
  if (!s) return '';
  return (chIsHttp() ? location.origin + location.pathname : s + '/') + '?chess=' + room;
}
function chNetRand(n, abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') {
  const a = new Uint32Array(n);
  crypto.getRandomValues(a);
  return [...a].map(x => abc[x % abc.length]).join('');
}
// Geheimer Schlüssel pro Raum: daran erkennt der Server, welche Farbe du bist (auch nach Neuladen)
function chNetToken(room) {
  let o = {};
  try { o = JSON.parse(localStorage.getItem(CH_NET_KEY) || '{}') || {}; } catch {}
  o.tokens = o.tokens && typeof o.tokens === 'object' ? o.tokens : {};
  if (!o.tokens[room]) {
    o.tokens[room] = chNetRand(24);
    const keys = Object.keys(o.tokens);
    if (keys.length > 30) delete o.tokens[keys[0]];
    try { localStorage.setItem(CH_NET_KEY, JSON.stringify(o)); } catch {}
  }
  return o.tokens[room];
}
const chUci = m => chSqName(m.from) + chSqName(m.to) + (m.promo ? (m.pp || 'q') : '');
const chNetOpp = () => chOpp(ch.color);

function chFreshBoard() {
  const b = CH_START.split('').map(c => (c === '.' ? '' : c));
  let n = 0;
  const o = { b, ids: b.map(p => (p ? ++n : 0)), nextId: n + 1, turn: 'w', castle: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, half: 0,
              hist: [], sans: [], keys: [], cls: [], acc: [], sel: -1, last: null, over: null, thinking: false,
              hint: null, promoPick: null, spawnPick: null, resultHidden: false, evalPct: 50, coachMsg: null };
  o.keys.push(chPosKey(o));
  o.legal = chLegal(o);
  return o;
}

// Online-Modus betreten: ohne Raum → Auswahl (Farbe), mit Raum → beitreten
function chOnlineStart(room) {
  if (ch && !CH_TRAIN.includes(ch.mode)) { try { localStorage.setItem('chessGameMain', localStorage.getItem('chessGame') || ''); } catch {} }
  chNetClose();
  chRelease();
  ch = { id: (ch?.id || 0) + 1, ...chFreshBoard(), gid: Date.now(), recorded: false, puzzle: null, op: null, unrated: false, eloRes: null, spent: 0,
         mode: 'online', level: ch?.level || 'bruno', color: 'w', flip: false,
         net: { room: room ? String(room).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) : null, want: 'r', game: 0, moves: [], you: null, joined: {}, online: {}, err: '', note: '' } };
  chBuild(true);
  chSave();
  if (ch.net.room) chNetConnect();
}

function chNetCreate(color) {
  if (!chNetServer()) return;
  ch.net.room = chNetRand(6);
  ch.net.want = color;
  ch.color = color === 'b' ? 'b' : 'w';
  ch.flip = ch.color === 'b';
  if (chUI) chBuildSquares();
  chSave();
  chNetConnect();
  chSync();
}

function chNetClose() {
  clearTimeout(chNet.timer);
  const ws = chNet.ws;
  chNet.ws = null;
  chNet.connected = false;
  if (ws) { ws.onclose = ws.onmessage = ws.onopen = ws.onerror = null; try { ws.close(); } catch {} }
}

function chNetConnect() {
  const room = ch?.mode === 'online' && ch.net?.room;
  if (!room) return;
  const srv = chNetServer();
  if (!srv) { ch.net.err = 'nohost'; chSync(); return; }
  if (chNet.ws && chNet.room === room && chNet.ws.readyState <= 1) return;
  chNetClose();
  chNet.room = room;
  let ws;
  try { ws = new WebSocket(srv.replace(/^http/, 'ws') + '/api/chess/' + room); }
  catch { ch.net.err = 'badhost'; chSync(); return; }
  chNet.ws = ws;
  ws.onopen = () => {
    chNet.connected = true;
    chNet.retry = 0;
    if (ch?.net) ch.net.err = '';
    const want = ch?.net?.want;
    ws.send(JSON.stringify({ t: 'join', token: chNetToken(room), color: want === 'w' || want === 'b' ? want : undefined }));
  };
  ws.onmessage = e => {
    if (chNet.ws !== ws || !ch || ch.mode !== 'online' || ch.net.room !== room) return;
    let msg;
    try { msg = JSON.parse(e.data); } catch { return; }
    if (msg.t === 'state') chNetOnState(msg);
    else if (msg.t === 'move') chNetOnMove(msg);
  };
  ws.onclose = () => {
    if (chNet.ws !== ws) return;
    chNet.ws = null;
    chNet.connected = false;
    if (ch?.mode !== 'online' || ch.net.room !== room) return;
    ch.net.err = 'offline';
    chSync();
    clearTimeout(chNet.timer);
    chNet.timer = setTimeout(chNetConnect, Math.min(10000, 1000 * 2 ** chNet.retry++));
  };
}

function chNetSend(o) {
  if (chNet.ws?.readyState !== 1) return false;
  chNet.ws.send(JSON.stringify(o));
  return true;
}

// Zug in UCI-Schreibweise (e2e4, e7e8q) auf dem Brett ausführen
function chNetApply(u) {
  const m = ch.legal.find(x => chSqName(x.from) + chSqName(x.to) === u.slice(0, 4) && (!x.promo || u[4]));
  if (!m) { ch.net.err = 'desync'; return false; }
  chNet.applying = true;
  try { chPlay(m.promo ? { ...m, pp: u[4] } : m); } finally { chNet.applying = false; }
  return true;
}

// Alles neu aufbauen (neue Partie, Revanche oder abweichender Stand)
function chNetRebuild(moves, game) {
  chRelease();
  Object.assign(ch, chFreshBoard(), { id: ch.id + 1, gid: Date.now() });
  ch.net.game = game;
  ch.net.moves = [];
  ch.net.err = '';
  chNet.replay = true;
  try { for (const u of moves) if (!chNetApply(u)) break; } finally { chNet.replay = false; }
  ch.flip = ch.color === 'b';
  chBuild(false);
  chUpdateEval();
}

function chNetOnState(msg) {
  const n = ch.net;
  const prevGame = n.game;
  n.you = msg.you;
  n.joined = msg.joined || {};
  n.online = msg.online || {};
  const col = msg.you === 'b' ? 'b' : 'w';
  const colorChanged = ch.color !== col;
  ch.color = col;
  const moves = Array.isArray(msg.moves) ? msg.moves : [];
  const same = msg.game === n.game && n.moves.length <= moves.length && n.moves.every((u, i) => u === moves[i]);
  if (!same || colorChanged) chNetRebuild(moves, msg.game);
  else for (const u of moves.slice(n.moves.length)) if (!chNetApply(u)) break;
  if (msg.result?.type === 'resign' && !ch.over) ch.over = { type: 'resign', winner: msg.result.winner };
  if (prevGame && msg.game !== prevGame) n.note = 'rematch';
  chSync();
  chSave();
}

function chNetOnMove(msg) {
  if (msg.game !== ch.net.game || msg.ply !== ch.net.moves.length) {   // etwas verpasst → Stand neu holen
    chNetSend({ t: 'join', token: chNetToken(ch.net.room) });
    return;
  }
  ch.net.note = '';
  chNetApply(msg.uci);
}

// Nach jedem Zug (aus chPlay): eigenen Zug an den Server schicken
function chNetAfterMove(m, human) {
  const uci = chUci(m);
  ch.net.moves.push(uci);
  if (human && !chNet.applying) {
    ch.net.note = '';
    chNetSend({ t: 'move', uci, ply: ch.net.moves.length - 1, game: ch.net.game, end: ch.over?.type });
  }
}

function chNetCopy() {
  const link = chNetLink(ch.net.room);
  if (!link) return;
  const done = ok => { ch.net.note = ok ? 'copied' : 'copyfail'; chSync(); setTimeout(() => { if (ch?.net?.note === 'copied' || ch?.net?.note === 'copyfail') { ch.net.note = ''; chSync(); } }, 2500); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(link).then(() => done(true), () => done(false));
  else done(false);
}

function chNetBarHTML() {
  const n = ch.net;
  if (!n.room) return '';
  const opp = chNetOpp();
  const oppTxt = n.you === 's' ? '' : !n.joined[opp] ? 'Gegner: <i>wartet…</i>'
    : `Gegner: ${n.online[opp] ? '<span class="chs-tw">online</span>' : '<span class="chs-tl">offline</span>'}`;
  return `<span class="ch-net-chip"><i class="ch-net-dot${chNet.connected ? ' on' : ''}" title="${chNet.connected ? 'Verbunden' : 'Keine Verbindung'}"></i>` +
    `Raum <b>${n.room}</b> · ${n.you === 's' ? 'Zuschauer' : 'Du: ' + (ch.color === 'w' ? 'Weiss' : 'Schwarz')}${oppTxt ? ' · ' + oppTxt : ''}</span>` +
    `<button class="seg-btn" data-act="net-copy" title="Link kopieren und schicken">${n.note === 'copied' ? '✓ Kopiert' : '🔗 Link'}</button>` +
    `<button class="seg-btn" data-act="net-new" title="Neuen Raum erstellen">＋ Neu</button>`;
}

function chNetStatus() {
  const n = ch.net;
  if (!n.room) return '🌐 Online spielen – wähle deine Farbe';
  if (n.err === 'nohost') return '<span class="ch-pz-bad">Kein Server eingetragen</span>';
  if (n.err === 'desync') return '<span class="ch-pz-bad">Stand weicht ab – lade die Seite neu</span>';
  if (!chNet.connected) return '<span class="ch-dots">Verbinde mit dem Server</span>';
  if (n.note === 'rematch') return '🔁 Revanche – die Farben sind getauscht';
  if (n.you === 's') return `👀 Du schaust zu – ${ch.turn === 'w' ? 'Weiss' : 'Schwarz'} am Zug`;
  if (!n.joined[chNetOpp()]) return '<span class="ch-dots">Warte auf deinen Gegner</span>';
  const check = chInCheck(ch, ch.turn) ? ' – <b>Schach!</b>' : '';
  return (ch.turn === ch.color ? 'Du bist am Zug' : '<span class="ch-dots">Gegner ist am Zug</span>') + check +
         (!n.online[chNetOpp()] ? ' <span class="chs-dim">(Gegner offline)</span>' : '');
}

function chNetOverlayHTML() {
  const n = ch.net;
  if (!n.room) {
    const srv = chNetServer();
    const host = srv ? '' :
      `<div class="ch-net-host">Diese Seite läuft lokal. Trage die Adresse deiner Cloudflare-Seite ein:` +
      `<div class="ch-net-row"><input class="ch-net-input" data-net="server" placeholder="https://startpage.….workers.dev" spellcheck="false">` +
      `<button class="g-btn" data-act="net-server">Speichern</button></div></div>`;
    return `<div class="ch-result ch-net-card"><div class="ch-result-icon">🌐</div><div class="ch-result-text">Online gegen jemanden spielen</div>` +
      `<div class="ch-result-sub">Du bekommst einen Link. Wer ihn öffnet, spielt gegen dich.</div>${host}` +
      `<div class="ch-result-btns"${srv ? '' : ' hidden'}><button class="g-btn" data-act="net-create" data-val="w">♔${CH_TEXT} Weiss</button>` +
      `<button class="g-btn" data-act="net-create" data-val="b">♚${CH_TEXT} Schwarz</button><button class="g-btn g-btn-dim" data-act="net-create" data-val="r">🎲 Zufall</button></div></div>`;
  }
  if (n.you && n.you !== 's' && !n.joined[chNetOpp()] && !ch.resultHidden) {
    const link = chNetLink(n.room);
    return `<div class="ch-result ch-net-card"><div class="ch-result-icon">🔗</div><div class="ch-result-text">Schick diesen Link</div>` +
      `<div class="ch-net-row"><input class="ch-net-input" readonly value="${esc(link)}" onclick="this.select()"><button class="g-btn" data-act="net-copy">${n.note === 'copied' ? '✓ Kopiert' : 'Kopieren'}</button></div>` +
      `<div class="ch-result-sub"><span class="ch-dots">Warte auf deinen Gegner</span> · Du spielst ${ch.color === 'w' ? 'Weiss' : 'Schwarz'}</div>` +
      `<div class="ch-result-btns"><button class="g-btn g-btn-dim" data-act="result-hide">Brett ansehen</button></div></div>`;
  }
  return null;
}

function chNetSaveServer() {
  const inp = chUI?.overlay.querySelector('[data-net="server"]');
  let v = (inp?.value || '').trim().replace(/\/+$/, '');
  if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
  try { new URL(v); } catch { inp?.classList.add('ch-net-bad'); return; }
  try { localStorage.setItem('chessServer', v); } catch {}
  chSync();
}

// Link geöffnet (…?chess=RAUM): Spiele-Fenster mit Schach öffnen und beitreten
function chNetFromUrl() {
  const p = new URLSearchParams(location.search), room = p.get('chess');
  if (!room) return;
  p.delete('chess');
  history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
  try { if (!fwIsOpen('games')) fwOpen('games'); } catch {}
  switchGameTab('games', 'chess');
  const r = room.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (ch?.mode !== 'online' || ch.net?.room !== r) chOnlineStart(r);
  else chNetConnect();
}
window.addEventListener('load', () => setTimeout(chNetFromUrl, 300));

GAMES.chess = {
  init() {
    if (!ch && !chLoad()) { newChess(); return; }
    chBuild(false);
    chUpdateEval();
    if (ch.mode === 'puzzle') chPzResume(); else if (ch.mode === 'opening') chOpResume(); else if (ch.mode === 'online') chNetConnect(); else chMaybeAI();
  },
  key(e) {
    if (!ch) return false;
    if (chUI?.el.classList.contains('ch-view-stats')) {
      if (['Escape', 's', 'S', 'o', 'O', 'b', 'B'].includes(e.key)) { chToggleStats(false); return true; }
      return false;
    }
    if (e.key === 's' || e.key === 'S') { chToggleStats(true); return true; }
    if ((e.key === 'b' || e.key === 'B') && ch.mode === 'ai') { chShowBots(true); return true; }
    if (e.key === 'o' || e.key === 'O') { if (ch.mode === 'opening') chShowOpenings(true); else chSwitchMode('opening'); return true; }
    if (e.key === 'c' || e.key === 'C') { chOnAction({ target: chUI.coachBtn }); return true; }
    if (e.key === 'z' || e.key === 'Z' || e.key === 'ArrowLeft' || e.key === 'Backspace') { chUndo(); return true; }
    if (e.key === 'f' || e.key === 'F') { chFlip(); return true; }
    if (e.key === 'h' || e.key === 'H') { chHint(); return true; }
    if (e.key === '+') { chZoomBy(1); return true; }
    if (e.key === '-') { chZoomBy(-1); return true; }
    if ((e.key === 'k' || e.key === 'K') && ch.mode === 'ai') { chOnAction({ target: chUI.shopBtn }); return true; }
    if (e.key === 'Escape' && ch.spawnPick) { ch.spawnPick = null; chSync(); return true; }
    if (e.key === 'Escape' && ch.premove) { ch.premove = null; chSync(); return true; }
    if (e.key === 'Escape' && (ch.promoPick || ch.sel >= 0)) { chRelease(); ch.promoPick = null; ch.sel = -1; chSync(); return true; }
    return false;
  },
};
G_FIT['gpanel-chess'] = chFit;

// ============================================================
//  TASCHENRECHNER
// ============================================================
const calc = { tokens: [], cur: '0', fresh: true, history: [] };
const CALC_KEYS = [
  ['C','clr'], ['⌫','back'], ['%','pct'], ['÷','op'],
  ['7','num'], ['8','num'], ['9','num'], ['×','op'],
  ['4','num'], ['5','num'], ['6','num'], ['−','op'],
  ['1','num'], ['2','num'], ['3','num'], ['+','op'],
  ['±','neg'], ['0','num'], ['.','num'], ['=','eq'],
];
function calcFmt(n) {
  if (!isFinite(n)) return 'Fehler';
  const s = parseFloat(n.toPrecision(12)).toString();
  return s.length > 16 ? n.toExponential(8) : s;
}
function calcEval(tokens) {   // Shunting-Yard mit Punkt-vor-Strich
  const prec = { '+':1, '−':1, '×':2, '÷':2 };
  const out = [], ops = [];
  for (const t of tokens) {
    if (typeof t === 'number') out.push(t);
    else { while (ops.length && prec[ops[ops.length-1]] >= prec[t]) out.push(ops.pop()); ops.push(t); }
  }
  while (ops.length) out.push(ops.pop());
  const st = [];
  for (const t of out) {
    if (typeof t === 'number') { st.push(t); continue; }
    const b = st.pop(), a = st.pop();
    st.push(t === '+' ? a + b : t === '−' ? a - b : t === '×' ? a * b : a / b);
  }
  return st[0] ?? 0;
}
function calcPress(label, type) {
  const c = calc;
  switch (type) {
    case 'num':
      if (label === '.' && c.cur.includes('.') && !c.fresh) return;
      if (c.fresh) { c.cur = label === '.' ? '0.' : label; c.fresh = false; }
      else c.cur = c.cur === '0' && label !== '.' ? label : c.cur + label;
      if (c.cur.replace(/[-.]/g, '').length > 15) c.cur = c.cur.slice(0, -1);
      break;
    case 'op':
      if (c.tokens.length && typeof c.tokens[c.tokens.length-1] === 'string' && c.fresh) { c.tokens[c.tokens.length-1] = label; break; }
      c.tokens.push(parseFloat(c.cur), label);
      c.cur = calcFmt(calcEval(c.tokens.filter((_, i) => i < c.tokens.length - 1)));
      c.fresh = true;
      break;
    case 'eq': {
      if (!c.tokens.length && c.fresh) break;
      const toks = [...c.tokens, parseFloat(c.cur)];
      const res = calcEval(toks);
      const expr = toks.map(t => typeof t === 'number' ? calcFmt(t) : ` ${t} `).join('');
      c.history.unshift({ expr, res: calcFmt(res) }); c.history = c.history.slice(0, 8);
      c.tokens = []; c.cur = calcFmt(res); c.fresh = true;
      break;
    }
    case 'clr':  c.tokens = []; c.cur = '0'; c.fresh = true; break;
    case 'back': if (!c.fresh) { c.cur = c.cur.length > 1 ? c.cur.slice(0, -1) : '0'; if (c.cur === '-') c.cur = '0'; } break;
    case 'neg':  c.cur = c.cur.startsWith('-') ? c.cur.slice(1) : c.cur === '0' ? '0' : '-' + c.cur; break;
    case 'pct':  c.cur = calcFmt(parseFloat(c.cur) / 100); c.fresh = true; break;
  }
  calcRender();
}
function calcRender() {
  const c = calc;
  document.getElementById('calcExpr').innerHTML = c.tokens.map(t => typeof t === 'number' ? calcFmt(t) : ` ${t} `).join('') || '&nbsp;';
  const v = document.getElementById('calcValue'); v.textContent = c.cur;
  v.style.fontSize = c.cur.length > 12 ? '1.35rem' : c.cur.length > 9 ? '1.7rem' : '2.1rem';
  document.getElementById('calcHistory').innerHTML = c.history.map(h =>
    `<div class="calc-hist-row" onclick="calc.cur='${h.res}';calc.fresh=true;calcRender()"><span>${esc(h.expr)}</span><b>= ${esc(h.res)}</b></div>`).join('');
}
function calcInitKeys() {
  const k = document.getElementById('calcKeys'); if (!k || k.children.length) return;
  k.innerHTML = CALC_KEYS.map(([l, t]) => `<button class="calc-key ck-${t}" data-l="${l}" data-t="${t}">${l}</button>`).join('');
  k.addEventListener('mousedown', e => { const b = e.target.closest('.calc-key'); if (b) { e.preventDefault(); calcPress(b.dataset.l, b.dataset.t); } });
}
FW_HOOKS.calc = {
  open: () => { calcInitKeys(); calcRender(); },
  key(e) {
    const k = e.key;
    if (/^[0-9]$/.test(k)) { calcPress(k, 'num'); return true; }
    if (k === '.' || k === ',') { calcPress('.', 'num'); return true; }
    const op = { '+':'+', '-':'−', '*':'×', '/':'÷', 'x':'×', ':':'÷' }[k];
    if (op) { calcPress(op, 'op'); return true; }
    if (k === 'Enter' || k === '=') { calcPress('=', 'eq'); return true; }
    if (k === 'Backspace') { calcPress('⌫', 'back'); return true; }
    if (k === 'Escape' || k === 'Delete' || k === 'c' || k === 'C') { calcPress('C', 'clr'); return true; }
    if (k === '%') { calcPress('%', 'pct'); return true; }
    return false;
  },
};

// ============================================================
//  STOPPUHR
// ============================================================
const sw = { running: false, start: 0, elapsed: 0, laps: [], raf: null };

function swFmt(ms, withMs = true) {
  const m = ms / 60000 | 0, s = (ms / 1000 | 0) % 60, cs = (ms / 10 | 0) % 100;
  const h = m / 60 | 0;
  const base = (h ? h + ':' : '') + String(h ? m % 60 : m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return withMs ? base + `<span class="sw-ms">.${String(cs).padStart(2, '0')}</span>` : base;
}
function swNow() { return sw.elapsed + (sw.running ? performance.now() - sw.start : 0); }
function swTickDisplay() {
  const d = document.getElementById('swDisplay'); if (d) d.innerHTML = swFmt(swNow());
  if (sw.running) sw.raf = requestAnimationFrame(swTickDisplay);
}
function swToggle() {
  if (sw.running) { sw.elapsed = swNow(); sw.running = false; cancelAnimationFrame(sw.raf); swTickDisplay(); }
  else { sw.start = performance.now(); sw.running = true; swTickDisplay(); }
  swRenderControls();
}
function swLap() {
  if (!sw.running) return;
  const total = swNow(), prev = sw.laps.length ? sw.laps[sw.laps.length - 1].total : 0;
  sw.laps.push({ total, lap: total - prev });
  swRenderLaps();
}
function swReset() {
  sw.running = false; cancelAnimationFrame(sw.raf); sw.elapsed = 0; sw.laps = [];
  swTickDisplay(); swRenderControls(); swRenderLaps();
}
function swRenderControls() {
  const b = document.getElementById('swStartBtn'); if (!b) return;
  b.textContent = sw.running ? t('swStop') : sw.elapsed ? t('swResume') : t('swStart');
  b.classList.toggle('sw-stop', sw.running);
  document.getElementById('swLapBtn').disabled   = !sw.running;
  document.getElementById('swResetBtn').disabled = sw.running || !sw.elapsed;
}
function swRenderLaps() {
  const el = document.getElementById('swLaps'); if (!el) return;
  if (!sw.laps.length) { el.innerHTML = ''; return; }
  const times = sw.laps.map(l => l.lap);
  const fast = sw.laps.length > 1 ? Math.min(...times) : -1, slow = sw.laps.length > 1 ? Math.max(...times) : -1;
  el.innerHTML = [...sw.laps].reverse().map((l, i) => {
    const n = sw.laps.length - i;
    const cls = l.lap === fast ? ' fast' : l.lap === slow ? ' slow' : '';
    return `<div class="sw-lap${cls}"><span class="sw-lap-n">#${n}</span><span class="sw-lap-t">${swFmt(l.lap)}</span><span class="sw-lap-total">${swFmt(l.total, false)}</span></div>`;
  }).join('');
}
FW_HOOKS.settings = {
  open: () => renderBookmarkSettings(),
  key(e) { if (e.key === 'Escape') { fwClose('settings'); return true; } return false; },
};

FW_HOOKS.weather = {
  open:  () => loadWeatherDetail(0),
  key(e) { if (e.key === 'Escape') { fwClose('weather'); return true; } return false; },
};

FW_HOOKS.stopwatch = {
  open: () => { swTickDisplay(); swRenderControls(); swRenderLaps(); },
  key(e) {
    if (e.key === ' ') { swToggle(); return true; }
    if (e.key === 'l' || e.key === 'L') { swLap(); return true; }
    if (e.key === 'r' || e.key === 'R') { if (!sw.running) swReset(); return true; }
    return false;
  },
};

// ============================================================
//  SCHWERKRAFT / GRAVITY — Widgets fallen, stapeln sich, lassen sich werfen
//  Achsenparallele Boxen (keine Rotation), Elemente bleiben im Layout und werden
//  nur per transform verschoben → beim Ausschalten fliegt alles an seinen Platz zurück.
// ============================================================
const GRAVITY_SELECTORS = [
  '.top-clock', '.bookmark-search-wrap', '#bookmarksGrid .category', '.tasks-container',
  '#weatherWeek', '.image-section', '#busWidget', '.notes-area',
  '.calendar-section', '.image2-container', '.quote-bar',
];
// Jedes einzelne Element ist ein eigener Körper. "Panels" (Karten mit Hintergrund) fallen als leere
// Rahmen mit; ihr Inhalt fällt separat heraus.
// Panels werden per position:relative + left/top verschoben (kein transform → kein Stacking-Context,
// sonst lägen herausgefallene Elemente hinter fremden Panels). Einzelteile per transform, abzüglich
// der Verschiebung ihres Panels (die erben sie ja schon mit).
const GRAV_PANELS = ['#weatherWeek', '#busWidget', '.calendar-section'];
const GRAV_LEAVES = [
  '.flip-digit', '.flip-separator', '.flip-ampm', '#dateDisplay', '#greeting',
  '.bookmark-search-wrap',
  '#bookmarksGrid .category h3', '#bookmarksGrid .links a',
  '.tasks-title', '.task-item', '.task-input-container',
  '.ww-warn', '.ww-current', '.ww-row',
  '.image-section', '.image2-container',
  '.bus-widget-title', '.bus-row', '.bus-rows > span',
  '.notes-area',
  '.calendar-kw', '#calendarTitle', '.calendar-nav-btn', '.calendar-weekdays > div',
  '.calendar-day:not(.calendar-day-empty)', '#holidayInfo', '#nextHolidayCountdown',
  '.quote-text', '.quote-reroll',
];
// ITER 24: mit ~170 Körpern stapeln sie sich so ohne sichtbare Überlappung (~0.3 ms pro Schritt)
const GRAV = { G: 2400, E: 0.3, FRICTION: 0.25, STEP: 1 / 120, ITER: 24, MAXV: 4000 };

const grav = { active: false, bodies: [], byEl: new Map(), raf: 0, last: 0, acc: 0, drag: null,
               suppressClick: false, observer: null, syncQueued: false };

function gravityToggle() { grav.active ? gravityStop() : gravityStart(); }

const GRAV_STYLE_KEYS = ['transform', 'transition', 'position', 'zIndex', 'touchAction', 'cursor', 'willChange', 'left', 'top'];
const gravVisible = el => el.offsetWidth > 0 && el.offsetHeight > 0;

// Teil 1: nur messen (keine Style-Änderungen, damit alle Rects das unveränderte Layout zeigen)
function gravMeasure(el, sel, idx, isPanel) {
  const r = el.getBoundingClientRect();
  return { el, sel, idx, panel: isPanel, parent: null, ignoreWith: null,
           x0: r.left, y0: r.top, x: r.left, y: r.top, w: r.width, h: r.height,
           vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 40,
           m: Math.max(1, Math.sqrt(r.width * r.height)) };   // Wurzel: grosse Panels zerquetschen kleine Chips nicht
}

// Teil 2: Styles setzen
function gravPrepare(b) {
  const el = b.el;
  b.saved = {};
  GRAV_STYLE_KEYS.forEach(k => b.saved[k] = el.style[k]);
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  Object.assign(el.style, { transition: 'none', touchAction: 'none', cursor: 'grab' });
  if (b.panel) el.style.zIndex = 'auto';
  else Object.assign(el.style, { zIndex: '2', willChange: 'transform' });
  grav.byEl.set(el, b);
}

function gravFindParent(b) {
  for (let n = b.el.parentElement; n; n = n.parentElement) {
    const p = grav.byEl.get(n);
    if (p?.panel) return p;
  }
  return null;
}

function gravityStart() {
  if (grav.active) return;
  document.querySelectorAll('.ctx-menu').forEach(m => m.remove());
  // gravity-on zuerst: schaltet die Neige-Effekte ab, damit die Rects das reine Layout zeigen
  document.body.classList.add('gravity-on');
  document.querySelectorAll('.alive-enter').forEach(el => el.classList.remove('alive-enter'));
  // Neige-Transform der Motion-Ebene entfernen, sonst wird sie als "Originalzustand" gemessen/gespeichert
  document.querySelectorAll(ALIVE_SELECTOR).forEach(el => { if (el._mo) { el.style.transform = ''; delete el._mo; } });
  clearPulls();

  // Erst ALLES messen, dann anfassen
  const bodies = [];
  GRAV_PANELS.forEach(sel => document.querySelectorAll(sel).forEach((el, i) => { if (gravVisible(el)) bodies.push(gravMeasure(el, sel, i, true)); }));
  GRAV_LEAVES.forEach(sel => document.querySelectorAll(sel).forEach((el, i) => { if (gravVisible(el)) bodies.push(gravMeasure(el, sel, i, false)); }));
  grav.byEl.clear();
  bodies.forEach(gravPrepare);
  // Inhalt eines Panels liegt anfangs in dessen Fläche → diese Paare ignorieren, bis sie sich getrennt haben
  bodies.forEach(b => { if (!b.panel) { b.parent = gravFindParent(b); b.ignoreWith = b.parent; } });
  grav.bodies = bodies;
  grav.sorted = null;
  grav.active = true;
  document.getElementById('gravityBtn')?.classList.add('active');

  // Neu gerenderte Elemente (Bus alle 10 s, Bookmarks, Kalender, Aufgaben, Uhr) an die Körper hängen
  grav.observer = new MutationObserver(() => {
    if (grav.syncQueued) return;
    grav.syncQueued = true;
    requestAnimationFrame(() => { grav.syncQueued = false; gravSync(); });
  });
  ['.container', '.top-clock', '.quote-bar'].forEach(s => {
    const root = document.querySelector(s);
    if (root) grav.observer.observe(root, { childList: true, subtree: true });
  });

  grav.last = performance.now();
  grav.acc  = 0;
  grav.raf  = requestAnimationFrame(gravFrame);
}

function gravityStop() {
  if (!grav.active) return;
  grav.active = false;
  cancelAnimationFrame(grav.raf);
  grav.observer?.disconnect();
  grav.drag = null;
  document.body.classList.remove('gravity-on');
  document.getElementById('gravityBtn')?.classList.remove('active');
  motionKick();

  const bodies = grav.bodies;
  grav.bodies = [];
  grav.byEl.clear();
  bodies.forEach(b => {
    if (!b.el.isConnected) return;
    if (b.panel) {
      b.el.style.transition = 'left 0.7s cubic-bezier(.2,.9,.25,1), top 0.7s cubic-bezier(.2,.9,.25,1)';
      b.el.style.left = b.saved.left; b.el.style.top = b.saved.top;
    } else {
      b.el.style.transition = 'transform 0.7s cubic-bezier(.2,.9,.25,1)';
      b.el.style.transform  = b.saved.transform;
    }
  });
  setTimeout(() => {
    if (grav.active) return;   // in der Zwischenzeit wieder eingeschaltet
    bodies.forEach(b => Object.assign(b.el.style, b.saved));
  }, 750);
}

// Abgelöste Elemente (neu gerendert) über Selektor + Index neu binden, neue Elemente hinzufügen
function gravSync() {
  if (!grav.active) return;
  const lists = {};
  const list = sel => lists[sel] || (lists[sel] = [...document.querySelectorAll(sel)]);
  const rebind = [];
  grav.bodies = grav.bodies.filter(b => {
    if (b.el.isConnected) return true;
    grav.byEl.delete(b.el);
    const el = list(b.sel)[b.idx];
    if (!el || grav.byEl.has(el) || !gravVisible(el)) { if (grav.drag?.body === b) grav.drag = null; return false; }
    rebind.push([b, el]);
    return true;
  });
  grav.sorted = null;   // Körperliste geändert → Sortier-Cache neu aufbauen
  const added = [];
  GRAV_LEAVES.forEach(sel => list(sel).forEach((el, i) => {
    if (!grav.byEl.has(el) && !rebind.some(r => r[1] === el) && gravVisible(el)) added.push([sel, el, i]);
  }));
  if (!rebind.length && !added.length) return;

  // Messen: neue Elemente sitzen im Layout + Verschiebung ihres Panels → Panel-Anteil abziehen
  const parentOf = el => { for (let n = el.parentElement; n; n = n.parentElement) { const p = grav.byEl.get(n); if (p?.panel) return p; } return null; };
  const measured = rebind.map(([b, el]) => {
    const r = el.getBoundingClientRect(), p = parentOf(el);
    return { b, el, p, x0: r.left - (p ? p.x - p.x0 : 0), y0: r.top - (p ? p.y - p.y0 : 0) };
  });
  const fresh = added.map(([sel, el, i]) => {
    const nb = gravMeasure(el, sel, i, false), p = parentOf(el);
    if (p) { nb.x0 -= p.x - p.x0; nb.y0 -= p.y - p.y0; nb.x = nb.x0 + (p.x - p.x0); nb.y = nb.y0 + (p.y - p.y0); }
    nb.parent = p; nb.ignoreWith = p;
    return nb;
  });
  // Schreiben
  measured.forEach(({ b, el, p, x0, y0 }) => {
    Object.assign(b, { el, x0, y0, parent: p });
    gravPrepare(b);
    gravApply(b);
  });
  fresh.forEach(nb => { gravPrepare(nb); grav.bodies.push(nb); gravApply(nb); });
}

function gravApply(b) {
  if (b.panel) {
    b.el.style.left = (b.x - b.x0) + 'px';
    b.el.style.top  = (b.y - b.y0) + 'px';
  } else {
    const p = b.parent;
    const dx = (b.x - b.x0) - (p ? p.x - p.x0 : 0);
    const dy = (b.y - b.y0) - (p ? p.y - p.y0 : 0);
    b.el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }
}

function gravFrame(now) {
  if (!grav.active) return;
  grav.acc += Math.min(0.05, (now - grav.last) / 1000);
  grav.last = now;
  let steps = 0;
  while (grav.acc >= GRAV.STEP && steps++ < 8) {
    gravStep(GRAV.STEP);
    grav.acc -= GRAV.STEP;
  }
  grav.bodies.forEach(gravApply);
  grav.raf = requestAnimationFrame(gravFrame);
}

function gravStep(dt) {
  const W = window.innerWidth, H = window.innerHeight;
  const bodies = grav.bodies;
  const clampV = v => Math.max(-GRAV.MAXV, Math.min(GRAV.MAXV, v));

  for (const b of bodies) {
    if (b === grav.drag?.body) continue;
    b.vy = clampV(b.vy + GRAV.G * dt);
    b.vx = clampV(b.vx);
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }

  // Sweep-and-prune: nach x sortieren, nur Nachbarn prüfen, die sich in x überlappen können
  // (bei ~170 Körpern statt ~14 000 Paaren pro Durchgang nur ein paar hundert)
  const sorted = grav.sorted && grav.sorted.length === bodies.length ? grav.sorted : (grav.sorted = bodies.slice());
  for (let it = 0; it < GRAV.ITER; it++) {
    sorted.sort((a, b) => a.x - b.x);
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i], ax2 = a.x + a.w;
      for (let j = i + 1; j < sorted.length; j++) {
        const b = sorted[j];
        if (b.x >= ax2) break;
        gravCollide(a, b);
      }
    }
    // Wände, Boden, Decke
    for (const b of bodies) {
      if (b.x < 0)         { b.x = 0;         if (b.vx < 0) b.vx = -b.vx * GRAV.E; }
      if (b.x + b.w > W)   { b.x = Math.max(0, W - b.w); if (b.vx > 0) b.vx = -b.vx * GRAV.E; }
      if (b.y < 0)         { b.y = 0;         if (b.vy < 0) b.vy = -b.vy * GRAV.E; }
      if (b.y + b.h > H) {
        b.y = Math.max(0, H - b.h);
        if (b.vy > 0) b.vy = b.vy > 120 ? -b.vy * GRAV.E : 0;
        b.vx *= 0.985;                                   // Bodenreibung
      }
    }
  }
}

function gravCollide(a, b) {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (a.ignoreWith === b || b.ignoreWith === a) {
    // Panel und eigener Inhalt: erst kollidieren, wenn sie einmal auseinander waren
    if (ox > 0 && oy > 0) return;
    if (a.ignoreWith === b) a.ignoreWith = null; else b.ignoreWith = null;
  }
  if (ox <= 0 || oy <= 0) return;

  const dragged = grav.drag?.body;
  const ia = a === dragged ? 0 : 1 / a.m;
  const ib = b === dragged ? 0 : 1 / b.m;
  const sum = ia + ib;
  if (sum === 0) return;

  // Trennachse = kleinste Überlappung
  let nx = 0, ny = 0, pen;
  if (ox < oy) { nx = (b.x + b.w / 2) >= (a.x + a.w / 2) ? 1 : -1; pen = ox; }
  else         { ny = (b.y + b.h / 2) >= (a.y + a.h / 2) ? 1 : -1; pen = oy; }

  a.x -= nx * pen * ia / sum;  a.y -= ny * pen * ia / sum;
  b.x += nx * pen * ib / sum;  b.y += ny * pen * ib / sum;

  // Impuls entlang der Normalen (nur wenn sie aufeinander zu bewegen)
  const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rvn >= 0) return;
  const e = -rvn > 120 ? GRAV.E : 0;                    // ruhende Kontakte nicht zittern lassen
  const jn = -(1 + e) * rvn / sum;
  a.vx -= jn * ia * nx;  a.vy -= jn * ia * ny;
  b.vx += jn * ib * nx;  b.vy += jn * ib * ny;

  // Reibung entlang der Tangente
  const tx = -ny, ty = nx;
  const rvt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty;
  const jt = Math.max(-GRAV.FRICTION * jn, Math.min(GRAV.FRICTION * jn, -rvt / sum));
  a.vx -= jt * ia * tx;  a.vy -= jt * ia * ty;
  b.vx += jt * ib * tx;  b.vy += jt * ib * ty;
}

// --- Ziehen & Werfen ---
(function () {
  const FORM = 'input, textarea, select, button, [contenteditable]';
  // Innersten Körper nehmen (Chip statt Panel drumherum)
  const bodyAt = target => {
    for (let n = target; n; n = n.parentElement) { const b = grav.byEl.get(n); if (b) return b; }
    return null;
  };

  // Bestehende mousedown-Handler (z. B. Bookmark-Umsortieren) im Schwerkraft-Modus blockieren
  window.addEventListener('mousedown', e => {
    if (grav.active && bodyAt(e.target) && !e.target.closest(FORM)) e.stopPropagation();
  }, true);
  window.addEventListener('dragstart', e => { if (grav.active && bodyAt(e.target)) e.preventDefault(); }, true);

  window.addEventListener('pointerdown', e => {
    grav.suppressClick = false;
    if (!grav.active || e.button !== 0 || e.target.closest(FORM)) return;
    const body = bodyAt(e.target);
    if (!body) return;
    e.preventDefault();
    grav.drag = {
      body, offX: e.clientX - body.x, offY: e.clientY - body.y,
      startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, lastT: performance.now(),
      grabbed: false,
    };
  }, true);

  window.addEventListener('pointermove', e => {
    const d = grav.drag;
    if (!d) return;
    // Links bleiben klickbar: Ziehen erst ab 5 px Bewegung
    if (!d.grabbed && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 5) return;
    if (!d.grabbed) {
      d.grabbed = true;
      grav.suppressClick = true;
      d.body.el.style.zIndex = '3';
      d.body.el.style.cursor = 'grabbing';
    }
    const now = performance.now();
    const dt  = Math.max(1, now - d.lastT) / 1000;
    // Wurfgeschwindigkeit, leicht geglättet
    d.body.vx = d.body.vx * 0.4 + ((e.clientX - d.lastX) / dt) * 0.6;
    d.body.vy = d.body.vy * 0.4 + ((e.clientY - d.lastY) / dt) * 0.6;
    d.lastX = e.clientX; d.lastY = e.clientY; d.lastT = now;
    d.body.x = e.clientX - d.offX;
    d.body.y = e.clientY - d.offY;
  });

  window.addEventListener('pointerup', () => {
    const d = grav.drag;
    if (!d) return;
    grav.drag = null;
    if (performance.now() - d.lastT > 80) { d.body.vx = 0; d.body.vy = 0; }   // losgelassen ohne Schwung
    d.body.el.style.zIndex = d.body.panel ? 'auto' : '2';
    d.body.el.style.cursor = 'grab';
  });

  // Nach einem Zieh-Vorgang keinen Link öffnen
  window.addEventListener('click', e => {
    if (grav.suppressClick) { e.preventDefault(); e.stopPropagation(); grav.suppressClick = false; }
  }, true);

  // Fenstergrösse geändert: Layout-Ursprung neu bestimmen (aktuelles Rect minus aktuelle Verschiebung)
  window.addEventListener('resize', () => {
    if (!grav.active) return;
    grav.bodies.forEach(b => {
      const r = b.el.getBoundingClientRect();
      const dx = b.x - b.x0, dy = b.y - b.y0;
      b.x0 = r.left - dx; b.y0 = r.top - dy;
      b.w = r.width; b.h = r.height;
    });
  });
})();


// ============================================================
//  LEBENDIGE SEITE / MOTION — Widgets neigen sich zur Maus (Feder-Physik),
//  Bilder-Parallax, Cursor-Licht, Klick-Wellen, Einblend-Animation
//  Transform läuft über CSS-Variablen (--rx/--ry/--tx/--ty/--lift), siehe style.css
// ============================================================
const ALIVE_SELECTOR = GRAVITY_SELECTORS.join(',');
const MAGNET_SELECTOR = '.settings-icon, #themeToggleBtn, .fw-btn';
const MAGNET_R = 80;   // Reichweite in px
// Einzelteile mit Cursor-Schwerkraft (grosse Flächen wie Bilder/Notizen neigen sich nur als Widget)
const PULL_SELECTOR = [
  '.flip-digit', '.flip-separator', '.flip-ampm',
  '#bookmarksGrid .category h3', '#bookmarksGrid .links a',
  '.tasks-title', '.task-item', '.ww-warn', '.ww-current', '.ww-row', '.bus-widget-title', '.bus-row',
  '.calendar-kw', '#calendarTitle', '.calendar-nav-btn', '.calendar-weekdays > div',
  '.calendar-day:not(.calendar-day-empty)', '.quote-reroll',
].join(',');
const PULL_R = 110;    // Reichweite ab Elementrand in px
const PULL_MAX = 9;    // maximale Verschiebung in px
function clearPulls() {
  document.querySelectorAll(PULL_SELECTOR).forEach(el => { if (el._pl) { el.style.translate = ''; delete el._pl; } });
}

// Eigener Schalter für die Cursor-Schwerkraft (Standard: an); wirkt nur, wenn auch Motion an ist
let pullOn = localStorage.getItem('pull') !== '0';
function setPull(on) {
  pullOn = on;
  localStorage.setItem('pull', on ? '1' : '0');
  document.getElementById('pullToggle')?.classList.toggle('active', on);
  if (!on) clearPulls();
  else motionKick();
}
const SPRING = { K: 170, D: 14 };   // leicht unterdämpft → kleines Nachfedern

const savedMotion = localStorage.getItem('motion');
let motionOn = savedMotion !== null ? savedMotion === '1'
                                    : !matchMedia('(prefers-reduced-motion: reduce)').matches;

const motion = { mx: -1e4, my: -1e4, raf: 0, last: 0, px: 0, py: 0 };

function setMotion(on) {
  motionOn = on;
  localStorage.setItem('motion', on ? '1' : '0');
  document.body.classList.toggle('motion-on', on);
  document.getElementById('motionToggle')?.classList.toggle('active', on);
  if (on) {
    motionKick();
    weatherFxStart();
  } else {
    document.querySelectorAll(ALIVE_SELECTOR).forEach(el => { if (el._mo) { el.style.transform = ''; delete el._mo; } });
    clearPulls();
    // Magnet-Versatz der Icons zurücksetzen (sonst bleiben sie verschoben stehen)
    document.querySelectorAll(MAGNET_SELECTOR).forEach(b => {
      ['--mgx', '--mgy', '--mgs'].forEach(p => b.style.removeProperty(p));
      delete b._mg;
    });
  }
}

function motionKick() {
  if (!motionOn || motion.raf) return;
  motion.last = performance.now();
  motion.raf = requestAnimationFrame(motionFrame);
}

// Eine Feder pro Wert: gibt true zurück, solange sie noch nicht zur Ruhe gekommen ist
function springStep(s, key, target, dt) {
  const v = s.v[key] + (SPRING.K * (target - s[key]) - SPRING.D * s.v[key]) * dt;
  s.v[key] = v;
  s[key] += v * dt;
  if (Math.abs(v) < 0.005 && Math.abs(target - s[key]) < 0.005) { s[key] = target; s.v[key] = 0; return false; }
  return true;
}

function motionFrame(now) {
  motion.raf = 0;
  if (!motionOn) return;
  const dt = Math.min(0.033, (now - motion.last) / 1000);
  motion.last = now;
  const { mx, my } = motion;
  let busy = false;

  // Erst ALLES messen, dann schreiben: abwechselnd lesen/schreiben erzwingt pro Element ein neues
  // Layout und bremst den ganzen Frame (inkl. Cursor-Punkt) aus
  const magnets = [...document.querySelectorAll(MAGNET_SELECTOR)].map(btn => ({
    btn, cx: btn.offsetLeft + btn.offsetWidth / 2, cy: btn.offsetTop + btn.offsetHeight / 2, half: btn.offsetWidth / 2,
  }));
  const alive = grav.active ? [] : [...document.querySelectorAll(ALIVE_SELECTOR)];
  const rects = alive.map(el => el.getBoundingClientRect());
  const pulls = grav.active || !pullOn ? [] : [...document.querySelectorAll(PULL_SELECTOR)];
  const pullRects = pulls.map(el => el.getBoundingClientRect());

  // Cursor-Schwerkraft: jedes Einzelteil wird zum Cursor gezogen (Feder, über CSS `translate`,
  // damit die bestehenden Hover-Transforms erhalten bleiben)
  if (!grav.active) {
    pulls.forEach((el, i) => {
      const s = el._pl || (el._pl = { x: 0, y: 0, v: { x: 0, y: 0 } });
      const r = pullRects[i];
      // Rect enthält die eigene Verschiebung → herausrechnen, sonst zieht es sich selbst nach
      const left = r.left - s.x, top = r.top - s.y;
      const cx = left + r.width / 2, cy = top + r.height / 2;
      // Abstand zum Rand (0 = Cursor ist darüber), Richtung relativ zur Grösse, Länge max. 1
      const ex = Math.max(left - mx, 0, mx - (left + r.width));
      const ey = Math.max(top - my, 0, my - (top + r.height));
      const edge = Math.hypot(ex, ey);
      let tx = 0, ty = 0;
      if (edge < PULL_R) {
        let dx = (mx - cx) / (r.width / 2 + 8), dy = (my - cy) / (r.height / 2 + 8);
        const len = Math.hypot(dx, dy);
        if (len > 1) { dx /= len; dy /= len; }
        const fall = (1 - edge / PULL_R) ** 2;
        const max = Math.min(PULL_MAX, 2 + Math.min(r.width, r.height) * 0.25);
        tx = dx * max * fall; ty = dy * max * fall;
      }
      let moving = springStep(s, 'x', tx, dt);
      moving = springStep(s, 'y', ty, dt) || moving;
      busy = busy || moving;
      el.style.translate = (s.x || s.y) ? `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px` : '';
    });
  }

  if (!grav.active) {
    const ae = document.activeElement;
    alive.forEach((el, i) => {
      const s = el._mo || (el._mo = { rx: 0, ry: 0, tx: 0, ty: 0, lift: 0, v: { rx: 0, ry: 0, tx: 0, ty: 0, lift: 0 } });
      const r = rects[i];
      const typing = (ae?.tagName === 'INPUT' || ae?.tagName === 'TEXTAREA') && el.contains(ae);
      const near = !typing && mx > r.left - 30 && mx < r.right + 30 && my > r.top - 30 && my < r.bottom + 30;
      let nx = 0, ny = 0;
      if (near) {
        nx = Math.max(-1, Math.min(1, (mx - (r.left + r.width  / 2)) / (r.width  / 2)));
        ny = Math.max(-1, Math.min(1, (my - (r.top  + r.height / 2)) / (r.height / 2)));
      }
      const tilt = Math.max(1.2, Math.min(5, 1100 / Math.max(r.width, r.height)));   // grosse Widgets neigen sich weniger
      let moving = springStep(s, 'rx', -ny * tilt, dt);
      moving = springStep(s, 'ry',  nx * tilt, dt) || moving;
      moving = springStep(s, 'tx',  nx * 4, dt) || moving;
      moving = springStep(s, 'ty',  ny * 4, dt) || moving;
      moving = springStep(s, 'lift', near ? 1 : 0, dt) || moving;
      busy = busy || moving;
      // Transform direkt setzen (keine vererbten CSS-Variablen → kein Style-Neuberechnen aller Kinder)
      // und nur solange nötig — ein dauerhafter 3D-Transform macht Text unscharf
      el.style.transform = (moving || near)
        ? `perspective(900px) translate3d(${s.tx.toFixed(2)}px, ${s.ty.toFixed(2)}px, 0) ` +
          `rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${(1 + s.lift * 0.015).toFixed(4)})`
        : '';
    });
  }

  // Magnetische Icons oben rechts: in der Nähe zum Cursor hingezogen, direkt darunter grösser
  // (offsetLeft/Top: bei position:fixed relativ zum Viewport und ohne den eigenen Versatz)
  magnets.forEach(({ btn, cx, cy, half }) => {
    const s  = btn._mg || (btn._mg = { x: 0, y: 0, sc: 1, v: { x: 0, y: 0, sc: 0 } });
    const dx = mx - cx;
    const dy = my - cy;
    const dist = Math.hypot(dx, dy);
    const pull = dist < MAGNET_R ? 0.45 * (1 - dist / MAGNET_R) : 0;
    let moving = springStep(s, 'x', dx * pull, dt);
    moving = springStep(s, 'y', dy * pull, dt) || moving;
    moving = springStep(s, 'sc', dist < half ? 1.18 : 1, dt) || moving;
    busy = busy || moving;
    btn.style.setProperty('--mgx', s.x.toFixed(2) + 'px');
    btn.style.setProperty('--mgy', s.y.toFixed(2) + 'px');
    btn.style.setProperty('--mgs', s.sc.toFixed(3));
  });

  // Parallax für die Bilder (mit Verzögerung)
  const inWin = mx > -1e3;
  const k = 1 - Math.exp(-dt * 7);
  const tpx = inWin ? (mx / innerWidth  - 0.5) * -14 : 0;
  const tpy = inWin ? (my / innerHeight - 0.5) * -14 : 0;
  motion.px += (tpx - motion.px) * k;
  motion.py += (tpy - motion.py) * k;
  // Variablen nur auf die zwei Bilder setzen — auf <html> gesetzt würde jeder Frame die ganze Seite neu stylen
  document.querySelectorAll('.image-section img, .image2-container img').forEach(img => {
    img.style.setProperty('--px', motion.px.toFixed(2) + 'px');
    img.style.setProperty('--py', motion.py.toFixed(2) + 'px');
  });
  if (Math.abs(tpx - motion.px) > 0.05 || Math.abs(tpy - motion.py) > 0.05) busy = true;

  if (busy) motion.raf = requestAnimationFrame(motionFrame);
}

(function () {
  document.body.classList.toggle('motion-on', motionOn);
  document.getElementById('motionToggle')?.classList.toggle('active', motionOn);
  document.getElementById('pullToggle')?.classList.toggle('active', pullOn);

  // Der weisse Punkt ist ein echter Systemzeiger (CSS cursor: url(...)), siehe style.css —
  // dadurch ohne jede Verzögerung. Hier nur die Mausposition für die Effekte merken.
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    motion.mx = e.clientX; motion.my = e.clientY;
    motionKick();
  });
  document.documentElement.addEventListener('mouseleave', () => {
    motion.mx = motion.my = -1e4;
    motionKick();
  });
  window.addEventListener('blur', () => { motion.mx = motion.my = -1e4; motionKick(); });

  // Klick-Welle (nicht in den Spiel-/Tool-Fenstern)
  document.addEventListener('pointerdown', e => {
    if (!motionOn || e.button !== 0 || e.target.closest('.fwin')) return;
    const r = document.createElement('span');
    r.className = 'click-ripple';
    r.style.left = e.clientX + 'px';
    r.style.top  = e.clientY + 'px';
    document.body.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  });

  // Ohne Lade-Intro sofort einblenden, sonst ruft introFinish() playEntrance() auf
  if (intro.done) playEntrance();
})();

// Widgets gestaffelt einblenden
function playEntrance() {
  if (!motionOn || grav.active) return;
  document.querySelectorAll(ALIVE_SELECTOR).forEach((el, i) => {
    el.style.setProperty('--i', i);
    el.classList.add('alive-enter');
    el.addEventListener('animationend', function done(e) {
      if (e.target !== el) return;
      el.classList.remove('alive-enter');
      el.removeEventListener('animationend', done);
    });
  });
}


// ============================================================
//  STATUS-AMPEL — prüft alle 5 min, ob die Server hinter den Bookmarks antworten
//  fetch(HEAD, no-cors): Die Antwort selbst ist nicht lesbar, aber JEDE HTTP-Antwort
//  (auch 401/404) heisst "Server antwortet". Netzwerkfehler/Timeout heisst "nicht erreichbar" —
//  das gilt leider auch für Zertifikate, denen der Browser nicht vertraut.
//  Pro Server (Origin) nur eine Anfrage, max. 6 gleichzeitig, nur wenn der Tab sichtbar ist.
// ============================================================
const LINK_STATUS_INTERVAL = 5 * 60 * 1000;
const LINK_STATUS_TIMEOUT  = 6000;
const linkStatus = { map: new Map(), lastRun: 0, running: false, timer: 0 };
let linkStatusOn = localStorage.getItem('linkStatus') !== '0';

function linkOrigin(url) {
  try { const u = new URL(url); return /^https?:$/.test(u.protocol) ? u.origin : null; }
  catch { return null; }
}

async function probeUrl(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), LINK_STATUS_TIMEOUT);
  const t0 = performance.now();
  try {
    await fetch(url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store', credentials: 'omit', signal: ctrl.signal });
    return { up: true, ms: Math.round(performance.now() - t0) };
  } catch {
    return { up: false };
  } finally {
    clearTimeout(timer);
  }
}

async function checkLinkStatus() {
  if (!linkStatusOn || linkStatus.running || document.hidden) return;
  linkStatus.running = true;
  linkStatus.lastRun = Date.now();
  // Ein Vertreter-Link pro Server
  const targets = new Map();
  Object.values(bookmarksData).flat().forEach(bm => {
    const o = linkOrigin(bm?.url);
    if (o && !targets.has(o)) targets.set(o, bm.url);
  });
  const queue = [...targets];
  const worker = async () => {
    while (queue.length && linkStatusOn) {
      const [origin, url] = queue.shift();
      linkStatus.map.set(origin, await probeUrl(url));
      applyLinkStatus();
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  linkStatus.running = false;
}

function applyLinkStatus() {
  document.querySelectorAll('#bookmarksGrid .links a').forEach(a => {
    const st = linkStatusOn ? linkStatus.map.get(linkOrigin(a.href)) : null;
    a.classList.toggle('st-up',   !!st?.up);
    a.classList.toggle('st-down', !!st && !st.up);
    a.title = st ? `${a.dataset.name} — ${st.up ? t('stUp')(st.ms) : t('stDown')}` : '';
  });
}

function setLinkStatus(on) {
  linkStatusOn = on;
  localStorage.setItem('linkStatus', on ? '1' : '0');
  document.getElementById('linkStatusToggle')?.classList.toggle('active', on);
  applyLinkStatus();
  if (on) checkLinkStatus();
}

(function () {
  window.__linkStatusReady = true;
  document.getElementById('linkStatusToggle')?.classList.toggle('active', linkStatusOn);
  setTimeout(checkLinkStatus, 3000);   // nach dem Lade-Intro, damit Wetter/Bus zuerst dran sind
  setInterval(checkLinkStatus, LINK_STATUS_INTERVAL);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - linkStatus.lastRun > LINK_STATUS_INTERVAL) checkLinkStatus();
  });
})();


// ============================================================
//  STANDARDLAYOUT — aktuellen Zustand als defaults.js exportieren / darauf zurücksetzen
//  index.html lädt defaults.js (falls vorhanden) und übernimmt daraus alle Werte, die in
//  diesem Browser noch fehlen. Persönliches (Notizen, Aufgaben, Spielstände) wird NICHT exportiert.
// ============================================================
const DEFAULT_KEYS = [
  'bookmarksData', 'bookmarkCategoryOrder', 'linkClickCounts',
  'clockFormat', 'theme', 'lang', 'motion', 'pull', 'linkStatus', 'workEnd',
];

function exportDefaults() {
  const out = {};
  DEFAULT_KEYS.forEach(k => { const v = localStorage.getItem(k); if (v !== null) out[k] = v; });
  const js = '// Standardlayout der Startseite — erzeugt am ' + new Date().toLocaleString('de-CH') + '\n' +
             '// Wird beim Öffnen übernommen, wenn der Browser noch keine eigenen Werte hat.\n' +
             'window.STARTPAGE_DEFAULTS = ' + JSON.stringify(out, null, 2) + ';\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
  a.download = 'defaults.js';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  alert(t('defaultsSaved'));
}

function resetToDefaults() {
  if (!confirm(t('confirmReset'))) return;
  DEFAULT_KEYS.forEach(k => localStorage.removeItem(k));
  location.reload();   // index.html setzt die Werte aus defaults.js beim Laden neu
}


// ============================================================
//  KEIN BROWSER-KONTEXTMENÜ / KEIN BILDER-ZIEHEN
//  (Textmarkieren ist per CSS gesperrt, siehe style.css "SEITE ALS APP")
// ============================================================
(function () {
  const EDITABLE = 'input, textarea, [contenteditable]';
  // Eigene Menüs (z. B. Bookmark-Rechtsklick) rufen selbst preventDefault auf und laufen weiter.
  // In Textfeldern bleibt das Browser-Menü für Kopieren/Einfügen erhalten.
  document.addEventListener('contextmenu', e => {
    if (!e.target.closest(EDITABLE)) e.preventDefault();
  });
  document.addEventListener('dragstart', e => {
    if (e.target.tagName === 'IMG') e.preventDefault();
  });
  // Falls doch etwas markiert ist (z. B. Ctrl+A ausserhalb eines Textfelds): sofort aufheben
  document.addEventListener('selectionchange', () => {
    if (document.activeElement?.closest?.(EDITABLE)) return;
    const sel = document.getSelection();
    if (sel && !sel.isCollapsed) sel.removeAllRanges();
  });
})();


// ============================================================
//  EASTER EGG — 6+7 = John Pork Regen
// ============================================================
const RAIN_IMGS = [
  'john_pork.jpg', 'bluechickenboy.jpg', 'smurfcat.jpg',
  'käsiger.jpg', 'ronaldo.jpg', 'Portrait of Two Friends on Stairs.png',
  'Bild.png', 'Bild.jpg',
];

(function () {
  const held = new Set();

  document.addEventListener('keydown', e => {
    held.add(e.key);
    if (held.has('6') && held.has('7')) spawnJohnPorkRain();
  });
  document.addEventListener('keyup', e => held.delete(e.key));

  function spawnJohnPorkRain() {
    const count = 28;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const img        = document.createElement('img');
        img.src          = RAIN_IMGS[Math.floor(Math.random() * RAIN_IMGS.length)];
        img.className    = 'john-pork-rain';
        const size       = 44 + Math.random() * 70;
        img.style.left   = (Math.random() * 102 - 1) + 'vw';
        img.style.width  = size + 'px';
        img.style.height = size + 'px';
        img.style.animationDuration = (1.6 + Math.random() * 2.4) + 's';
        document.body.appendChild(img);
        img.addEventListener('animationend', () => img.remove());
      }, i * 80);
    }
  }
})();

// ============================================================
//  CONTEXT MENU — Rechtsklick auf Bookmarks
// ============================================================
(function () {
  let menu = null;

  function removeMenu() {
    menu?.remove();
    menu = null;
  }

  function showMenu(e, catName, bmIndex) {
    removeMenu();

    menu = document.createElement('div');
    menu.className = 'ctx-menu';

    const editItem = document.createElement('div');
    editItem.className = 'ctx-item';
    editItem.textContent = '✏️ ' + t('edit');
    editItem.onclick = () => { removeMenu(); editBookmark(catName, bmIndex); };

    const sep = document.createElement('div');
    sep.className = 'ctx-separator';

    const delItem = document.createElement('div');
    delItem.className = 'ctx-item ctx-delete';
    delItem.textContent = '🗑️ ' + t('delete');
    delItem.onclick = () => { removeMenu(); deleteBookmark(catName, bmIndex); };

    menu.append(editItem, sep, delItem);

    const x = Math.min(e.clientX, window.innerWidth  - 180);
    const y = Math.min(e.clientY, window.innerHeight - 100);
    menu.style.left = x + 'px';
    menu.style.top  = y + 'px';
    document.body.appendChild(menu);
  }

  // Single listener on the grid — catches all link right-clicks
  function attachGridListener() {
    const grid = document.getElementById('bookmarksGrid');
    if (!grid) return;

    grid.addEventListener('contextmenu', e => {
      const a = e.target.closest('.links a');
      if (!a) return;

      e.preventDefault();
      e.stopPropagation();

      // Find which category and index this link belongs to
      // Index in bookmarksData, nicht die (nach Klicks sortierte) Position im DOM
      const catName = a.closest('.category')?.dataset.catId;
      const idx     = Number(a.dataset.idx);

      if (catName !== undefined && Number.isInteger(idx)) {
        showMenu(e, catName, idx);
      }
    });
  }

  // Attach once after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachGridListener);
  } else {
    setTimeout(attachGridListener, 200);
  }

  document.addEventListener('click',   removeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') removeMenu(); });
})();

// ============================================================
//  SEARCH OVERLAY
// ============================================================
(function () {
  const overlay = document.getElementById('searchOverlay');
  const input   = document.getElementById('searchInput');
  const btns    = document.querySelectorAll('.search-engine');
  let engine    = 'google';

  const URLS = {
    google:   q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
    wiki:     q => `https://de.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`,
    internal: q => (window.STARTPAGE_WIKI_SEARCH || 'https://de.wikipedia.org/w/index.php?search=') + encodeURIComponent(q),
  };

  window.openSearch = function () {
    overlay.classList.add('active');
    input.value = '';
    setTimeout(() => input.focus(), 50);
  };

  function closeSearch() {
    overlay.classList.remove('active');
  }

  function doSearch() {
    const q = input.value.trim();
    if (!q) return;
    window.open(URLS[engine](q), '_blank');
    closeSearch();
  }

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      engine = btn.dataset.engine;
      input.focus();
    });
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch();
    if (e.key === 'Escape') closeSearch();
    if (e.key === 'Tab') {
      e.preventDefault();
      const list = [...btns];
      const cur  = list.findIndex(b => b.dataset.engine === engine);
      const next = list[(cur + 1) % list.length];
      list.forEach(b => b.classList.remove('active'));
      next.classList.add('active');
      engine = next.dataset.engine;
    }
  });

  overlay.addEventListener('click', e => { if (e.target === overlay) closeSearch(); });

  document.addEventListener('keydown', e => {
    if (overlay.classList.contains('active')) return;
    if (e.ctrlKey && e.key === 'k') { e.preventDefault(); window.openSearch(); }
    if (e.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      document.getElementById('bookmarkSearch')?.focus();
    }
  });
})();