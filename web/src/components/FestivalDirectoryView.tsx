import React, { useState, useMemo, useEffect } from 'react';
import {
  Flame,
  Search,
  Calendar,
  Clock,
  Check,
  FileDown,
  FileSpreadsheet,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { CityInfo, AyanamshaMode, Language } from '../types/kalayantra';
import { DEFAULT_CITY, SAMVATSARAS } from '../engine/kosha';
import { calculatePanchanga } from '../engine/panchanga';
import { formatDateFull } from '../engine/astronomy';
import { fetchFestivalListPrefs, getBackendBaseUrl } from '../engine/backendApi';
import { getUiStrings, localizeAstroName, localizeCityName, localizeAyanamshaName } from '../engine/i18n';

interface FestivalDirectoryViewProps {
  currentDate?: Date;
  city?: CityInfo;
  ayanamsha?: AyanamshaMode;
  language?: Language;
}

interface DirectoryEntry {
  key: string;
  dateStr: string;
  date: Date;
  dateMs: number;
  vaara: string;
  samvatsara: string;
  name: string;
  type: string;
  listId: string;
  listName: string;
  color: string;
  masa: string;
  paksha: string;
  tithi: string;
  description: string;
  undated?: boolean;
  tithiLabel?: string;
}

// Module-level cache so switching back to Festivals & Vratas is instant (0 ms)
const _dirEntriesCache = new Map<string, DirectoryEntry[]>();

function parseDDMMYYYY(s: string): Date | null {
  const parts = String(s || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[2], parts[1] - 1, parts[0], 12, 0, 0);
}

function formatDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${d.getFullYear()}`;
}

function getWeekdayName(d: Date): string {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()];
}

const COMMON_LIST_IDS = new Set(['common', 'common_festivals', 'common_events', 'common_vratas', 'common_sankrantis', 'common_yogas']);

const EVENT_ALIASES: Record<string, string> = {
  ugadi: 'ugadi', yugadi: 'ugadi', chandramanayugadi: 'ugadi', gudipadwa: 'ugadi',
  ramanavami: 'ramanavami', shriramanavami: 'ramanavami', sriramanavami: 'ramanavami',
  akshayatritiya: 'akshayatritiya', akshaytritiya: 'akshayatritiya',
  nagarapanchami: 'nagapanchami', nagapanchami: 'nagapanchami', nagpanchami: 'nagapanchami',
  noolhunnimerigupakarma: 'rigupakarma', rigvedaupakarma: 'rigupakarma', rigupakarma: 'rigupakarma',
  krishnajanmashtami: 'janmashtami', janmashtami: 'janmashtami', gokulashtami: 'janmashtami',
  gauripooja: 'swarnagauri', swarnagauri: 'swarnagauri', swarnagaurivrata: 'swarnagauri',
  ganeshchaturthi: 'ganeshchaturthi', ganeshachaturthi: 'ganeshchaturthi', vinayakachaturthi: 'ganeshchaturthi',
  anantavrata: 'anantachaturdashi', anantchaturdashi: 'anantachaturdashi', anantachaturdashi: 'anantachaturdashi',
  mahalaya: 'mahalaya', mahalayaamavasya: 'mahalaya',
  navaratriarambha: 'navaratriarambha', ghatasthapana: 'navaratriarambha',
  sharadapooja: 'saraswatiavahana', saraswatiavahana: 'saraswatiavahana',
  vijayadashami: 'vijayadashami', dussehra: 'vijayadashami', dasara: 'vijayadashami',
  narakachaturdashi: 'narakachaturdashi', narakchaturdashi: 'narakachaturdashi',
  deepavali: 'deepavali', diwali: 'deepavali',
  gopooja: 'gopooja', gowpooja: 'gopooja', gopuja: 'gopooja',
  tulasivivaha: 'tulasivivaha', tulsivivah: 'tulasivivaha', utthanadwadashi: 'tulasivivaha',
  vaikunthachaturdashi: 'vaikunthachaturdashi',
  rathasaptami: 'rathasaptami',
  mahashivaratri: 'mahashivaratri',
  holikadahan: 'holikadahan',
};

function canonicalEventKey(name: string): string {
  const s = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (EVENT_ALIASES[s]) return EVENT_ALIASES[s];
  for (const [k, v] of Object.entries(EVENT_ALIASES)) {
    if (k.length >= 6 && (s.includes(k) || k.includes(s))) return v;
  }
  return s;
}

export const FestivalDirectoryView: React.FC<FestivalDirectoryViewProps> = ({
  currentDate = new Date(),
  city = DEFAULT_CITY,
  ayanamsha = 'raman',
  language = 'en',
}) => {
  const defaultSamvatsaraStart = currentDate.getMonth() < 2
    ? currentDate.getFullYear() - 1
    : currentDate.getFullYear();

  const [searchQuery, setSearchQuery] = useState('');
  // Empty array = All lists; non-empty = multi-select filter
  const [selectedLists, setSelectedLists] = useState<string[]>([]);
  const [startMode, setStartMode] = useState<'today' | 'ugadi'>('ugadi');
  const [samvatsaraYear, setSamvatsaraYear] = useState<number>(defaultSamvatsaraStart);
  const [exportLang, setExportLang] = useState<Language>(language);
  const [rawEntries, setRawEntries] = useState<DirectoryEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [exporting, setExporting] = useState<boolean>(false);
  const ui = getUiStrings(language);

  useEffect(() => {
    setExportLang(language);
  }, [language]);
  const [filterPills, setFilterPills] = useState<{ id: string; label: string; color?: string }[]>([
    { id: 'common_festivals', label: 'Festivals', color: '#2ecc71' },
    { id: 'common_vratas', label: 'Vratas', color: '#f1c40f' },
    { id: 'common_sankrantis', label: 'Sankrantis', color: '#f97316' },
    { id: 'custom', label: 'My Custom Tithis', color: '#e91e63' },
  ]);

  useEffect(() => {
    fetchFestivalListPrefs(language)
      .then((prefs) => {
        const dynamic = (prefs.available_lists || [])
          .filter((l) => l.id !== 'private' && l.id !== 'common_yogas')
          .map((l) => ({ id: l.id, label: l.name, color: l.color }));
        if (dynamic.length > 0) {
          setFilterPills(dynamic);
        }
      })
      .catch(() => {});
  }, [language]);

  const baseYear = startMode === 'ugadi' ? samvatsaraYear : currentDate.getFullYear();

  // Fetch two consecutive years (cached both in browser memory & KalaSetu disk cache)
  useEffect(() => {
    let cancelled = false;
    const cacheKey = `${baseYear}|${city.lat.toFixed(2)}|${city.lon.toFixed(2)}|${city.tz}|${ayanamsha}|${language}`;
    const cached = _dirEntriesCache.get(cacheKey);
    if (cached) {
      setRawEntries(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    const base = getBackendBaseUrl();
    const yearsToFetch = [baseYear, baseYear + 1];

    Promise.all(
      yearsToFetch.map(async (yr) => {
        const params = new URLSearchParams({
          year: String(yr),
          lat: String(city.lat),
          lon: String(city.lon),
          alt: String(city.alt || 0),
          tz: String(city.tz),
          ayanamsa: ayanamsha,
          lang: language,
          list_id: 'all',
        });
        const resp = await fetch(`${base}/festivals?${params.toString()}`);
        if (!resp.ok) return [];
        const data = await resp.json();
        return Array.isArray(data.festivals) ? data.festivals : [];
      })
    )
      .then((results) => {
        if (cancelled) return;
        const flat: DirectoryEntry[] = [];
        const seen = new Set<string>();
        for (const list of results) {
          for (const item of list) {
            const d = parseDDMMYYYY(item.date);
            if (!d) continue;
            const listId = String(item.list_id || 'common_festivals').toLowerCase();
            if (listId === 'private' || listId === 'common_yogas') continue;
            const tLower = String(item.type || '').toLowerCase();
            if (tLower === 'anadhyayana' || tLower === 'yoga') continue;
            // Key includes listId so every list retains ALL its events (crucial for per-list PDF/Excel exports)
            const dedup = `${item.date}|${listId}|${item.name}`;
            if (seen.has(dedup)) continue;
            seen.add(dedup);
            flat.push({
              key: dedup,
              dateStr: String(item.date || formatDDMMYYYY(d)),
              date: d,
              dateMs: d.getTime(),
              vaara: String(item.vaara || getWeekdayName(d)),
              samvatsara: String(item.samvatsara || ''),
              name: String(item.name || ''),
              type: String(item.type || 'Festival'),
              listId,
              listName: String(item.list_name || 'Festivals'),
              color: String(item.color || '#10b981'),
              masa: String(item.masa || ''),
              paksha: String(item.paksha || ''),
              tithi: String(item.tithi || ''),
              description: String(item.description || ''),
              undated: Boolean(item.undated),
              tithiLabel: String(item.tithi_label || ''),
            });
          }
        }
        flat.sort((a, b) => a.dateMs - b.dateMs);
        if (_dirEntriesCache.size > 10) _dirEntriesCache.clear();
        _dirEntriesCache.set(cacheKey, flat);
        setRawEntries(flat);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        const fallback: DirectoryEntry[] = [];
        const start = new Date(baseYear, 2, 1, 12, 0, 0);
        for (let i = 0; i < 400; i++) {
          const d = new Date(start.getTime() + i * 86400000);
          const p = calculatePanchanga(d, city, 'udaya', ayanamsha);
          for (const f of p.festivals) {
            const listId = f.type === 'Sankranti' ? 'common_sankrantis' : (f.type === 'Ekadashi' || f.type === 'Vrata') ? 'common_vratas' : 'common_festivals';
            fallback.push({
              key: `${p.dateStr}|${listId}|${f.name}`,
              dateStr: formatDDMMYYYY(d),
              date: d,
              dateMs: d.getTime(),
              vaara: getWeekdayName(d),
              samvatsara: '',
              name: f.name,
              type: f.type,
              listId,
              listName: f.type,
              color: f.color,
              masa: p.lunarMonth,
              paksha: p.tithi.paksha,
              tithi: p.tithi.name,
              description: f.description,
            });
          }
        }
        fallback.sort((a, b) => a.dateMs - b.dateMs);
        setRawEntries(fallback);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [baseYear, city, ayanamsha, language]);

  const toggleListFilter = (id: string) => {
    setSelectedLists((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Compute chronological window: either From Today (+365d) or Samvatsara (Ugadi of samvatsaraYear -> day before next Ugadi)
  const { windowedEntries, windowLabel, activeSamvatsaraName } = useMemo(() => {
    const todayNoon = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12, 0, 0).getTime();

    if (startMode === 'ugadi') {
      const isUgadiName = (name: string) => {
        const n = name.toLowerCase();
        return (
          n.includes('yugadi') ||
          n.includes('ugadi') ||
          n.includes('gudi padwa') ||
          n.includes('guḍī') ||
          n.includes('yugādi') ||
          name.includes('युगादि') ||
          name.includes('गुड़ी') ||
          name.includes('ಯುಗಾದಿ') ||
          name.includes('ಗುಡಿ')
        );
      };
      const ugadis = rawEntries.filter((e) => isUgadiName(e.name) && e.listId === 'common_festivals');
      const fallbackUgadis = ugadis.length > 0 ? ugadis : rawEntries.filter((e) => isUgadiName(e.name));
      const startUgadi = fallbackUgadis.find((u) => u.date.getFullYear() === samvatsaraYear) || fallbackUgadis[0];
      if (startUgadi) {
        const nextUgadi = fallbackUgadis.find((u) => u.dateMs > startUgadi.dateMs + 200 * 86400000);
        const endMs = nextUgadi ? nextUgadi.dateMs - 86400000 : startUgadi.dateMs + 365 * 86400000;
        const slice = rawEntries.filter((e) => e.dateMs >= startUgadi.dateMs && e.dateMs <= endMs);
        // Use midpoint of the Samvatsara slice so outgoing Samvatsara at sunrise on Ugadi day never leaks into the title
        const midEntry = slice[Math.floor(slice.length / 2)];
        const samvName = midEntry?.samvatsara || slice.find((s) => s.samvatsara)?.samvatsara || '';
        const span = `${samvatsaraYear}–${String(samvatsaraYear + 1).slice(-2)}`;
        return {
          windowedEntries: slice,
          windowLabel: samvName
            ? `${samvName} Samvatsara (${span})`
            : `Samvatsara from Ugadi (${formatDateFull(startUgadi.date)})`,
          activeSamvatsaraName: samvName,
        };
      }
    }

    const endMs = todayNoon + 365 * 86400000;
    const slice = rawEntries.filter((e) => e.dateMs >= todayNoon && e.dateMs <= endMs);
    const samvName = slice.find((s) => s.samvatsara)?.samvatsara || '';
    return {
      windowedEntries: slice,
      windowLabel: `Upcoming 12 Months from ${formatDateFull(currentDate)}`,
      activeSamvatsaraName: samvName,
    };
  }, [rawEntries, startMode, samvatsaraYear, currentDate]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return windowedEntries.filter((e) => {
      const matchesList = selectedLists.length === 0 || selectedLists.includes(e.listId);
      const matchesSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q) ||
        e.listName.toLowerCase().includes(q) ||
        e.masa.toLowerCase().includes(q) ||
        e.tithi.toLowerCase().includes(q) ||
        formatDateFull(e.date).toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q);
      return matchesList && matchesSearch;
    });
  }, [windowedEntries, selectedLists, searchQuery]);

  // Deduplicated view for UI display when All or multiple lists are shown (common list wins);
  // single-list view AND PDF/Excel exports always use `filtered` so every event in the list is included.
  const displayEntries = useMemo(() => {
    if (selectedLists.length === 1) return filtered;
    const ordered = [...filtered].sort((a, b) => {
      if (a.dateMs !== b.dateMs) return a.dateMs - b.dateMs;
      const aCommon = COMMON_LIST_IDS.has(a.listId) ? 0 : 1;
      const bCommon = COMMON_LIST_IDS.has(b.listId) ? 0 : 1;
      return aCommon - bCommon;
    });
    const seen = new Set<string>();
    const out: DirectoryEntry[] = [];
    for (const item of ordered) {
      const ck = `${item.dateStr}|${canonicalEventKey(item.name)}`;
      if (seen.has(ck)) continue;
      seen.add(ck);
      out.push(item);
    }
    return out;
  }, [filtered, selectedLists]);

  const selectedListTitle = useMemo(() => {
    if (selectedLists.length === 0) return 'All Lists';
    return selectedLists
      .map((id) => filterPills.find((p) => p.id === id)?.label || id)
      .join(', ');
  }, [selectedLists, filterPills]);

  // Fetch entries in the chosen exportLang when exporting PDF/CSV
  const loadEntriesForExport = async (targetLang: Language): Promise<DirectoryEntry[]> => {
    if (targetLang === language) return filtered;
    const base = getBackendBaseUrl();
    const yearsToFetch = [baseYear, baseYear + 1];
    try {
      const results = await Promise.all(
        yearsToFetch.map(async (yr) => {
          const params = new URLSearchParams({
            year: String(yr),
            lat: String(city.lat),
            lon: String(city.lon),
            alt: String(city.alt || 0),
            tz: String(city.tz),
            ayanamsa: ayanamsha,
            lang: targetLang,
            list_id: selectedLists.length > 0 ? selectedLists.join(',') : 'all',
          });
          const resp = await fetch(`${base}/festivals?${params.toString()}`);
          if (!resp.ok) return [];
          const data = await resp.json();
          return Array.isArray(data.festivals) ? data.festivals : [];
        })
      );
      const flat: DirectoryEntry[] = [];
      const seen = new Set<string>();
      for (const list of results) {
        for (const item of list) {
          const d = parseDDMMYYYY(item.date);
          if (!d) continue;
          const listId = String(item.list_id || 'common_festivals').toLowerCase();
          if (listId === 'private' || listId === 'common_yogas') continue;
          const dedup = `${item.date}|${listId}|${item.name}`;
          if (seen.has(dedup)) continue;
          seen.add(dedup);
          flat.push({
            key: dedup,
            dateStr: String(item.date || formatDDMMYYYY(d)),
            date: d,
            dateMs: d.getTime(),
            vaara: String(item.vaara || getWeekdayName(d)),
            samvatsara: String(item.samvatsara || ''),
            name: String(item.name || ''),
            type: String(item.type || 'Festival'),
            listId,
            listName: String(item.list_name || 'Festivals'),
            color: String(item.color || '#10b981'),
            masa: String(item.masa || ''),
            paksha: String(item.paksha || ''),
            tithi: String(item.tithi || ''),
            description: String(item.description || ''),
            undated: Boolean(item.undated),
            tithiLabel: String(item.tithi_label || ''),
          });
        }
      }
      flat.sort((a, b) => a.dateMs - b.dateMs);
      // Filter to exact same date range as currently viewed window
      const minMs = filtered.length > 0 ? filtered[0].dateMs : 0;
      const maxMs = filtered.length > 0 ? filtered[filtered.length - 1].dateMs : Infinity;
      const q = searchQuery.trim().toLowerCase();
      return flat.filter((e) => {
        if (e.dateMs < minMs || e.dateMs > maxMs) return false;
        if (selectedLists.length > 0 && !selectedLists.includes(e.listId)) return false;
        if (q && !`${e.name} ${e.masa} ${e.tithi} ${e.dateStr} ${e.description}`.toLowerCase().includes(q)) return false;
        return true;
      });
    } catch {
      return filtered.map((e) => ({
        ...e,
        masa: localizeAstroName(e.masa, targetLang),
        paksha: localizeAstroName(e.paksha, targetLang),
        tithi: localizeAstroName(e.tithi, targetLang),
        vaara: localizeAstroName(e.vaara, targetLang),
      }));
    }
  };

  // One-click Samvatsara PDF export (vector jsPDF for Latin scripts; crisp html2canvas Unicode rendering for Devanagari/Kannada)
  const handleExportPDF = async () => {
    if (filtered.length === 0) return;
    setExporting(true);
    try {
      const exportRows = await loadEntriesForExport(exportLang);
      if (exportRows.length === 0) return;
      const uiExp = getUiStrings(exportLang);
      let exportPills = filterPills;
      if (exportLang !== language) {
        try {
          const expPrefs = await fetchFestivalListPrefs(exportLang);
          const dyn = (expPrefs.available_lists || [])
            .filter((l) => l.id !== 'private' && l.id !== 'common_yogas')
            .map((l) => ({ id: l.id, label: l.name, color: l.color }));
          if (dyn.length > 0) exportPills = dyn;
        } catch {
          // Keep current pills if backend prefs lookup fails
        }
      }
      const allListsLabel =
        exportLang === 'kannada' ? 'ಎಲ್ಲಾ ಪಟ್ಟಿಗಳು'
        : exportLang === 'devanagari' ? 'सभी सूचियाँ'
        : exportLang === 'iast' ? 'Sarvāḥ Sūcyaḥ'
        : 'All Lists';
      const exportListTitle = selectedLists.length === 0
        ? allListsLabel
        : selectedLists
            .map((id) => exportPills.find((p) => p.id === id)?.label || id)
            .join(', ');
      const spanStr = `${samvatsaraYear}-${String(samvatsaraYear + 1).slice(-2)}`;
      const midExp = exportRows[Math.floor(exportRows.length / 2)];
      const samvName = midExp?.samvatsara || activeSamvatsaraName;
      const titleText = samvName
        ? `${samvName} — ${exportListTitle} (${spanStr})`
        : `${windowLabel} — ${exportListTitle}`;
      const slug = selectedListTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const fileName = `Kalayantra_${activeSamvatsaraName || 'Samvatsara'}_${spanStr}_${slug}_${exportLang}.pdf`;

      const locLabel = localizeCityName(city.name, exportLang);
      const ayanLabel = localizeAyanamshaName(ayanamsha, exportLang);
      const showAuthorCredit =
        selectedLists.includes('padukuli_bhat') ||
        selectedLists.includes('bijoor_saraf_pai') ||
        (selectedLists.length === 0 &&
          exportRows.some((r) => r.listId === 'padukuli_bhat' || r.listId === 'bijoor_saraf_pai'));
      const authorName =
        exportLang === 'kannada'
          ? 'ವರುಣ್ ವಿವೇಕ್ ಪೈ'
          : exportLang === 'devanagari'
            ? 'वरुण विवेक पै'
            : 'Varun Vivek Pai';
      const legendText =
        exportLang === 'kannada'
          ? 'ಸಂಕೇತಗಳು: * ಅಂತಿಮ ದಿನಾಂಕಕ್ಕೆ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
          : exportLang === 'devanagari'
            ? 'संकेत: * अंतिम तिथि हेतु पुरोहित से परामर्श करें।'
            : 'Legend: * Consult Purohit for final date.';

      const hasConsultPurohit = (desc: string): boolean => {
        const d = String(desc || '');
        return /consult\s+purohit\s+for\s+final\s+date/i.test(d)
          || d.includes('ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ')
          || d.includes('पुरोहित से परामर्श करें');
      };

      const hasAnyStar = exportRows.some((item) => Boolean(item.undated) || hasConsultPurohit(item.description));

      const formatCleanNote = (item: DirectoryEntry): string => {
        let note = (item.description || '')
          .replace(/^[^:]+:\s*Recurring lunar observance.*$/i, '')
          .replace(/^\d{4}-\d{2}:\s*\d{2}-\d{2}-\d{4}\s*\([A-Za-z]{3}\)\.?\s*/, '')
          .replace(/\(\s*\*?\s*consult\s+purohit\s+for\s+final\s+date\.?\s*\)/gi, '')
          .replace(/[;,]?\s*\*?\s*consult\s+purohit\s+for\s+final\s+date\.?/gi, '')
          .replace(/\(\s*\*?\s*ಅಂತಿಮ ದಿನಾಂಕಕ್ಕೆ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ\.?\s*\)/g, '')
          .replace(/[;,]?\s*\*?\s*ಅಂತಿಮ ದಿನಾಂಕಕ್ಕೆ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ\.?/g, '')
          .replace(/\(\s*\*?\s*अंतिम तिथि हेतु पुरोहित से परामर्श करें[।.]?\s*\)/g, '')
          .replace(/[;,]?\s*\*?\s*अंतिम तिथि हेतु पुरोहित से परामर्श करें[।.]?/g, '')
          .trim();
        return note || (selectedLists.length !== 1 ? item.listName : '');
      };

      const formatTithiCell = (item: DirectoryEntry, compactPaksha: boolean): string => {
        if (item.undated) {
          return item.tithiLabel || `${item.masa} Masa`.trim();
        }
        if (compactPaksha) {
          return `${item.masa} ${item.paksha ? item.paksha.slice(0, 3) + '. ' : ''}${item.tithi}`.trim();
        }
        return `${item.masa} ${item.paksha} ${item.tithi}`.trim();
      };

      // For Devanagari & Kannada, render HTML table with native system fonts via html2canvas -> jsPDF
      if (exportLang === 'devanagari' || exportLang === 'kannada') {
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const rowsPerPage = 23;
        const totalPages = Math.ceil(exportRows.length / rowsPerPage);

        for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
          const chunk = exportRows.slice(pageIdx * rowsPerPage, (pageIdx + 1) * rowsPerPage);
          const container = document.createElement('div');
          container.style.position = 'fixed';
          container.style.left = '-10000px';
          container.style.top = '0';
          container.style.width = '794px';
          container.style.padding = '28px';
          container.style.background = '#ffffff';
          container.style.color = '#0f172a';
          container.style.fontFamily = exportLang === 'kannada'
            ? '"Noto Sans Kannada", "Tunga", sans-serif'
            : '"Noto Sans Devanagari", "Mangal", sans-serif';

          const escHtml = (s: string) =>
            String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

          const rowsHtml = chunk.map((item, i) => {
            const isUndated = Boolean(item.undated);
            const hasConflictStar = isUndated || hasConsultPurohit(item.description);
            const dateCell = isUndated ? '' : item.dateStr;
            const tithiStr = formatTithiCell(item, false);
            const dayCell = isUndated ? '' : item.vaara;
            const cleanNote = formatCleanNote(item);
            const bg = i % 2 === 1 ? '#f8fafc' : '#ffffff';
            return `<tr>
              <td style="border:none;background:#ffffff;padding:5px 4px 5px 0;text-align:right;vertical-align:middle;font-weight:700;font-size:12px;color:#b45309;width:14px;">${hasConflictStar ? '*' : ''}</td>
              <td style="background:${bg};border:1px solid #cbd5e1;padding:5px 7px;white-space:nowrap;vertical-align:middle;font-size:11px;">${escHtml(dateCell)}</td>
              <td style="background:${bg};border:1px solid #cbd5e1;padding:5px 7px;vertical-align:middle;font-size:11px;">${escHtml(tithiStr)}</td>
              <td style="background:${bg};border:1px solid #cbd5e1;padding:5px 7px;white-space:nowrap;vertical-align:middle;font-size:11px;">${escHtml(dayCell)}</td>
              <td style="background:${bg};border:1px solid #cbd5e1;padding:5px 7px;vertical-align:middle;font-weight:600;font-size:11.5px;">${escHtml(item.name)}</td>
              <td style="background:${bg};border:1px solid #cbd5e1;padding:5px 7px;vertical-align:middle;font-size:10.5px;color:#475569;">${escHtml(cleanNote)}</td>
            </tr>`;
          }).join('');

          container.innerHTML = `
            ${pageIdx === 0 ? `
              <h1 style="margin:0 0 4px 14px;font-size:17px;font-weight:700;color:#1e293b;">${escHtml(titleText)}</h1>
              <div style="margin:0 0 12px 14px;font-size:11px;color:#64748b;">${escHtml(locLabel)} • ${escHtml(ayanLabel)} • ${exportRows.length} ${escHtml(uiExp.festivalsDir.observances)}</div>
            ` : ''}
            <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
              <thead>
                <tr>
                  <th style="border:none;background:transparent;width:14px;padding:0;"></th>
                  <th style="background:#1e293b;color:#ffffff;border:1px solid #1e293b;padding:6px 7px;text-align:left;vertical-align:middle;width:13%;font-size:11px;">${escHtml(uiExp.festivalsDir.colDate)}</th>
                  <th style="background:#1e293b;color:#ffffff;border:1px solid #1e293b;padding:6px 7px;text-align:left;vertical-align:middle;width:23%;font-size:11px;">${escHtml(uiExp.festivalsDir.colTithi)}</th>
                  <th style="background:#1e293b;color:#ffffff;border:1px solid #1e293b;padding:6px 7px;text-align:left;vertical-align:middle;width:13%;font-size:11px;">${escHtml(uiExp.festivalsDir.colDay)}</th>
                  <th style="background:#1e293b;color:#ffffff;border:1px solid #1e293b;padding:6px 7px;text-align:left;vertical-align:middle;width:31%;font-size:11px;">${escHtml(uiExp.festivalsDir.colEvent)}</th>
                  <th style="background:#1e293b;color:#ffffff;border:1px solid #1e293b;padding:6px 7px;text-align:left;vertical-align:middle;width:20%;font-size:11px;">${escHtml(uiExp.festivalsDir.colNotes)}</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
            <div style="margin-top:10px;margin-left:14px;padding-top:6px;border-top:1px solid #e2e8f0;font-size:10px;color:#64748b;">
              ${hasAnyStar ? `<div style="margin-bottom:6px;">
                <span style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:3px 8px;border-radius:4px;font-weight:700;display:inline-block;">${escHtml(legendText)}</span>
              </div>` : ''}
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span>${exportLang === 'kannada'
                  ? `${escHtml(uiExp.appName)} ದಿಂದ ರಚಿತವಾಗಿದೆ • ${pageIdx + 1} / ${totalPages}`
                  : exportLang === 'devanagari'
                    ? `${escHtml(uiExp.appName)} द्वारा निर्मित • ${pageIdx + 1} / ${totalPages}`
                    : `Generated by ${escHtml(uiExp.appName)} • ${pageIdx + 1} / ${totalPages}`}</span>
                ${showAuthorCredit ? `<span>${escHtml(authorName)}</span>` : ''}
              </div>
            </div>
          `;
          document.body.appendChild(container);
          try {
            const canvas = await html2canvas(container, { scale: 2, backgroundColor: '#ffffff' });
            const imgData = canvas.toDataURL('image/png');
            const maxW = pageW - 10;
            const maxH = pageH - 10;
            const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
            const imgW = canvas.width * ratio;
            const imgH = canvas.height * ratio;
            if (pageIdx > 0) doc.addPage();
            doc.addImage(imgData, 'PNG', 5, 5, imgW, imgH);
          } finally {
            document.body.removeChild(container);
          }
        }
        doc.save(fileName);
        return;
      }

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 12;
      const usableW = pageW - margin * 2;

      const cols = [
        { label: uiExp.festivalsDir.colDate, w: 23 },
        { label: uiExp.festivalsDir.colTithi, w: 40 },
        { label: uiExp.festivalsDir.colDay, w: 22 },
        { label: uiExp.festivalsDir.colEvent, w: 58 },
        { label: uiExp.festivalsDir.colNotes, w: usableW - (23 + 40 + 22 + 58) },
      ];

      let y = 14;
      const drawHeader = (isFirstPage: boolean) => {
        if (isFirstPage) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(13);
          doc.setTextColor(30, 41, 59);
          doc.text(titleText, margin, y);
          y += 5.5;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text(
            `Location: ${locLabel} (${city.lat.toFixed(2)}°N, ${city.lon.toFixed(2)}°E)  •  Ayanamsa: ${ayanLabel}  •  ${exportRows.length} ${uiExp.festivalsDir.observances}`,
            margin,
            y
          );
          y += 5;
        } else {
          y = 14;
        }

        doc.setFillColor(30, 41, 59);
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.rect(margin, y, usableW, 7, 'F');
        let x = margin;
        for (const col of cols) {
          doc.text(col.label, x + 2, y + 4.8);
          x += col.w;
        }
        y += 7;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
      };

      drawHeader(true);

      exportRows.forEach((item, idx) => {
        const isUndated = Boolean(item.undated);
        const hasConflictStar = isUndated || hasConsultPurohit(item.description);
        const dateCell = isUndated ? '' : item.dateStr;
        const tithiStr = formatTithiCell(item, true);
        const dayStr = isUndated
          ? ''
          : exportLang === 'en'
            ? getWeekdayName(item.date)
            : item.vaara.split(' ')[0];
        const cleanNote = formatCleanNote(item);

        const cells = [
          dateCell,
          tithiStr,
          dayStr,
          item.name,
          cleanNote,
        ];

        const wrapped = cells.map((txt, i) => doc.splitTextToSize(txt || '', cols[i].w - 3));
        const maxLines = Math.max(1, ...wrapped.map((w) => w.length));
        const rowH = Math.max(6.2, maxLines * 3.8 + 2.4);

        if (y + rowH > pageH - (hasAnyStar ? 18 : 12)) {
          doc.addPage();
          drawHeader(false);
        }

        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, usableW, rowH, 'F');
        }

        if (hasConflictStar) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(180, 83, 9);
          doc.text('*', margin - 3.5, y + 4.4);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(15, 23, 42);
        }

        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.2);
        let x = margin;
        for (let i = 0; i < cols.length; i++) {
          doc.rect(x, y, cols[i].w, rowH, 'S');
          doc.text(wrapped[i], x + 1.5, y + 4.2);
          x += cols[i].w;
        }
        y += rowH;
      });

      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        if (hasAnyStar) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          const legW = doc.getTextWidth(legendText) + 5;
          doc.setFillColor(254, 243, 199);
          doc.setDrawColor(245, 158, 11);
          doc.setLineWidth(0.25);
          doc.roundedRect(margin, pageH - 14, legW, 5.2, 1, 1, 'FD');
          doc.setTextColor(146, 64, 14);
          doc.text(legendText, margin + 2.5, pageH - 10.3);
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `Generated by ${uiExp.appName}  •  Page ${p} of ${totalPages}`,
          margin,
          pageH - 5.5
        );
        if (showAuthorCredit) {
          doc.text(authorName, pageW - margin, pageH - 5.5, { align: 'right' });
        }
      }

      doc.save(fileName);
    } finally {
      setExporting(false);
    }
  };

  // One-click Excel-compatible CSV export (UTF-8 BOM, supports English, IAST, Devanagari, Kannada)
  const handleExportCSV = async () => {
    if (filtered.length === 0) return;
    setExporting(true);
    try {
      const exportRows = await loadEntriesForExport(exportLang);
      if (exportRows.length === 0) return;
      const uiExp = getUiStrings(exportLang);
      const esc = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
      const header = [
        uiExp.festivalsDir.colDate,
        uiExp.controls.masa.replace(':', ''),
        uiExp.panchanga.paksha,
        uiExp.festivalsDir.colTithi,
        uiExp.festivalsDir.colDay,
        uiExp.festivalsDir.colEvent,
        'List',
        uiExp.festivalsDir.colNotes,
      ];
      const rows = exportRows.map((item) => {
        const cleanNote = (item.description || '')
          .replace(/^[^:]+:\s*Recurring lunar observance.*$/i, '')
          .replace(/^\d{4}-\d{2}:\s*\d{2}-\d{2}-\d{4}\s*\([A-Za-z]{3}\)\.?\s*/, '')
          .trim();
        return [
          item.undated ? '' : item.dateStr,
          item.undated ? (item.tithiLabel || item.masa) : item.masa,
          item.undated ? '' : item.paksha,
          item.undated ? '' : item.tithi,
          item.undated ? '' : (exportLang === 'en' ? getWeekdayName(item.date) : item.vaara),
          item.name,
          item.listName,
          cleanNote,
        ].map(esc).join(',');
      });
      const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const spanStr = `${samvatsaraYear}-${String(samvatsaraYear + 1).slice(-2)}`;
      const slug = selectedListTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      a.href = url;
      a.download = `Kalayantra_${activeSamvatsaraName || 'Samvatsara'}_${spanStr}_${slug}_${exportLang}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const samvatsaraYearOptions = Array.from({ length: 7 }, (_, i) => defaultSamvatsaraStart - 1 + i);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner with From Today / Samvatsara toggle & PDF/Excel Export */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-amber-500/20 text-amber-300 font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                {ui.festivalsDir.badge}
              </span>
              <span className="text-xs text-slate-400">{city.name}</span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-100">
              {windowLabel}
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              {ui.festivalsDir.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center bg-slate-950/80 border border-slate-700 rounded-xl p-1">
              <button
                onClick={() => setStartMode('today')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  startMode === 'today'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ui.festivalsDir.fromToday}
              </button>
              <button
                onClick={() => setStartMode('ugadi')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  startMode === 'ugadi'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ui.festivalsDir.samvatsaraUgadi}
              </button>
            </div>

            {startMode === 'ugadi' && (
              <select
                value={samvatsaraYear}
                onChange={(e) => setSamvatsaraYear(Number(e.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-amber-200 font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                title="Select Samvatsara Year"
              >
                {samvatsaraYearOptions.map((yr) => {
                  const sIdx = (((yr - 78) + 11) % 60 + 60) % 60;
                  const sName = localizeAstroName(SAMVATSARAS[sIdx], language);
                  return (
                    <option key={yr} value={yr} className="bg-slate-900">
                      {sName}
                    </option>
                  );
                })}
              </select>
            )}

            <select
              value={exportLang}
              onChange={(e) => setExportLang(e.target.value as Language)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-slate-200 font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
              title={ui.festivalsDir.exportLang}
            >
              <option value="en" className="bg-slate-900">PDF/CSV: English</option>
              <option value="iast" className="bg-slate-900">PDF/CSV: IAST</option>
              <option value="devanagari" className="bg-slate-900">PDF/CSV: देवनागरी</option>
              <option value="kannada" className="bg-slate-900">PDF/CSV: ಕನ್ನಡ</option>
            </select>

            <button
              onClick={handleExportPDF}
              disabled={loading || exporting || filtered.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              title="Download printable Samvatsara PDF of the selected list(s)"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{exporting ? '...' : ui.festivalsDir.samvatsaraPdf}</span>
            </button>

            <button
              onClick={handleExportCSV}
              disabled={loading || exporting || filtered.length === 0}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 disabled:opacity-40 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
              title="Download Excel-compatible CSV of the selected list(s)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{ui.festivalsDir.excelCsv}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Search & Multi-Select List Filter Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={ui.festivalsDir.searchPlaceholder}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedLists([])}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              selectedLists.length === 0
                ? 'bg-amber-600 text-white font-semibold'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            {selectedLists.length === 0 && <Check className="w-3 h-3" />}
            {ui.allLists}
          </button>

          {filterPills.map((pill) => {
            const active = selectedLists.includes(pill.id);
            return (
              <button
                key={pill.id}
                onClick={() => toggleListFilter(pill.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 border ${
                  active
                    ? 'bg-amber-600/90 text-white border-amber-400 font-semibold'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:text-white hover:border-slate-600'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: active ? '#fff' : (pill.color || '#f59e0b') }}
                />
                <span>{pill.label}</span>
                {active && <Check className="w-3 h-3" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Chronological List */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs flex items-center justify-center gap-2">
          <Clock className="w-4 h-4 animate-spin text-amber-400" />
          <span>Loading chronological festival calendar...</span>
        </div>
      ) : displayEntries.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          No festivals or observances match your selected list(s) and search.
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs text-slate-400 px-1 flex items-center justify-between">
            <span>
              Showing <strong className="text-slate-200">{displayEntries.length}</strong> observances ({selectedListTitle})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayEntries.map((item) => (
              <div
                key={item.key}
                className="bg-slate-900/90 border rounded-xl p-4 shadow-md flex flex-col justify-between gap-2"
                style={{ borderColor: `${item.color}40` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0 mt-1"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <h3 className="font-heading font-bold text-sm text-slate-100">
                        {item.name}
                      </h3>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.undated ? (item.tithiLabel || `${item.masa} Masa`) : `${item.masa} ${item.paksha} ${item.tithi}`} • {item.listName}
                      </div>
                    </div>
                  </div>
                  {!item.undated && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                      <Calendar className="w-3 h-3" />
                      {formatDateFull(item.date)}
                    </span>
                  )}
                </div>
                {item.description && (
                  <p className="text-xs text-slate-400 leading-relaxed pl-4">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
