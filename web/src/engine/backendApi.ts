import { CalendarSystem, CityInfo, FestivalItem, Language, MonthSystem } from '../types/kalayantra';

export interface BackendConfig {
  lat: number;
  lon: number;
  alt: number;
  tz: number;
  lang: Language;
  calendar_system: string;
  month_system: MonthSystem;
  festival_rule?: string;
  tithi_mode?: string;
  ayanamsa?: string;
  city: string;
}

export interface BackendDayData {
  date: string;
  sunrise?: string;
  sunset?: string;
  moonrise?: string;
  moonset?: string;
  masa?: string;
  paksha?: string;
  vaara?: string;
  samvatsara?: string;
  shaka_year?: number;
  vikrama_year?: number;
  kali_year?: number;
  tithi?: string;
  tithi_1?: string;
  tithi_1_end?: string;
  tithi_2?: string;
  tithi_2_end?: string;
  tithi_3?: string;
  tithi_3_end?: string;
  active_tithi?: number;
  is_kshaya?: boolean;
  is_vriddhi?: boolean;
  nakshatra?: string;
  nakshatra_1?: string;
  nakshatra_1_end?: string;
  nakshatra_2?: string;
  active_nakshatra?: number;
  yoga?: string;
  yoga_1?: string;
  yoga_1_end?: string;
  yoga_2?: string;
  active_yoga?: number;
  karana?: string;
  karana_1?: string;
  karana_1_end?: string;
  karana_2?: string;
  active_karana?: number;
  festivals?: BackendFestivalItem[];
}

export interface BackendObservance {
  id: string;
  list_id: string;
  name: string;
  month: string;
  paksha: 'Shukla' | 'Krishna';
  tithi: string;
  system: 'amavasyanta' | 'purnimanta';
  gregorian_year?: number | null;
  notes?: string;
}

export interface FestivalListMeta {
  id: string;
  name: string;
  color: string;
  description: string;
  editable: boolean;
  printable?: boolean;
  count: number;
}

export interface FestivalListPrefs {
  enabled_lists: string[];
  available_lists: FestivalListMeta[];
}

export interface BackendFestivalItem extends FestivalItem {
  listId?: string;
  listName?: string;
}

export const DEFAULT_COMMON_LISTS = [
  'common_festivals',
  'common_events',
  'common_vratas',
  'common_sankrantis',
  'common_yogas',
];

const PREFS_STORAGE_KEY = 'kalayantra_enabled_festival_lists_v4';

const DEFAULT_AVAILABLE_LISTS: FestivalListMeta[] = [
  {
    id: 'common_festivals',
    name: 'Festivals',
    color: '#2ecc71',
    description: 'Major Hindu festivals, Jayantis, Navaratri & Deepavali.',
    editable: false,
    count: 30,
  },
  {
    id: 'common_events',
    name: 'Events',
    color: '#0ea5e9',
    description: 'Traditional Vedic events & rituals: Upakarmas, Mahalaya Amavasya, Saraswati Avahana/Visarjana, Shami Pooja, Tulsi Vivah & Gowpooja.',
    editable: false,
    count: 14,
  },
  {
    id: 'common_vratas',
    name: 'Vratas',
    color: '#3498db',
    description: 'All Ekadashi Vratas, Sankashti Chaturthis, Chaturmasya Vrata phases, Vatasavitri, Varamahalakshmi & Swarnagauri Vrata.',
    editable: false,
    count: 0,
  },
  {
    id: 'common_sankrantis',
    name: 'Sankrantis',
    color: '#e67e22',
    description: 'All 12 Solar Sankrantis (Mesha through Meena Sankranti, including Makara & Karkataka Sankranti).',
    editable: false,
    count: 12,
  },
  {
    id: 'common_yogas',
    name: 'Yogas & Anadhyayana',
    color: '#f1c40f',
    description: 'Special astronomical yogas & study observances: Amritasiddhi Yoga and Anadhyayana days (not festivals).',
    editable: false,
    count: 2,
  },
  {
    id: 'partagali_math',
    name: 'Partagali Math',
    color: '#f59e0b',
    description: 'Shree Samsthan Gokarn Partagali Jeevottam Math events, Peethadhipati Punyatithis & Math celebrations.',
    editable: true,
    count: 0,
  },
  {
    id: 'custom',
    name: 'My Custom Tithis',
    color: '#e91e63',
    description: 'Personal tithis, Janmadin, anniversaries and custom observances.',
    editable: true,
    count: 0,
  },
  {
    id: 'family',
    name: 'Family Functions',
    color: '#14b8a6',
    description: 'Family functions and observances aligned with the Panchanga.',
    editable: true,
    count: 0,
  },
];

export function getBackendBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const { protocol, hostname, port } = window.location;
    if ((hostname === '127.0.0.1' || hostname === 'localhost') && port === '8642') {
      return `${protocol}//${hostname}:${port}`;
    }
  }
  return 'http://127.0.0.1:8642';
}

export function loadLocalEnabledLists(): string[] {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((x) => typeof x === 'string' && x !== 'private');
      }
    }
  } catch {
    // ignore
  }
  return [...DEFAULT_COMMON_LISTS];
}

export function saveLocalEnabledLists(lists: string[]): void {
  try {
    const cleaned = lists.filter((x) => x !== 'private');
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // ignore
  }
}

export function toBackendCalendarSystem(cal: CalendarSystem): string {
  if (cal === 'shaka_samvat') return 'shaka';
  if (cal === 'vikram_samvat') return 'vikram';
  return cal;
}

export function fromBackendCalendarSystem(cal?: string): CalendarSystem {
  const s = String(cal || 'shaka').toLowerCase();
  if (s === 'shaka' || s === 'shaka_samvat') return 'shaka_samvat';
  if (s === 'vikram' || s === 'vikram_samvat') return 'vikram_samvat';
  if (s === 'vikram_kartak') return 'vikram_kartak';
  if (s === 'saura') return 'saura';
  return 'shaka_samvat';
}

export async function fetchBackendConfig(): Promise<BackendConfig | null> {
  const base = getBackendBaseUrl();
  try {
    const resp = await fetch(`${base}/config`);
    if (resp.ok) {
      return await resp.json();
    }
  } catch {
    // offline
  }
  return null;
}

export async function saveBackendConfig(patch: Partial<BackendConfig>): Promise<void> {
  const base = getBackendBaseUrl();
  try {
    await fetch(`${base}/save_config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
  } catch {
    // offline
  }
}

export async function fetchFestivalListPrefs(lang: Language = 'en'): Promise<FestivalListPrefs> {
  const base = getBackendBaseUrl();
  try {
    const resp = await fetch(`${base}/festival_list_prefs?lang=${encodeURIComponent(lang)}`);
    if (resp.ok) {
      const data = await resp.json();
      const enabled = Array.isArray(data.enabled_lists)
        ? data.enabled_lists.filter((x: string) => x !== 'private')
        : [...DEFAULT_COMMON_LISTS];
      const available = Array.isArray(data.available_lists)
        ? data.available_lists.filter((l: FestivalListMeta) => l.id !== 'private')
        : DEFAULT_AVAILABLE_LISTS;
      saveLocalEnabledLists(enabled);
      return { enabled_lists: enabled, available_lists: available };
    }
  } catch {
    // fallback offline
  }
  return {
    enabled_lists: loadLocalEnabledLists(),
    available_lists: DEFAULT_AVAILABLE_LISTS,
  };
}

export async function saveFestivalListPrefs(enabledLists: string[], lang: Language = 'en'): Promise<FestivalListPrefs> {
  const cleaned = enabledLists.filter((x) => x !== 'private');
  saveLocalEnabledLists(cleaned);
  const base = getBackendBaseUrl();
  try {
    const resp = await fetch(`${base}/save_festival_list_prefs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled_lists: cleaned, lang }),
    });
    if (resp.ok) {
      const data = await resp.json();
      return {
        enabled_lists: Array.isArray(data.enabled_lists)
          ? data.enabled_lists.filter((x: string) => x !== 'private')
          : cleaned,
        available_lists: Array.isArray(data.available_lists)
          ? data.available_lists.filter((l: FestivalListMeta) => l.id !== 'private')
          : DEFAULT_AVAILABLE_LISTS,
      };
    }
  } catch {
    // fallback offline
  }
  return {
    enabled_lists: cleaned,
    available_lists: DEFAULT_AVAILABLE_LISTS,
  };
}

function toDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function toDateKey(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function ddmmyyyyToKey(s: string): string {
  const parts = s.split('-');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return s;
}

function mapBackendFestival(raw: Record<string, unknown>, idx: number): BackendFestivalItem {
  const name = String(raw.name || 'Observance');
  const typeRaw = String(raw.type || 'Festival').toLowerCase();
  let mappedType: FestivalItem['type'] = 'Festival';
  if (typeRaw.includes('ekadashi')) mappedType = 'Ekadashi';
  else if (typeRaw.includes('sankranti')) mappedType = 'Sankranti';
  else if (typeRaw.includes('sankashti') || typeRaw.includes('chaturthi')) mappedType = 'Vrata';
  else if (typeRaw.includes('purnima')) mappedType = 'Purnima';
  else if (typeRaw.includes('amavasya')) mappedType = 'Amavasya';
  else if (typeRaw.includes('vrata')) mappedType = 'Vrata';
  else if (typeRaw.includes('jayanti')) mappedType = 'Jayanti';

  const listId = String(raw.list_id || 'common').toLowerCase();
  const defaultColor =
    listId === 'partagali_math' ? '#e67e22' :
    listId === 'custom' ? '#f1c40f' :
    listId === 'family' ? '#3498db' :
    listId === 'private' ? '#a855f7' :
    mappedType === 'Ekadashi' ? '#3b82f6' :
    mappedType === 'Sankranti' ? '#f97316' :
    typeRaw.includes('sankashti') ? '#a855f7' :
    '#10b981';

  return {
    id: String(raw.id || `${listId}_${idx}_${name}`),
    name,
    type: mappedType,
    description: String(raw.description || raw.notes || raw.type || ''),
    rule: String(raw.rule || raw.tithi_rule || raw.type || 'Panchāṅga Nirṇaya'),
    color: String(raw.color || defaultColor),
    priority: Number(raw.priority ?? 5),
    paranaTime: raw.parana ? String(raw.parana) : undefined,
    listId,
    listName: raw.list_name ? String(raw.list_name) : undefined,
  };
}

/**
 * Fetch festivals for a date range from the KalaSetu backend, respecting enabledLists.
 * Returns null if the backend is unreachable (so caller can fall back gracefully).
 */
export async function fetchRangeFestivals(
  startDate: Date,
  endDate: Date,
  city: CityInfo,
  monthSystem: MonthSystem,
  calendarSystem: CalendarSystem,
  enabledLists: string[],
  lang: Language = 'en',
  ayanamsa: string = 'raman'
): Promise<Record<string, BackendFestivalItem[]> | null> {
  const base = getBackendBaseUrl();
  const params = new URLSearchParams({
    start: toDDMMYYYY(startDate),
    end: toDDMMYYYY(endDate),
    lat: String(city.lat),
    lon: String(city.lon),
    alt: String(city.alt || 0),
    tz: String(city.tz),
    month_system: monthSystem,
    calendar_system: toBackendCalendarSystem(calendarSystem),
    ayanamsa: ayanamsa === 'tropical' ? 'sayana' : ayanamsa,
    lang,
    lists: enabledLists.filter((x) => x !== 'private').join(','),
  });

  try {
    const resp = await fetch(`${base}/range?${params.toString()}`);
    if (!resp.ok) return null;
    const rows = await resp.json();
    if (!Array.isArray(rows)) return null;

    const byDate: Record<string, BackendFestivalItem[]> = {};
    for (const row of rows) {
      if (!row || typeof row !== 'object') continue;
      const dateStr = String(row.date || '');
      const key = ddmmyyyyToKey(dateStr);
      const rawFests = Array.isArray(row.festivals) ? row.festivals : [];
      byDate[key] = rawFests.map((f: Record<string, unknown>, i: number) => mapBackendFestival(f, i));
    }
    return byDate;
  } catch {
    return null;
  }
}

export async function fetchBackendDay(
  date: Date,
  city: CityInfo,
  monthSystem: MonthSystem,
  calendarSystem: CalendarSystem,
  lang: Language,
  enabledLists: string[],
  ayanamsa: string = 'raman'
): Promise<BackendDayData | null> {
  const base = getBackendBaseUrl();
  const params = new URLSearchParams({
    date: toDDMMYYYY(date),
    lat: String(city.lat),
    lon: String(city.lon),
    alt: String(city.alt || 0),
    tz: String(city.tz),
    month_system: monthSystem,
    calendar_system: toBackendCalendarSystem(calendarSystem),
    ayanamsa,
    lang,
    lists: enabledLists.filter((x) => x !== 'private').join(','),
  });
  try {
    const resp = await fetch(`${base}/day?${params.toString()}`);
    if (!resp.ok) return null;
    const raw = await resp.json();
    const rawFests = Array.isArray(raw.festivals) ? raw.festivals : [];
    return {
      ...raw,
      festivals: rawFests.map((f: Record<string, unknown>, i: number) => mapBackendFestival(f, i)),
    };
  } catch {
    return null;
  }
}

export async function fetchFestivalListItems(listId: string): Promise<BackendObservance[]> {
  if (listId === 'private') return [];
  const base = getBackendBaseUrl();
  try {
    const resp = await fetch(`${base}/festival_list_items?list_id=${encodeURIComponent(listId)}`);
    if (!resp.ok) return [];
    const data = await resp.json();
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function saveFestivalListItem(item: Omit<BackendObservance, 'id'> & { id?: string }): Promise<BackendObservance | null> {
  if (item.list_id === 'private') return null;
  const base = getBackendBaseUrl();
  try {
    const resp = await fetch(`${base}/save_festival_list_item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return data.item || null;
  } catch {
    return null;
  }
}

export async function deleteFestivalListItem(listId: string, id: string): Promise<boolean> {
  if (listId === 'private') return false;
  const base = getBackendBaseUrl();
  try {
    const resp = await fetch(`${base}/delete_festival_list_item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ list_id: listId, id }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}
