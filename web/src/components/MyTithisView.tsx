import React, { useState, useEffect, useMemo } from 'react';
import {
  Bookmark,
  Plus,
  Trash2,
  Download,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { AyanamshaMode, CityInfo, Language } from '../types/kalayantra';
import { tr } from '../engine/i18n';
import { DEFAULT_CITY, MASAS, TITHI_NAMES } from '../engine/kosha';
import { formatDateFull, getSunMoonSidereal } from '../engine/astronomy';
import { getAmavasyantaMonthIndex, getTithiIndex } from '../engine/panchanga';
import {
  BackendObservance,
  deleteFestivalListItem,
  fetchFestivalListItems,
  fetchFestivalListPrefs,
  saveFestivalListItem,
} from '../engine/backendApi';

interface MyTithisViewProps {
  currentDate?: Date;
  city?: CityInfo;
  ayanamsha?: AyanamshaMode;
  language?: Language;
}

const MONTHS = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
  'Ashwina', 'Kartika', 'Margashirsha', 'Pushya', 'Magha', 'Phalguna',
];

const TITHIS = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Amavasya',
];

const FALLBACK_EDITABLE_LISTS = [
  { id: 'custom', label: 'My Custom Tithis', color: '#e91e63' },
  { id: 'family', label: 'Family Functions', color: '#14b8a6' },
  { id: 'partagali_math', label: 'Partagali Math', color: '#f59e0b' },
];

const MASA_ALIAS: Record<string, string> = {
  ashvina: 'ashwina',
  ashwin: 'ashwina',
  vaishakh: 'vaishakha',
  bhadrapad: 'bhadrapada',
  margashirsh: 'margashirsha',
  pausha: 'pushya',
  pousha: 'pushya',
  pushya: 'pushya',
};

const TITHI_ALIAS: Record<string, string> = {
  shashti: 'shashthi',
  shasti: 'shashthi',
  poornima: 'purnima',
};

// In-memory caches so switching lists or resolving Gregorian dates is instant (<15ms)
const _listItemsCache = new Map<string, BackendObservance[]>();
const _yearLookupCache = new Map<string, Map<string, Date>>();

function normalizeMasa(m: string): string {
  const s = String(m || '').trim().toLowerCase();
  return MASA_ALIAS[s] || s;
}

function normalizeTithi(t: string): string {
  const s = String(t || '').trim().toLowerCase();
  return TITHI_ALIAS[s] || s;
}

/**
 * Fast 366-day lightweight lunar-to-Gregorian lookup (uses only Sun/Moon sidereal
 * longitudes at ~6:30 AM local — no bisection searches — completes in ~10-15 ms).
 */
function getUpcomingLunarDateMap(refDate: Date, city: CityInfo, ayanamsha: AyanamshaMode): Map<string, Date> {
  const key = `${refDate.getFullYear()}-${refDate.getMonth()}-${refDate.getDate()}|${city.tz}|${ayanamsha}`;
  const cached = _yearLookupCache.get(key);
  if (cached) return cached;

  const map = new Map<string, Date>();
  const start = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate(), 6, 30, 0);
  for (let i = 0; i < 366; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const { sunLon, moonLon } = getSunMoonSidereal(d, ayanamsha);
    const tithiIdx = getTithiIndex(sunLon, moonLon);
    const tInfo = TITHI_NAMES[tithiIdx];
    const amaIdx = getAmavasyantaMonthIndex(d, city, ayanamsha);
    const amaMasa = normalizeMasa(MASAS[amaIdx].en);
    const purnIdx = tInfo.paksha === 'Krishna' ? (amaIdx + 1) % 12 : amaIdx;
    const purnMasa = normalizeMasa(MASAS[purnIdx].en);
    const paksha = tInfo.paksha.toLowerCase();
    const tName = normalizeTithi(tInfo.en);

    const kAma = `amavasyanta|${amaMasa}|${paksha}|${tName}`;
    if (!map.has(kAma)) map.set(kAma, d);

    const kPurn = `purnimanta|${purnMasa}|${paksha}|${tName}`;
    if (!map.has(kPurn)) map.set(kPurn, d);
  }

  if (_yearLookupCache.size > 12) _yearLookupCache.clear();
  _yearLookupCache.set(key, map);
  return map;
}

export const MyTithisView: React.FC<MyTithisViewProps> = ({
  currentDate = new Date(),
  city = DEFAULT_CITY,
  ayanamsha = 'raman',
  language = 'en',
}) => {
  const t = (s: string) => tr(s, language);
  const [editableLists, setEditableLists] = useState<{ id: string; label: string; color: string }[]>(FALLBACK_EDITABLE_LISTS);
  const [activeListId, setActiveListId] = useState<string>('custom');
  const [items, setItems] = useState<BackendObservance[]>(() => _listItemsCache.get('custom') || []);
  const [loading, setLoading] = useState<boolean>(!_listItemsCache.has('custom'));
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  useEffect(() => {
    fetchFestivalListPrefs(language).then((prefs) => {
      const ed = (prefs.available_lists || [])
        .filter((l) => l.editable && l.id !== 'private')
        .map((l) => ({ id: l.id, label: l.name, color: l.color || '#14b8a6' }));
      if (ed.length > 0) setEditableLists(ed);
    }).catch(() => {});
  }, [language]);

  // Form state
  const [name, setName] = useState('');
  const [month, setMonth] = useState('Chaitra');
  const [paksha, setPaksha] = useState<'Shukla' | 'Krishna'>('Shukla');
  const [tithi, setTithi] = useState('Pratipada');
  const [system, setSystem] = useState<'amavasyanta' | 'purnimanta'>('amavasyanta');
  const [yearStr, setYearStr] = useState('');
  const [notes, setNotes] = useState('');

  const loadItems = async (listId: string, forceRefresh = false) => {
    if (!forceRefresh && _listItemsCache.has(listId)) {
      setItems(_listItemsCache.get(listId)!);
      setLoading(false);
      return;
    }
    setLoading(true);
    const data = await fetchFestivalListItems(listId);
    _listItemsCache.set(listId, data);
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    loadItems(activeListId, false);
  }, [activeListId]);

  // Fast cached lookup for upcoming Gregorian date of each observance
  const lunarDateMap = useMemo(
    () => getUpcomingLunarDateMap(currentDate, city, ayanamsha),
    [currentDate, city, ayanamsha]
  );

  const resolveGregorianDate = (item: BackendObservance): Date | undefined => {
    const sys = (item.system || 'amavasyanta').toLowerCase();
    const k = `${sys}|${normalizeMasa(item.month)}|${String(item.paksha || 'shukla').toLowerCase()}|${normalizeTithi(item.tithi)}`;
    return lunarDateMap.get(k);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const saved = await saveFestivalListItem({
      list_id: activeListId,
      name: name.trim(),
      month,
      paksha,
      tithi,
      system,
      gregorian_year: yearStr.trim() ? parseInt(yearStr.trim(), 10) : null,
      notes: notes.trim(),
    });
    if (saved) {
      setName('');
      setYearStr('');
      setNotes('');
      setShowAddForm(false);
      await loadItems(activeListId, true);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await deleteFestivalListItem(activeListId, id);
    if (ok) {
      await loadItems(activeListId, true);
    }
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(items, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `kalayantra_${activeListId}_${new Date().toISOString().slice(0, 10)}.json`);
    a.click();
  };

  const activeListMeta = editableLists.find((l) => l.id === activeListId) || editableLists[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-amber-500/20 text-amber-300 font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" />
                Synced with Kalayantra Storage
              </span>
              <span className="text-xs text-slate-400">
                ~/.config/kalayantra/
              </span>
            </div>

            <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-100">
              {t('My Tithis')}
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Manage your personal lunar observances, family functions, and Math events with their upcoming Gregorian dates.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t('Add Tithi')}
            </button>
            <button
              onClick={() => loadItems(activeListId, true)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
              title={t('Refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleExportJson}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
              title={t('Export JSON')}
            >
              <Download className="w-4 h-4" />
              {t('Export JSON')}
            </button>
          </div>
        </div>

        {/* List Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-800/80">
          {editableLists.map((l) => {
            const active = activeListId === l.id;
            return (
              <button
                key={l.id}
                onClick={() => setActiveListId(l.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: l.color }} />
                <span>{l.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-5 shadow-xl space-y-4"
        >
          <div className="text-sm font-heading font-bold text-amber-200">
            Add Entry to {activeListMeta.label}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">{t('Event Name')}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Janmadin, Shraddha"
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">{t('Month')}</label>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Paksha</label>
              <select
                value={paksha}
                onChange={(e) => setPaksha(e.target.value as 'Shukla' | 'Krishna')}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                <option value="Shukla">Shukla</option>
                <option value="Krishna">Krishna</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Tithi</label>
              <select
                value={tithi}
                onChange={(e) => setTithi(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                {TITHIS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Month System</label>
              <select
                value={system}
                onChange={(e) => setSystem(e.target.value as 'amavasyanta' | 'purnimanta')}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                <option value="amavasyanta">Amavasyanta</option>
                <option value="purnimanta">Purnimanta</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Origin Year (optional)</label>
              <input
                type="number"
                value={yearStr}
                onChange={(e) => setYearStr(e.target.value)}
                placeholder="e.g. 2005"
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Notes (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional description or reminder notes"
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
            >
              Save Observance
            </button>
          </div>
        </form>
      )}

      {/* Stored Items Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">
          Loading {activeListMeta.label}...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
          <div className="text-sm font-semibold text-slate-300">
            No entries in {activeListMeta.label} yet
          </div>
          <p className="text-xs text-slate-500">
            Click &ldquo;Add Tithi&rdquo; above to add a recurring lunar observance.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const gregDate = resolveGregorianDate(item);
            return (
              <div
                key={item.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 rounded-xl p-4 flex flex-col justify-between gap-3 shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                        style={{ backgroundColor: activeListMeta.color }}
                      />
                      <h3 className="font-heading font-bold text-sm text-slate-100">
                        {item.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete observance"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {gregDate && (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-lg">
                      <Calendar className="w-3 h-3" />
                      <span>Next: {formatDateFull(gregDate)}</span>
                    </div>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/30 font-semibold">
                      {item.month === 'Pausha' ? 'Pushya' : item.month} {item.paksha} {item.tithi}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] uppercase">
                      {item.system || 'amavasyanta'}
                    </span>
                    {item.gregorian_year && (
                      <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 text-[10px] font-mono">
                        Est. {item.gregorian_year}
                      </span>
                    )}
                  </div>

                  {item.notes && (
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
