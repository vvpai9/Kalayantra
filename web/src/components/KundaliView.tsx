import React, { useState, useMemo, useEffect } from 'react';
import { 
  Compass, 
  Layers, 
  Save, 
  FolderOpen, 
  Trash2, 
  Sparkles, 
  AlertTriangle,
  Info,
  Calendar,
  Clock,
  MapPin,
  FileDown
} from 'lucide-react';
import { 
  AyanamshaMode, 
  ChartStyle, 
  CityInfo, 
  DivisionalChartId, 
  KundaliChartData,
  Language
} from '../types/kalayantra';
import { calculateKundali } from '../engine/kundali';
import { calculateShadbala, calculateBhavabala } from '../engine/shadbala';
import { calculateAshtakavarga } from '../engine/ashtakavarga';
import { RASHIS, NAKSHATRAS, GHATAKA_CHAKRA, GRAHAS, NATURAL_FRIENDS } from '../engine/kosha';
import { formatDateFull } from '../engine/astronomy';
import { downloadKundaliPDF } from '../engine/pdfExport';
import { pickLang, tr } from '../engine/i18n';
import { DatePickerField } from './DatePickerField';
import { DashaView } from './DashaView';
import { GocharaView } from './GocharaView';

interface KundaliViewProps {
  currentDate: Date;
  selectedCity: CityInfo;
  ayanamsha: AyanamshaMode;
  language?: Language;
}

interface SavedProfile {
  id: string;
  name: string;
  birthDateIso: string;
  cityName: string;
  lat: number;
  lon: number;
  tz: number;
  alt: number;
}

export const KundaliView: React.FC<KundaliViewProps> = ({
  currentDate,
  selectedCity,
  ayanamsha,
  language = 'en',
}) => {
  const t = (s: string) => tr(s, language);
  const [chartStyle, setChartStyle] = useState<ChartStyle>('north');
  const [selectedVarga, setSelectedVarga] = useState<DivisionalChartId>('D1');
  const [d1LagnaMode, setD1LagnaMode] = useState<'lagna' | 'chandra' | 'shukra' | 'surya'>('lagna');
  const [subSection, setSubSection] = useState<'charts' | 'shadbala' | 'ashtakavarga' | 'dasha' | 'gochara'>('charts');
  const [birthDateTime, setBirthDateTime] = useState<Date>(currentDate);
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>([]);
  const [profileNameInput, setProfileNameInput] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Sync with prop when prop date changes unless explicitly detached
  useEffect(() => {
    setBirthDateTime(currentDate);
  }, [currentDate]);

  // Load saved profiles from localStorage
  useEffect(() => {
    try {
      const data = localStorage.getItem('kalayantra_saved_kundalis');
      if (data) {
        setSavedProfiles(JSON.parse(data));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleSaveProfile = () => {
    if (!profileNameInput.trim()) return;
    const newProfile: SavedProfile = {
      id: Date.now().toString(),
      name: profileNameInput.trim(),
      birthDateIso: birthDateTime.toISOString(),
      cityName: selectedCity.name,
      lat: selectedCity.lat,
      lon: selectedCity.lon,
      tz: selectedCity.tz,
      alt: selectedCity.alt,
    };
    const updated = [...savedProfiles, newProfile];
    setSavedProfiles(updated);
    try {
      localStorage.setItem('kalayantra_saved_kundalis', JSON.stringify(updated));
    } catch (e) {}
    setProfileNameInput('');
    setShowSaveModal(false);
  };

  const handleLoadProfile = (prof: SavedProfile) => {
    setBirthDateTime(new Date(prof.birthDateIso));
  };

  const handleDeleteProfile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedProfiles.filter(p => p.id !== id);
    setSavedProfiles(updated);
    try {
      localStorage.setItem('kalayantra_saved_kundalis', JSON.stringify(updated));
    } catch (e) {}
  };

  const chartData: KundaliChartData = useMemo(() => {
    return calculateKundali(birthDateTime, selectedCity, selectedVarga, ayanamsha);
  }, [birthDateTime, selectedCity, selectedVarga, ayanamsha]);

  // Get D1 Moon Rashi for Ghataka Chakra (always natal D1, never changes with divisional charts)
  const d1ChartData: KundaliChartData = useMemo(() => {
    return selectedVarga === 'D1' ? chartData : calculateKundali(birthDateTime, selectedCity, 'D1', ayanamsha);
  }, [selectedVarga, chartData, birthDateTime, selectedCity, ayanamsha]);

  const shadbalaList = useMemo(
    () => calculateShadbala(d1ChartData, birthDateTime, selectedCity, ayanamsha),
    [d1ChartData, birthDateTime, selectedCity, ayanamsha]
  );
  const bhavabalaList = useMemo(() => calculateBhavabala(d1ChartData, shadbalaList), [d1ChartData, shadbalaList]);

  const moonGraha = d1ChartData.grahas.find(g => g.id === 1);
  const sunGraha = d1ChartData.grahas.find(g => g.id === 0);
  const venusGraha = d1ChartData.grahas.find(g => g.id === 5);
  const moonRashi = moonGraha ? Math.floor(moonGraha.longitude / 30) : 0;
  const moonNakshatraIdx = moonGraha ? moonGraha.nakshatraIdx : 0;
  const d1LagnaRashi = Math.floor(d1ChartData.lagnaLongitude / 30);
  const ghataka = GHATAKA_CHAKRA[moonRashi] || GHATAKA_CHAKRA[0];

  // Effective Lagna for D1 Reference Mode (Lagna / Chandra / Shukra / Surya)
  const effectiveLagnaRashi = useMemo(() => {
    if (selectedVarga !== 'D1' || d1LagnaMode === 'lagna') return chartData.lagnaRashiIdx;
    if (d1LagnaMode === 'chandra' && moonGraha) return moonGraha.rashiIdx;
    if (d1LagnaMode === 'shukra' && venusGraha) return venusGraha.rashiIdx;
    if (d1LagnaMode === 'surya' && sunGraha) return sunGraha.rashiIdx;
    return chartData.lagnaRashiIdx;
  }, [selectedVarga, d1LagnaMode, chartData, moonGraha, venusGraha, sunGraha]);

  const effectiveLagnaLon = useMemo(() => {
    if (selectedVarga !== 'D1' || d1LagnaMode === 'lagna') return chartData.lagnaLongitude;
    if (d1LagnaMode === 'chandra' && moonGraha) return moonGraha.longitude;
    if (d1LagnaMode === 'shukra' && venusGraha) return venusGraha.longitude;
    if (d1LagnaMode === 'surya' && sunGraha) return sunGraha.longitude;
    return chartData.lagnaLongitude;
  }, [selectedVarga, d1LagnaMode, chartData, moonGraha, venusGraha, sunGraha]);

  const effectiveLagnaLabel =
    selectedVarga !== 'D1' || d1LagnaMode === 'lagna' ? 'Lagna' :
    d1LagnaMode === 'chandra' ? 'Chandra Lagna' :
    d1LagnaMode === 'shukra' ? 'Shukra Lagna' : 'Surya Lagna';

  // Combine Navagrahas + Outer Planets (Uranus, Neptune, Pluto) with Bhava relative to effectiveLagnaRashi
  const allChartBodies = useMemo(() => {
    const outerAsChartBodies = (chartData.outerPlanets || []).map((p, i) => ({
      id: 100 + i,
      name: p.name,
      glyph: p.glyph,
      longitude: p.longitude,
      rashiIdx: p.rashiIdx,
      bhava: ((p.rashiIdx - effectiveLagnaRashi + 12) % 12) + 1,
      isRetrograde: p.isRetrograde,
      isCombust: false,
      isOuter: true,
    }));
    return [
      ...chartData.grahas.map((g) => ({
        ...g,
        bhava: ((g.rashiIdx - effectiveLagnaRashi + 12) % 12) + 1,
        isOuter: false,
      })),
      ...outerAsChartBodies,
    ];
  }, [chartData, effectiveLagnaRashi]);

  const vargaOptions: { id: DivisionalChartId; label: string }[] = [
    { id: 'D1', label: 'D1 — Rāśi' },
    { id: 'D9', label: 'D9 — Navāṃśa' },
    { id: 'D10', label: 'D10 — Daśāṃśa' },
    { id: 'D7', label: 'D7 — Saptāṃśa' },
    { id: 'D2', label: 'D2 — Horā' },
    { id: 'D3', label: 'D3 — Drekkāṇa' },
    { id: 'D4', label: 'D4 — Caturthāṃśa' },
    { id: 'D12', label: 'D12 — Dvādaśāṃśa' },
    { id: 'D16', label: 'D16 — Ṣoḍaśāṃśa' },
    { id: 'D20', label: 'D20 — Viṃśāṃśa' },
    { id: 'D24', label: 'D24 — Caturviṃśāṃśa' },
    { id: 'D27', label: 'D27 — Saptaviṃśāṃśa' },
    { id: 'D30', label: 'D30 — Triṃśāṃśa' },
    { id: 'D60', label: 'D60 — Ṣaṣṭyāṃśa' },
  ];

  // Helper: map bhava number 1..12 to list of grahas + outer planets
  const getGrahasInBhava = (bhavaNum: number) => {
    return allChartBodies.filter(g => g.bhava === bhavaNum);
  };

  // Helper: get Rashi index for Bhava (1..12)
  const getRashiForBhava = (bhavaNum: number) => {
    return (effectiveLagnaRashi + (bhavaNum - 1)) % 12;
  };

  // Full Indian Jyotish planet name (Surya, Chandra, Mangala, Budha, Guru, Shukra, Shani, Rahu, Ketu)
  const getGrahaFullName = (g: { name: string; isRetrograde?: boolean; isCombust?: boolean }) => {
    let s = g.name;
    if (g.isRetrograde) s += ' (R)';
    if (g.isCombust) s += ' (C)';
    return s;
  };

  const getGrahaAbbr = (g: { id: number; name: string }) => {
    const map: Record<number, string> = {
      0: 'Su', 1: 'Ch', 2: 'Ma', 3: 'Bu', 4: 'Gu', 5: 'Sk', 6: 'Sa', 7: 'Ra', 8: 'Ke', 12: 'Md'
    };
    return map[g.id] || g.name.slice(0, 2);
  };

  // Birth Time & Date Handlers
  const hours = birthDateTime.getHours();
  const minutes = birthDateTime.getMinutes();
  const seconds = birthDateTime.getSeconds();

  const yyyy = birthDateTime.getFullYear();
  const mm = (birthDateTime.getMonth() + 1).toString().padStart(2, '0');
  const dd = birthDateTime.getDate().toString().padStart(2, '0');
  const dateInputVal = `${yyyy}-${mm}-${dd}`;

  const updateBirthTime = (newH: number, newM: number, newS: number) => {
    const d = new Date(birthDateTime);
    d.setHours(newH, newM, newS);
    setBirthDateTime(d);
  };

  const updateBirthDate = (isoStr: string) => {
    if (!isoStr) return;
    const [y, m, d] = isoStr.split('-').map(Number);
    const next = new Date(birthDateTime);
    next.setFullYear(y, m - 1, d);
    setBirthDateTime(next);
  };

  const stepMinutes = (delta: number) => {
    setBirthDateTime(new Date(birthDateTime.getTime() + delta * 60000));
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation: Charts & Ephemeris | Vimshottari Dasha | Gochara (Transits) */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2 shadow-md">
        <button
          onClick={() => setSubSection('charts')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            subSection === 'charts'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-amber-200'
          }`}
        >
          {t('Kundali & Vargas')}
        </button>
        <button
          onClick={() => setSubSection('shadbala')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            subSection === 'shadbala'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-amber-200'
          }`}
        >
          {t('Shadbala')} &amp; {t('Bhavabala')}
        </button>
        <button
          onClick={() => setSubSection('ashtakavarga')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            subSection === 'ashtakavarga'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-amber-200'
          }`}
        >
          {t('Ashtakavarga')}
        </button>
        <button
          onClick={() => setSubSection('dasha')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            subSection === 'dasha'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-amber-200'
          }`}
        >
          {t('Vimshottari Dasha')}
        </button>
        <button
          onClick={() => setSubSection('gochara')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            subSection === 'gochara'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-amber-200'
          }`}
        >
          {t('Gochara (Transits)')}
        </button>
        <button
          onClick={() =>
            downloadKundaliPDF({
              chartData,
              birthDateTime,
              city: selectedCity,
              ayanamsha,
              chartStyle,
              varga: selectedVarga,
            })
          }
          className="ml-auto px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/40 transition-all cursor-pointer flex items-center gap-1.5"
        >
          <FileDown className="w-3.5 h-3.5" />
          Download PDF
        </button>
      </div>

      {subSection === 'ashtakavarga' && (() => {
        const av = calculateAshtakavarga(d1ChartData);
        return (
          <div className="space-y-6">
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div>
                  <h3 className="font-heading font-bold text-base text-amber-200">
                    Sarvashtakavarga (SAV) — 12-Rashi House Strength
                  </h3>
                  <p className="text-xs text-slate-400">
                    Classical Parashara bindus across 12 signs (Total = {av.savTotal}). 30+ Strong · 25–29 Average · &lt;25 Weak.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {av.rashiSummaries.map((r) => (
                  <div
                    key={r.rashiIdx}
                    className={`rounded-xl p-3 border text-xs ${
                      r.strength === 'Strong'
                        ? 'bg-emerald-950/25 border-emerald-500/40'
                        : r.strength === 'Average'
                          ? 'bg-amber-950/20 border-amber-500/30'
                          : 'bg-rose-950/20 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between text-slate-400 text-[10px]">
                      <span>H{r.bhava}</span>
                      <span>{r.strength}</span>
                    </div>
                    <div className="font-semibold text-slate-100 mt-0.5">{r.rashiName}</div>
                    <div className={`text-lg font-bold font-mono mt-1 ${
                      r.strength === 'Strong' ? 'text-emerald-300' : r.strength === 'Average' ? 'text-amber-300' : 'text-rose-300'
                    }`}>
                      {r.sav}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4 overflow-x-auto">
              <h3 className="font-heading font-bold text-base text-amber-200">
                Bhinnashtakavarga (BAV) — Planet-wise Bindus by Rashi
              </h3>
              <table className="w-full text-xs border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-950/80 text-amber-300 border-b border-slate-700">
                    <th className="text-left py-2 px-2">Graha</th>
                    {RASHIS.map((r, idx) => (
                      <th key={idx} className="text-center py-2 px-1.5">{r.en.slice(0, 3)}</th>
                    ))}
                    <th className="text-right py-2 px-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {av.bav.map((row) => (
                    <tr key={row.grahaId} className="border-b border-slate-800/70 hover:bg-slate-800/30">
                      <td className="py-2 px-2 font-semibold text-slate-200">{row.name}</td>
                      {row.bindusByRashi.map((b, i) => (
                        <td
                          key={i}
                          className={`text-center py-2 px-1.5 font-mono ${
                            b >= 5 ? 'text-emerald-300 font-semibold' : b <= 2 ? 'text-rose-400' : 'text-slate-300'
                          }`}
                        >
                          {b}
                        </td>
                      ))}
                      <td className="text-right py-2 px-2 font-mono font-bold text-amber-300">{row.total}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-950/60 font-bold text-amber-200">
                    <td className="py-2 px-2">SAV Total</td>
                    {av.savByRashi.map((s, i) => (
                      <td key={i} className="text-center py-2 px-1.5 font-mono">{s}</td>
                    ))}
                    <td className="text-right py-2 px-2 font-mono">{av.savTotal}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {subSection === 'shadbala' && (
        <div className="space-y-6">
          {/* 1. Shadbala Graph + Table */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div>
                <h3 className="font-heading font-bold text-base text-amber-200">
                  Shadbala — 6-Fold Planetary Strength (Ranked by Ratio)
                </h3>
                <p className="text-xs text-slate-400">
                  Bars are Rupas (1 Rupa = 60 Virupas); the vertical gold line across each bar marks the minimum required for that graha.
                </p>
              </div>
            </div>

            {/* Shadbala Horizontal Bar Graph */}
            {(() => {
              const maxScale = Math.max(8.5, ...shadbalaList.map((s) => Math.max(s.rupas, s.requiredRupas))) * 1.08;
              const grahaBarColor: Record<number, { bar: string; text: string }> = {
                0: { bar: 'bg-orange-500', text: 'text-orange-400' },
                1: { bar: 'bg-slate-400', text: 'text-slate-300' },
                2: { bar: 'bg-rose-500', text: 'text-rose-400' },
                3: { bar: 'bg-emerald-500', text: 'text-emerald-400' },
                4: { bar: 'bg-amber-400', text: 'text-amber-300' },
                5: { bar: 'bg-pink-600', text: 'text-pink-400' },
                6: { bar: 'bg-indigo-500', text: 'text-indigo-400' },
              };
              return (
                <div className="space-y-2.5 bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                  {shadbalaList.map((s) => {
                    const colors = grahaBarColor[s.grahaId] || { bar: 'bg-amber-500', text: 'text-amber-300' };
                    const barPct = Math.min(100, Math.max(2, (s.rupas / maxScale) * 100));
                    const minPct = Math.min(99, Math.max(1, (s.requiredRupas / maxScale) * 100));
                    return (
                      <div key={s.grahaId} className="grid grid-cols-12 items-center gap-3 text-xs">
                        <div className={`col-span-3 sm:col-span-2 font-semibold ${colors.text}`}>
                          {s.name}
                        </div>
                        <div className="col-span-7 sm:col-span-9 relative h-5 bg-slate-900 rounded-md overflow-visible border border-slate-800/80">
                          <div
                            className={`${colors.bar} h-full rounded-md transition-all duration-300`}
                            style={{ width: `${barPct}%` }}
                          />
                          {/* Minimum required threshold line */}
                          <div
                            className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-amber-300 shadow-[0_0_6px_rgba(251,191,36,0.9)]"
                            style={{ left: `${minPct}%` }}
                            title={`Minimum required: ${s.requiredRupas} Rupas`}
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1 text-right font-mono font-bold text-amber-200">
                          {s.rupas.toFixed(1)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* Shadbala Detailed Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[820px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-2 px-2">Graha</th>
                    <th className="py-2 px-2">Sthana</th>
                    <th className="py-2 px-2">Dig</th>
                    <th className="py-2 px-2">Kala</th>
                    <th className="py-2 px-2">Cheshta</th>
                    <th className="py-2 px-2">Naisargika</th>
                    <th className="py-2 px-2">Drik</th>
                    <th className="py-2 px-2">Rupa</th>
                    <th className="py-2 px-2">Min</th>
                    <th className="py-2 px-2">Ratio</th>
                    <th className="py-2 px-2">Ishta</th>
                    <th className="py-2 px-2">Kashta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {shadbalaList.map((s) => (
                    <tr key={s.grahaId} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-2 font-semibold text-slate-100">{s.name}</td>
                      <td
                        className="py-2.5 px-2 font-mono text-slate-300 underline decoration-dotted decoration-slate-600 cursor-help"
                        title={`Uchcha: ${s.sthanaBreakdown.uchcha} | Saptavargaja: ${s.sthanaBreakdown.saptavargaja} | Ojayugma: ${s.sthanaBreakdown.ojayugma} | Kendradi: ${s.sthanaBreakdown.kendradi} | Drekkana: ${s.sthanaBreakdown.drekkana}`}
                      >
                        {Math.round(s.sthana)}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-slate-300">{Math.round(s.dig)}</td>
                      <td
                        className="py-2.5 px-2 font-mono text-slate-300 underline decoration-dotted decoration-slate-600 cursor-help"
                        title={`Nathonnata: ${s.kalaBreakdown.nathonnata} | Paksha: ${s.kalaBreakdown.paksha} | Tribhaga: ${s.kalaBreakdown.tribhaga} | Abda: ${s.kalaBreakdown.abda} | Masa: ${s.kalaBreakdown.masa} | Vara: ${s.kalaBreakdown.vara} | Hora: ${s.kalaBreakdown.hora} | Ayana: ${s.kalaBreakdown.ayana}`}
                      >
                        {Math.round(s.kala)}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-slate-300">{Math.round(s.cheshta)}</td>
                      <td className="py-2.5 px-2 font-mono text-slate-300">{Math.round(s.naisargika)}</td>
                      <td className="py-2.5 px-2 font-mono text-slate-300">{Math.round(s.drik)}</td>
                      <td className="py-2.5 px-2 font-mono font-bold text-amber-300">{s.rupas.toFixed(1)}</td>
                      <td className="py-2.5 px-2 font-mono text-slate-400">{s.requiredRupas.toFixed(1)}</td>
                      <td className={`py-2.5 px-2 font-mono font-bold ${s.isStrong ? 'text-amber-200' : 'text-slate-400'}`}>
                        {s.ratio.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-emerald-400 font-semibold">{s.ishta}</td>
                      <td className="py-2.5 px-2 font-mono text-rose-400 font-semibold">{s.kashta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Bhavabala Vertical Column Graph + Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div>
                <h3 className="font-heading font-bold text-base text-amber-200">
                  Bhavabala — 12-House Strength (BPHS Ch. 27)
                </h3>
                <p className="text-xs text-slate-400">
                  Each house&apos;s strength in Virupas &amp; Rupas: Lord&apos;s Shadbala + Bhava Digbala + Parashari Bhava Drishti. Top 3 houses highlighted in gold.
                </p>
              </div>
            </div>

            {/* Bhavabala Vertical Bar Chart (Houses 1..12) */}
            {(() => {
              const maxR = Math.max(9.5, ...bhavabalaList.map((b) => b.rupas));
              return (
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 pt-6">
                  <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end h-44">
                    {bhavabalaList.map((b) => {
                      const heightPct = Math.max(12, Math.round((b.rupas / maxR) * 100));
                      const isTop3 = b.rank <= 3;
                      return (
                        <div key={b.bhava} className="flex flex-col items-center justify-end h-full gap-1">
                          <span className={`text-[10px] font-mono font-bold ${isTop3 ? 'text-amber-300' : 'text-slate-400'}`}>
                            {b.rupas.toFixed(1)}
                          </span>
                          <div className="w-full flex items-end justify-center flex-1">
                            <div
                              className={`w-full max-w-[34px] rounded-t-md transition-all duration-300 ${
                                isTop3
                                  ? 'bg-gradient-to-t from-amber-500 to-yellow-300 shadow-[0_0_10px_rgba(251,191,36,0.35)]'
                                  : 'bg-amber-700/60 hover:bg-amber-600/70'
                              }`}
                              style={{ height: `${heightPct}%` }}
                              title={`House ${b.bhava} (${b.rashiName}, Lord ${b.lordName}): ${b.rupas.toFixed(2)} Rupas (Rank #${b.rank})`}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-slate-300">{b.bhava}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Bhavabala Detailed Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-2 px-2">House</th>
                    <th className="py-2 px-2">Rashi</th>
                    <th className="py-2 px-2">Lord</th>
                    <th className="py-2 px-2">Shadbala</th>
                    <th className="py-2 px-2">Dig</th>
                    <th className="py-2 px-2">Drishti</th>
                    <th className="py-2 px-2">Rupa</th>
                    <th className="py-2 px-2">Rank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {bhavabalaList.map((b) => (
                    <tr key={b.bhava} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-2 font-semibold text-amber-200">{b.bhava}</td>
                      <td className="py-2.5 px-2 text-slate-200">{b.rashiName}</td>
                      <td className="py-2.5 px-2 font-medium text-slate-300">{b.lordName}</td>
                      <td className="py-2.5 px-2 font-mono text-amber-200">{Math.round(b.bhavadhipati)}</td>
                      <td className="py-2.5 px-2 font-mono text-slate-300">{Math.round(b.dig)}</td>
                      <td className="py-2.5 px-2 font-mono text-slate-300">{Math.round(b.drishti)}</td>
                      <td className="py-2.5 px-2 font-mono font-bold text-amber-300">{b.rupas.toFixed(1)}</td>
                      <td className="py-2.5 px-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          b.rank <= 3
                            ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                            : b.rank <= 8
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-900 text-slate-500'
                        }`}>
                          #{b.rank}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subSection === 'dasha' && (
        <DashaView
          birthDate={birthDateTime}
          moonLongitude={moonGraha ? moonGraha.longitude : 0}
          currentDate={currentDate}
          selectedCity={selectedCity}
          ayanamsha={ayanamsha}
        />
      )}

      {subSection === 'gochara' && (
        <GocharaView
          currentDate={currentDate}
          selectedCity={selectedCity}
          ayanamsha={ayanamsha}
          natalMoonRashi={moonRashi}
          natalLagnaRashi={d1LagnaRashi}
          natalMoonNakshatra={moonNakshatraIdx}
        />
      )}

      {subSection === 'charts' && (
      <>
      {/* Birth Date & Exact Birth Time Configuration Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-amber-500/30 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Left: Birth Jātaka Heading */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-sm text-slate-100">
                  Birth Date & Precise Time (जन्म-समय)
                </h3>
                <span className="text-[10px] text-amber-300 font-mono bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {selectedCity.name} (TZ: +{selectedCity.tz})
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Adjust exact hour, minute, and second of birth to calibrate precise Lagna (Ascendant) and all 12 Bhavas.
              </p>
            </div>
          </div>

          {/* Right: Date & Time Pickers & Stepper Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Input */}
            <div className="flex items-center bg-slate-950/90 border border-slate-700/80 px-3 py-1.5 rounded-xl">
              <DatePickerField
                date={birthDateTime}
                onChange={(val) => updateBirthDate(val)}
                title="Select Birth Date"
              />
            </div>

            {/* Time (HH:MM:SS) Inputs */}
            <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-700/80 px-3 py-1.5 rounded-xl">
              <Clock className="w-4 h-4 text-amber-400 mr-1" />
              <div className="flex items-center font-mono text-xs font-bold text-slate-200">
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={hours.toString().padStart(2, '0')}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    updateBirthTime(isNaN(val) ? 0 : Math.min(23, Math.max(0, val)), minutes, seconds);
                  }}
                  className="w-7 bg-transparent text-center focus:bg-slate-800 rounded focus:outline-none text-amber-200"
                  title="Birth Hour (00-23)"
                />
                <span className="text-slate-500">:</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={minutes.toString().padStart(2, '0')}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    updateBirthTime(hours, isNaN(val) ? 0 : Math.min(59, Math.max(0, val)), seconds);
                  }}
                  className="w-7 bg-transparent text-center focus:bg-slate-800 rounded focus:outline-none text-amber-200"
                  title="Birth Minute (00-59)"
                />
                <span className="text-slate-500">:</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={seconds.toString().padStart(2, '0')}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    updateBirthTime(hours, minutes, isNaN(val) ? 0 : Math.min(59, Math.max(0, val)));
                  }}
                  className="w-7 bg-transparent text-center focus:bg-slate-800 rounded focus:outline-none text-slate-400"
                  title="Birth Second (00-59)"
                />
              </div>
            </div>

            {/* Steppers & Presets */}
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => stepMinutes(-60)}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
                title="Back 1 hour"
              >
                -1h
              </button>
              <button
                type="button"
                onClick={() => stepMinutes(-10)}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
                title="Back 10 minutes"
              >
                -10m
              </button>
              <button
                type="button"
                onClick={() => stepMinutes(10)}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
                title="Forward 10 minutes"
              >
                +10m
              </button>
              <button
                type="button"
                onClick={() => stepMinutes(60)}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
                title="Forward 1 hour"
              >
                +1h
              </button>
              <button
                type="button"
                onClick={() => setBirthDateTime(new Date())}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors font-semibold text-[11px]"
                title="Reset to current live time"
              >
                Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Header Toolbar: Chart Style, Varga Selector, Profile Management */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Left: Varga Select + D1 Reference Lagna Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold text-slate-300">Varga:</span>
          <select
            value={selectedVarga}
            onChange={(e) => setSelectedVarga(e.target.value as DivisionalChartId)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-200 font-semibold focus:outline-none focus:border-amber-500"
          >
            {vargaOptions.map(v => (
              <option key={v.id} value={v.id} className="bg-slate-900 text-slate-100">
                {v.label}
              </option>
            ))}
          </select>

          {selectedVarga === 'D1' && (
            <select
              value={d1LagnaMode}
              onChange={(e) => setD1LagnaMode(e.target.value as 'lagna' | 'chandra' | 'shukra' | 'surya')}
              className="bg-slate-800 border border-amber-500/40 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
              title="Reference Lagna for D1 Chart"
            >
              <option value="lagna" className="bg-slate-900 text-slate-100">{t('Lagna')}</option>
              <option value="chandra" className="bg-slate-900 text-slate-100">{t('Chandra Lagna')}</option>
              <option value="shukra" className="bg-slate-900 text-slate-100">{t('Shukra Lagna')}</option>
              <option value="surya" className="bg-slate-900 text-slate-100">{t('Surya Lagna')}</option>
            </select>
          )}
        </div>

        {/* Center: Chart Style (North, South, East, Rashi Chakra) */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-800/80 border border-slate-700 rounded-lg p-0.5 text-xs">
          <button
            onClick={() => setChartStyle('north')}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              chartStyle === 'north' 
                ? 'bg-amber-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('North Indian')}
          </button>
          <button
            onClick={() => setChartStyle('south')}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              chartStyle === 'south' 
                ? 'bg-amber-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('South Indian')}
          </button>
          <button
            onClick={() => setChartStyle('east')}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              chartStyle === 'east' 
                ? 'bg-amber-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('East Indian')}
          </button>
          <button
            onClick={() => setChartStyle('chakra')}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              chartStyle === 'chakra' 
                ? 'bg-amber-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('Rashi Chakra')}
          </button>
        </div>

        {/* Right: Saved Profiles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSaveModal(true)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            {t('Save')} {t('Kundali & Vargas')}
          </button>

          {savedProfiles.length > 0 && (
            <div className="relative group">
              <button className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">
                <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
                Load ({savedProfiles.length})
              </button>
              <div className="absolute right-0 top-full mt-1 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1 hidden group-hover:block z-50">
                {savedProfiles.map(p => (
                  <div
                    key={p.id}
                    onClick={() => handleLoadProfile(p)}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-amber-200">{p.name}</div>
                      <div className="text-[10px] text-slate-400">{p.cityName}</div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteProfile(p.id, e)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Delete profile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Chart Visual Surface & Lagna Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Chart SVG Container */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-2xl flex flex-col items-center justify-center min-h-[460px]">
          <div className="w-full flex items-center justify-between mb-3 text-xs">
            <span className="font-heading font-bold text-amber-300 text-sm">
              {chartData.chartTitle}{selectedVarga === 'D1' && d1LagnaMode !== 'lagna' ? ` (${effectiveLagnaLabel})` : ''}
            </span>
            <span className="text-slate-400">
              {t(effectiveLagnaLabel)}: <strong className="text-slate-200">{pickLang(RASHIS[effectiveLagnaRashi], language)}</strong>
            </span>
          </div>

          {/* NORTH INDIAN DIAMOND CHART SVG (House 1 = Active Ascendant/Lagna Rashi at Top Diamond) */}
          {chartStyle === 'north' && (
            <svg 
              viewBox="0 0 400 400" 
              className="w-full max-w-[420px] aspect-square text-slate-200 select-none drop-shadow-md"
            >
              {/* Outer boundary */}
              <rect x="10" y="10" width="380" height="380" fill="#0f172a" stroke="#d97706" strokeWidth="2.5" />
              {/* Main Diagonals */}
              <line x1="10" y1="10" x2="390" y2="390" stroke="#d97706" strokeWidth="1.5" />
              <line x1="390" y1="10" x2="10" y2="390" stroke="#d97706" strokeWidth="1.5" />
              {/* Inner Diamond */}
              <polygon points="200,10 390,200 200,390 10,200" fill="none" stroke="#d97706" strokeWidth="1.8" />

              {/* Center Emblem */}
              <circle cx="200" cy="200" r="18" fill="#090d16" stroke="#d97706" strokeWidth="1.2" />
              <text x="200" y="203" textAnchor="middle" className="text-[9px] font-heading font-bold fill-amber-300">
                {selectedVarga}
              </text>

              {[
                { bhava: 1, x: 200, y: 98 },
                { bhava: 2, x: 110, y: 48 },
                { bhava: 3, x: 52, y: 105 },
                { bhava: 4, x: 105, y: 200 },
                { bhava: 5, x: 52, y: 295 },
                { bhava: 6, x: 110, y: 350 },
                { bhava: 7, x: 200, y: 295 },
                { bhava: 8, x: 290, y: 350 },
                { bhava: 9, x: 348, y: 295 },
                { bhava: 10, x: 295, y: 200 },
                { bhava: 11, x: 348, y: 105 },
                { bhava: 12, x: 290, y: 48 },
              ].map((house) => {
                const rashiIdx = getRashiForBhava(house.bhava);
                const grahasHere = getGrahasInBhava(house.bhava);
                const isFirst = house.bhava === 1;
                return (
                  <g key={house.bhava}>
                    <text x={house.x} y={house.y - 22} textAnchor="middle" className="text-[9.5px] fill-amber-400 font-bold">
                      {rashiIdx + 1} {pickLang(RASHIS[rashiIdx], language)}
                    </text>
                    {isFirst && (
                      <text x={house.x} y={house.y - 10} textAnchor="middle" className="text-[9px] font-bold fill-rose-400">
                        [{t(effectiveLagnaLabel)}]
                      </text>
                    )}
                    <text x={house.x} y={isFirst ? house.y + 4 : house.y - 6} textAnchor="middle" className="text-[9px] font-medium fill-slate-100">
                      {grahasHere.map((g, idx) => (
                        <tspan key={g.id} x={house.x} dy={idx === 0 ? '0' : '11'}>
                          {g.glyph} {t(getGrahaFullName(g))}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* SOUTH INDIAN 12-BOX GRID SVG */}
          {chartStyle === 'south' && (
            <svg 
              viewBox="0 0 400 400" 
              className="w-full max-w-[420px] aspect-square text-slate-200 select-none drop-shadow-md"
            >
              {/* Outer boundary */}
              <rect x="10" y="10" width="380" height="380" fill="#0f172a" stroke="#d97706" strokeWidth="2.5" />
              {/* 4x4 Grid lines */}
              <line x1="105" y1="10" x2="105" y2="390" stroke="#d97706" strokeWidth="1.5" />
              <line x1="200" y1="10" x2="200" y2="105" stroke="#d97706" strokeWidth="1.5" />
              <line x1="200" y1="295" x2="200" y2="390" stroke="#d97706" strokeWidth="1.5" />
              <line x1="295" y1="10" x2="295" y2="390" stroke="#d97706" strokeWidth="1.5" />

              <line x1="10" y1="105" x2="390" y2="105" stroke="#d97706" strokeWidth="1.5" />
              <line x1="10" y1="200" x2="105" y2="200" stroke="#d97706" strokeWidth="1.5" />
              <line x1="295" y1="200" x2="390" y2="200" stroke="#d97706" strokeWidth="1.5" />
              <line x1="10" y1="295" x2="390" y2="295" stroke="#d97706" strokeWidth="1.5" />

              {/* Center Box */}
              <rect x="105" y="105" width="190" height="190" fill="#090d16" stroke="#d97706" strokeWidth="1.5" />
              <text x="200" y="195" textAnchor="middle" className="text-sm font-heading font-bold fill-amber-300">
                {chartData.chartTitle}
              </text>
              <text x="200" y="215" textAnchor="middle" className="text-[11px] fill-slate-400">
                South Indian Style
              </text>

              {/* Fixed Rashi boxes in South Indian Chart:
                  Row 1: Meena(11), Mesha(0), Vrishabha(1), Mithuna(2)
                  Row 2: Kumbha(10), [Center], Karka(3)
                  Row 3: Makara(9), [Center], Simha(4)
                  Row 4: Dhanu(8), Vrischika(7), Tula(6), Kanya(5)
              */}
              {[
                { rashi: 11, x: 57, y: 55, name: 'Meena' },
                { rashi: 0, x: 152, y: 55, name: 'Mesha' },
                { rashi: 1, x: 247, y: 55, name: 'Vrishabha' },
                { rashi: 2, x: 342, y: 55, name: 'Mithuna' },
                { rashi: 3, x: 342, y: 150, name: 'Karka' },
                { rashi: 4, x: 342, y: 245, name: 'Simha' },
                { rashi: 5, x: 342, y: 340, name: 'Kanya' },
                { rashi: 6, x: 247, y: 340, name: 'Tula' },
                { rashi: 7, x: 152, y: 340, name: 'Vrischika' },
                { rashi: 8, x: 57, y: 340, name: 'Dhanu' },
                { rashi: 9, x: 57, y: 245, name: 'Makara' },
                { rashi: 10, x: 57, y: 150, name: 'Kumbha' },
              ].map(box => {
                const isLagna = box.rashi === effectiveLagnaRashi;
                const grahasHere = allChartBodies.filter(g => g.rashiIdx === box.rashi);

                return (
                  <g key={box.rashi}>
                    <text x={box.x} y={box.y - 28} textAnchor="middle" className="text-[10px] fill-amber-400 font-bold uppercase tracking-tight">
                      {box.name}
                    </text>
                    {isLagna && (
                      <text x={box.x} y={box.y - 14} textAnchor="middle" className="text-[10px] font-bold fill-red-400">
                        [ASC]
                      </text>
                    )}
                    <text x={box.x} y={isLagna ? box.y : box.y - 8} textAnchor="middle" className="text-[9.5px] font-medium fill-slate-100">
                      {grahasHere.map((g, idx) => (
                        <tspan key={g.id} x={box.x} dy={idx === 0 ? "0" : "12"}>
                          {g.glyph} {getGrahaFullName(g)}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* TRUE EAST INDIAN 3x3 BLOCK CHART (with 4 corner diagonals) */}
          {chartStyle === 'east' && (
            <svg
              viewBox="0 0 420 420"
              className="w-full max-w-[430px] aspect-square text-slate-200 select-none drop-shadow-md"
            >
              {/* Outer 3x3 box */}
              <rect x="10" y="10" width="400" height="400" fill="#0f172a" stroke="#d97706" strokeWidth="2.2" />
              {/* 3x3 internal grid lines */}
              <line x1="143" y1="10" x2="143" y2="410" stroke="#d97706" strokeWidth="1.5" />
              <line x1="276" y1="10" x2="276" y2="410" stroke="#d97706" strokeWidth="1.5" />
              <line x1="10" y1="143" x2="410" y2="143" stroke="#d97706" strokeWidth="1.5" />
              <line x1="10" y1="276" x2="410" y2="276" stroke="#d97706" strokeWidth="1.5" />
              {/* 4 Corner diagonals splitting corner boxes into 2 triangles each */}
              <line x1="10" y1="10" x2="143" y2="143" stroke="#d97706" strokeWidth="1.4" />
              <line x1="10" y1="410" x2="143" y2="276" stroke="#d97706" strokeWidth="1.4" />
              <line x1="276" y1="276" x2="410" y2="410" stroke="#d97706" strokeWidth="1.4" />
              <line x1="276" y1="143" x2="410" y2="10" stroke="#d97706" strokeWidth="1.4" />

              {/* Center Cell Info */}
              <rect x="144" y="144" width="131" height="131" fill="#090d16" />
              <text x="210" y="204" textAnchor="middle" className="text-xs font-heading font-bold fill-amber-300">
                {selectedVarga}
              </text>
              <text x="210" y="220" textAnchor="middle" className="text-[10px] fill-slate-400">
                East Indian
              </text>

              {[
                { rashi: 0, label: '1 Mesha', lx: 210, ly: 28, px: 210, py: 52 },
                { rashi: 1, label: '2 Vrishabha', lx: 98, ly: 28, px: 98, py: 50 },
                { rashi: 2, label: '3 Mithuna', lx: 46, ly: 86, px: 54, py: 106 },
                { rashi: 3, label: '4 Karka', lx: 76, ly: 162, px: 76, py: 184 },
                { rashi: 4, label: '5 Simha', lx: 46, ly: 322, px: 54, py: 342 },
                { rashi: 5, label: '6 Kanya', lx: 98, ly: 398, px: 98, py: 350 },
                { rashi: 6, label: '7 Tula', lx: 210, ly: 398, px: 210, py: 312 },
                { rashi: 7, label: '8 Vrishchika', lx: 322, ly: 398, px: 322, py: 350 },
                { rashi: 8, label: '9 Dhanu', lx: 374, ly: 322, px: 366, py: 342 },
                { rashi: 9, label: '10 Makara', lx: 344, ly: 162, px: 344, py: 184 },
                { rashi: 10, label: '11 Kumbha', lx: 374, ly: 86, px: 364, py: 106 },
                { rashi: 11, label: '12 Meena', lx: 322, ly: 28, px: 322, py: 50 },
              ].map((cell) => {
                const isLagna = cell.rashi === effectiveLagnaRashi;
                const grahasHere = allChartBodies.filter((g) => g.rashiIdx === cell.rashi);
                return (
                  <g key={cell.rashi}>
                    <text x={cell.lx} y={cell.ly} textAnchor="middle" className="text-[9px] fill-amber-400/90 font-semibold">
                      {cell.label}
                    </text>
                    <text x={cell.px} y={cell.py} textAnchor="middle" className="text-[9px] font-semibold fill-slate-100">
                      {isLagna && (
                        <tspan x={cell.px} dy="0" className="fill-amber-300 font-bold">
                          {effectiveLagnaLabel}
                        </tspan>
                      )}
                      {grahasHere.map((g, idx) => (
                        <tspan key={g.id} x={cell.px} dy={idx === 0 && !isLagna ? '0' : '11'}>
                          {g.name}{g.isRetrograde ? ' *' : ''}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* RASHI CHAKRA (SPATIAL CIRCULAR ZODIAC WHEEL WITH 27 NAKSHATRAS) */}
          {chartStyle === 'chakra' && (() => {
            const cx = 240;
            const cy = 240;
            const rOuter = 208;
            const rNak = 180;
            const rRashi = 148;
            const toRad = (deg: number) => (deg * Math.PI) / 180;
            const lonToAngle = (lon: number) => -90 - (lon - effectiveLagnaLon);

            const planetColors: Record<string, string> = {
              Surya: '#f97316',
              Chandra: '#cbd5e1',
              Mangala: '#ef4444',
              Budha: '#22c55e',
              Guru: '#f59e0b',
              Shukra: '#ec4899',
              Shani: '#6366f1',
              Rahu: '#a855f7',
              Ketu: '#14b8a6',
              Uranus: '#38bdf8',
              Neptune: '#06b6d4',
              Pluto: '#a8a29e',
            };

            const wheelBodies = allChartBodies
              .filter((b) => b.id !== 12)
              .map((b) => ({
                ...b,
                lon: b.longitude,
                angle: lonToAngle(b.longitude),
              }))
              .sort((a, b) => a.lon - b.lon);

            const radiiSlots = [122, 92, 64, 134, 78, 108];
            const placedBodies = wheelBodies.map((b, idx) => {
              let r = radiiSlots[idx % radiiSlots.length];
              if (idx > 0 && Math.abs(b.lon - wheelBodies[idx - 1].lon) < 16) {
                r = radiiSlots[(idx + 2) % radiiSlots.length];
              }
              const rad = toRad(b.angle);
              return {
                ...b,
                r,
                x: cx + r * Math.cos(rad),
                y: cy + r * Math.sin(rad),
                color: planetColors[b.name] || '#fbbf24',
              };
            });

            return (
              <svg
                viewBox="0 0 480 480"
                className="w-full max-w-[460px] aspect-square select-none drop-shadow-xl"
              >
                <text x={cx} y="16" textAnchor="middle" className="text-[11px] font-bold fill-amber-300">
                  {effectiveLagnaLabel} {RASHIS[effectiveLagnaRashi].en}
                </text>
                <polygon points={`${cx},31 ${cx - 5},22 ${cx + 5},22`} fill="#fbbf24" />

                <circle cx={cx} cy={cy} r={rOuter} fill="#090d16" stroke="#d97706" strokeWidth="1.6" />
                <circle cx={cx} cy={cy} r={rNak} fill="#0f172a" stroke="#b45309" strokeWidth="1.2" />
                <circle cx={cx} cy={cy} r={rRashi} fill="#0b1120" stroke="#92400e" strokeWidth="1.2" />

                {NAKSHATRAS.map((nak, idx) => {
                  const startAng = lonToAngle(idx * (360 / 27));
                  const midAng = lonToAngle((idx + 0.5) * (360 / 27));
                  const sRad = toRad(startAng);
                  const mRad = toRad(midAng);
                  const rMid = (rOuter + rNak) / 2;
                  const tx = cx + rMid * Math.cos(mRad);
                  const ty = cy + rMid * Math.sin(mRad);
                  let rot = midAng + 90;
                  if (rot > 90 && rot < 270) rot += 180;
                  return (
                    <g key={idx}>
                      <line
                        x1={cx + rNak * Math.cos(sRad)}
                        y1={cy + rNak * Math.sin(sRad)}
                        x2={cx + rOuter * Math.cos(sRad)}
                        y2={cy + rOuter * Math.sin(sRad)}
                        stroke="#475569"
                        strokeWidth="0.6"
                      />
                      <text
                        x={tx}
                        y={ty}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${rot}, ${tx}, ${ty})`}
                        className="text-[6.8px] fill-slate-300"
                      >
                        {nak.en}
                      </text>
                    </g>
                  );
                })}

                {RASHIS.map((rashi, idx) => {
                  const startAng = lonToAngle(idx * 30);
                  const midAng = lonToAngle(idx * 30 + 15);
                  const sRad = toRad(startAng);
                  const mRad = toRad(midAng);
                  const rMid = (rNak + rRashi) / 2;
                  const tx = cx + rMid * Math.cos(mRad);
                  const ty = cy + rMid * Math.sin(mRad);
                  let rot = midAng + 90;
                  if (rot > 90 && rot < 270) rot += 180;
                  return (
                    <g key={idx}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + rNak * Math.cos(sRad)}
                        y2={cy + rNak * Math.sin(sRad)}
                        stroke="#334155"
                        strokeWidth="0.8"
                      />
                      <text
                        x={tx}
                        y={ty}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${rot}, ${tx}, ${ty})`}
                        className="text-[10px] font-bold fill-amber-300"
                      >
                        {rashi.en}
                      </text>
                    </g>
                  );
                })}

                <line
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={cy - rNak}
                  stroke="#fbbf24"
                  strokeWidth="2"
                  strokeDasharray="5,4"
                />

                {placedBodies.map((p) => (
                  <g key={p.id}>
                    <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={p.color} strokeOpacity="0.45" strokeWidth="1" />
                    <circle cx={p.x} cy={p.y} r="4" fill={p.color} stroke="#090d16" strokeWidth="1" />
                    <text
                      x={p.x + (p.x >= cx ? 7 : -7)}
                      y={p.y + 3}
                      textAnchor={p.x >= cx ? 'start' : 'end'}
                      fill={p.color}
                      className="text-[9px] font-semibold"
                    >
                      {p.name}{p.isRetrograde ? '*' : ''}
                    </text>
                  </g>
                ))}

                <circle cx={cx} cy={cy} r="5.5" fill="#3b82f6" stroke="#e2e8f0" strokeWidth="1.2" />
              </svg>
            );
          })()}
        </div>

        {/* Right: Ghataka Chakra & Quick Astro Indicators */}
        <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
          {/* Ghataka Chakra */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Ghaṭaka Cakra (Inauspicious Factors)</span>
            </div>
            <div className="text-xs text-slate-300 mb-3 leading-relaxed">
              Based on Janma Candra in <strong className="text-amber-200">{RASHIS[moonRashi].en}</strong>. Classical Jyotiṣa cautions against initiating crucial ventures when these lunar status elements coincide:
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Ghat Month</span>
                <span className="font-semibold text-slate-100">{ghataka.rashi}</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Ghat Tithis</span>
                <span className="font-semibold text-rose-300">{ghataka.tithis}</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Ghat Weekday</span>
                <span className="font-semibold text-rose-300">{ghataka.vaara}</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Ghat Star</span>
                <span className="font-semibold text-rose-300">{ghataka.nakshatra}</span>
              </div>
            </div>
          </div>

          {/* Lagna & Planetary Dignity Summary */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl text-xs space-y-2">
            <div className="font-heading font-bold text-slate-100 text-sm mb-1">
              Ascendant (Lagna) Dignity
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Rising Sign (Lagna):</span>
              <span className="font-semibold text-amber-200">
                {RASHIS[chartData.lagnaRashiIdx].en} ({RASHIS[chartData.lagnaRashiIdx].iast})
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Degree:</span>
              <span className="font-mono text-slate-200">{chartData.lagnaDegreeFormatted}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Nakshatra &amp; Pada:</span>
              <span className="text-slate-200">{chartData.lagnaNakshatra} (Pada {chartData.lagnaPada})</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Lagna Lord:</span>
              <span className="font-semibold text-slate-200">{RASHIS[chartData.lagnaRashiIdx].lord}</span>
            </div>
            {chartData.upapadaLagna && (
              <>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Upapada Lagna (UL):</span>
                  <span className="font-semibold text-amber-300">
                    {chartData.upapadaLagna.rashiName} (Bhava {chartData.upapadaLagna.bhava})
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Upapada Lagna Lord:</span>
                  <span className="font-semibold text-emerald-300">
                    {chartData.upapadaLagna.lord} — in {chartData.upapadaLagna.lordRashiName} (Bhava {chartData.upapadaLagna.lordBhava})
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. Detailed Graha Planetary Table with Dignities & Jaimini Karakas */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl overflow-x-auto">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
          <h3 className="font-heading font-semibold text-sm text-slate-100 flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-400" />
            <span>Graha Ephemeris & Dignity Positions ({selectedVarga})</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {chartData.grahas.length} Planetary Bodies Evaluated
          </span>
        </div>

        <table className="w-full text-left text-xs min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
              <th className="py-2.5 px-3">Graha</th>
              <th className="py-2.5 px-3">Zodiac Sign (Rāśi)</th>
              <th className="py-2.5 px-3">Degree</th>
              <th className="py-2.5 px-3">Bhāva</th>
              <th className="py-2.5 px-3">Nakṣatra & Pāda</th>
              <th className="py-2.5 px-3">Dignity / Status</th>
              <th className="py-2.5 px-3">Jaimini Kāraka</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {chartData.grahas.map((g) => (
              <tr key={g.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold">
                    {g.glyph}
                  </span>
                  <span>{g.name}</span>
                  {g.isRetrograde && (
                    <span className="text-[9px] bg-rose-500/20 text-rose-300 px-1 rounded font-bold" title="Vakri (Retrograde)">
                      R
                    </span>
                  )}
                  {g.isCombust && (
                    <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1 rounded font-bold" title="Asta (Combust)">
                      C
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-slate-200">
                  {g.rashiName} ({RASHIS[g.rashiIdx].glyph})
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-300">{g.degreeFormatted}</td>
                <td className="py-2.5 px-3 font-semibold text-amber-300">Bhāva {g.bhava}</td>
                <td className="py-2.5 px-3 text-slate-300">
                  {g.nakshatraName} <span className="text-slate-500">(P{g.pada})</span>
                </td>
                <td className="py-2.5 px-3">
                  <span 
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block"
                    style={{ backgroundColor: `${g.dignityColor}20`, color: g.dignityColor }}
                  >
                    {g.dignity}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-medium text-slate-300">
                  {g.charaKaraka ? (
                    <span className="bg-slate-800/80 px-2 py-0.5 rounded text-[11px] text-amber-200 border border-slate-700">
                      {g.charaKaraka}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3b. Outer Planets (Uranus, Neptune, Pluto) & Five Chaya / Aprakasha Upagrahas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Outer Planets */}
        {chartData.outerPlanets && chartData.outerPlanets.length > 0 && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl overflow-x-auto">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <h3 className="font-heading font-semibold text-sm text-slate-100">
                Outer Planets (Uranus, Neptune, Pluto)
              </h3>
              <span className="text-[11px] text-slate-400">Sidereal ({selectedVarga})</span>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <th className="py-2 px-2">Planet</th>
                  <th className="py-2 px-2">Rashi</th>
                  <th className="py-2 px-2">Degree</th>
                  <th className="py-2 px-2">Bhava</th>
                  <th className="py-2 px-2">Nakshatra &amp; Pada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {chartData.outerPlanets.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40">
                    <td className="py-2 px-2 font-semibold text-slate-100">
                      <span className="mr-1.5 text-sky-300">{p.glyph}</span>
                      {p.name}
                      <span className="text-[10px] text-slate-400 ml-1">({p.sanskritName})</span>
                      {p.isRetrograde && (
                        <span className="ml-1 text-[9px] bg-rose-500/20 text-rose-300 px-1 rounded font-bold">R</span>
                      )}
                    </td>
                    <td className="py-2 px-2 text-slate-200">{p.rashiName}</td>
                    <td className="py-2 px-2 font-mono text-slate-300">{p.degreeFormatted}</td>
                    <td className="py-2 px-2 text-amber-300 font-semibold">Bhava {p.bhava}</td>
                    <td className="py-2 px-2 text-slate-300">
                      {p.nakshatraName} <span className="text-slate-500">(P{p.pada})</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Five Chaya / Aprakasha Upagrahas */}
        {chartData.upagrahas && chartData.upagrahas.length > 0 && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl overflow-x-auto">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <h3 className="font-heading font-semibold text-sm text-slate-100">
                Five Chaya / Aprakasha Upagrahas
              </h3>
              <span className="text-[11px] text-slate-400">BPHS Ch. 3</span>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <th className="py-2 px-2">Upagraha</th>
                  <th className="py-2 px-2">Rashi</th>
                  <th className="py-2 px-2">Degree</th>
                  <th className="py-2 px-2">Bhava</th>
                  <th className="py-2 px-2">Nakshatra &amp; Pada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {chartData.upagrahas.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40" title={`Formula: ${u.formula}`}>
                    <td className="py-2 px-2 font-semibold text-purple-200">{u.name}</td>
                    <td className="py-2 px-2 text-slate-200">{u.rashiName}</td>
                    <td className="py-2 px-2 font-mono text-slate-300">{u.degreeFormatted}</td>
                    <td className="py-2 px-2 text-amber-300 font-semibold">Bhava {u.bhava}</td>
                    <td className="py-2 px-2 text-slate-300">
                      {u.nakshatraName} <span className="text-slate-500">(P{u.pada})</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Graha Maitrī Cakra (Natural & Panchadha Planetary Relationships) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h3 className="font-heading font-semibold text-sm text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Graha Maitrī Cakra (Planetary Friendship & Enmity Matrix)</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Based on classical Bṛhat Parāśara Horā Śāstra (BPHS Ch. 3) — Naisargika (Natural) &amp; Pañcadhā Maitrī (5-fold Compound).
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[650px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Graha</th>
                <th className="py-2.5 px-3">Naisargika Mitra (Friends)</th>
                <th className="py-2.5 px-3">Naisargika Śatru (Enemies)</th>
                <th className="py-2.5 px-3">Naisargika Sama (Neutrals)</th>
                <th className="py-2.5 px-3">Tātkālika Mitra (in this Chart)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {GRAHAS.slice(0, 9).map((g) => {
                const rel = NATURAL_FRIENDS[g.id];
                if (!rel) return null;

                const friends = rel.friends.map(id => GRAHAS.find(gr => gr.id === id)?.en || id).join(', ');
                const enemies = rel.enemies.map(id => GRAHAS.find(gr => gr.id === id)?.en || id).join(', ');
                const neutrals = rel.neutrals.map(id => GRAHAS.find(gr => gr.id === id)?.en || id).join(', ');

                // Current chart resident rashi for this graha
                const thisGrahaPos = chartData.grahas.find(gr => gr.id === g.id);
                const thisRashi = thisGrahaPos?.rashiIdx;

                // Compute temporary friends in this chart
                const tempFriendsList = GRAHAS.slice(0, 9)
                  .filter(other => other.id !== g.id)
                  .filter(other => {
                    const otherPos = chartData.grahas.find(gr => gr.id === other.id);
                    if (thisRashi === undefined || otherPos?.rashiIdx === undefined) return false;
                    const dist = (otherPos.rashiIdx - thisRashi + 12) % 12;
                    return [1, 2, 3, 9, 10, 11].includes(dist);
                  })
                  .map(other => other.en);

                return (
                  <tr key={g.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-100 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold">
                        {g.glyph}
                      </span>
                      <span>{g.en}</span>
                    </td>
                    <td className="py-2.5 px-3 text-emerald-300 font-medium">{friends || 'None'}</td>
                    <td className="py-2.5 px-3 text-rose-300 font-medium">{enemies || 'None'}</td>
                    <td className="py-2.5 px-3 text-slate-400">{neutrals || 'None'}</td>
                    <td className="py-2.5 px-3 text-blue-300">{tempFriendsList.join(', ') || 'None'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Avakahada Chakra (Janam Kundli Birth Attributes) */}
      {(() => {
        const chandra = d1ChartData.grahas.find((p) => p.id === 1);
        if (!chandra) return null;
        const mRashi = chandra.rashiIdx;
        const mNak = chandra.nakshatraIdx;
        const mPada = chandra.pada;
        const nakInfo = NAKSHATRAS[mNak];
        const rashiInfo = RASHIS[mRashi];
        const varnaMap = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'];
        const vashyaMap = ['Chatushpad', 'Chatushpad', 'Manava', 'Jalachara', 'Vanachara', 'Manava', 'Manava', 'Keeta', 'Chatushpad / Manava', 'Jalachara / Chatushpad', 'Manava', 'Jalachara'];
        const tatvaMap = ['Agni (Fire)', 'Prithvi (Earth)', 'Vayu (Air)', 'Jala (Water)', 'Agni (Fire)', 'Prithvi (Earth)', 'Vayu (Air)', 'Jala (Water)', 'Agni (Fire)', 'Prithvi (Earth)', 'Vayu (Air)', 'Jala (Water)'];
        // Classical Paya by Moon's Nakshatra: 1,6,11,16,21,26 = Gold; 2,5,9,12,15,19,22,25 = Silver; 3,4,7,10,13,14,17,20,23,24,27 = Copper/Iron
        const payaNak = mNak % 9;
        const paya = [0, 5].includes(payaNak) ? 'Swarna (Gold)' : [1, 4, 8].includes(payaNak) ? 'Rajata (Silver)' : [2, 3, 6].includes(payaNak) ? 'Tamra (Copper)' : 'Loha (Iron)';
        const AKSHARA_TABLE = [
          ['Chu', 'Che', 'Cho', 'La'], ['Li', 'Lu', 'Le', 'Lo'], ['A', 'I', 'U', 'E'],
          ['O', 'Va', 'Vi', 'Vu'], ['Ve', 'Vo', 'Ka', 'Ki'], ['Ku', 'Gha', 'Nga', 'Cha'],
          ['Ke', 'Ko', 'Ha', 'Hi'], ['Hu', 'He', 'Ho', 'Da'], ['Di', 'Du', 'De', 'Do'],
          ['Ma', 'Mi', 'Mu', 'Me'], ['Mo', 'Ta', 'Ti', 'Tu'], ['Te', 'To', 'Pa', 'Pi'],
          ['Pu', 'Sha', 'Na', 'Tha'], ['Pe', 'Po', 'Ra', 'Ri'], ['Ru', 'Re', 'Ro', 'Ta'],
          ['Ti', 'Tu', 'Te', 'To'], ['Na', 'Ni', 'Nu', 'Ne'], ['No', 'Ya', 'Yi', 'Yu'],
          ['Ye', 'Yo', 'Bha', 'Bhi'], ['Bhu', 'Dha', 'Pha', 'Dha'], ['Bhe', 'Bho', 'Ja', 'Ji'],
          ['Khi', 'Khu', 'Khe', 'Kho'], ['Ga', 'Gi', 'Gu', 'Ge'], ['Go', 'Sa', 'Si', 'Su'],
          ['Se', 'So', 'Da', 'Di'], ['Du', 'Tha', 'Jha', 'Nya'], ['De', 'Do', 'Cha', 'Chi'],
        ];
        const akshara = AKSHARA_TABLE[mNak]?.[mPada - 1] || '—';
        const rows = [
          [pickLang({ en: 'Varna', iast: 'Varṇaḥ', sa: 'वर्णः', kn: 'ವರ್ಣ' }, language), varnaMap[mRashi]],
          [pickLang({ en: 'Vashya', iast: 'Vaśyaḥ', sa: 'वश्यः', kn: 'ವಶ್ಯ' }, language), vashyaMap[mRashi]],
          [pickLang({ en: 'Yoni', iast: 'Yoniḥ', sa: 'योनिः', kn: 'ಯೋನಿ' }, language), nakInfo.yoni],
          [pickLang({ en: 'Gana', iast: 'Gaṇaḥ', sa: 'गणः', kn: 'ಗಣ' }, language), nakInfo.gana],
          [pickLang({ en: 'Nadi', iast: 'Nāḍī', sa: 'नाडी', kn: 'ನಾಡಿ' }, language), nakInfo.nadi],
          [pickLang({ en: 'Tatva', iast: 'Tattvam', sa: 'तत्त्वम्', kn: 'ತತ್ತ್ವ' }, language), tatvaMap[mRashi]],
          [pickLang({ en: 'Paya', iast: 'Pāyaḥ', sa: 'पायः', kn: 'ಪಾಯ' }, language), paya],
          [pickLang({ en: 'Name Akshara', iast: 'Nāmākṣaram', sa: 'नामाक्षरम्', kn: 'ನಾಮಾಕ್ಷರ' }, language), `${akshara} (${nakInfo.en} · Pāda ${mPada})`],
          [pickLang({ en: 'Janma Rashi', iast: 'Janma-rāśiḥ', sa: 'जन्मराशिः', kn: 'ಜನ್ಮ ರಾಶಿ' }, language), `${pickLang(rashiInfo, language)} (${rashiInfo.lord})`],
        ];
        return (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="font-heading text-sm font-semibold text-amber-300 uppercase tracking-wider mb-3">
              {pickLang({ en: 'Avakahada Chakra (Birth Attributes)', iast: 'Avakahadā-cakram', sa: 'अवकहडाचक्रम्', kn: 'ಅವಕಹಡಾ ಚಕ್ರ (ಜನ್ಮ ವಿವರ)' }, language)}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {rows.map(([k, v]) => (
                <div key={k} className="bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-2 flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">{k}</span>
                  <span className="text-slate-100 font-semibold mt-0.5">{v}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Save Kundali Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-5 w-full max-w-sm shadow-2xl">
            <h3 className="font-heading font-bold text-base text-slate-100 mb-2">Save Kundalī Chart</h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter a name for this profile (e.g. My Chart, Person Name) to reload instantly from browser storage.
            </p>
            <input
              type="text"
              value={profileNameInput}
              onChange={(e) => setProfileNameInput(e.target.value)}
              placeholder="Profile name..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500 mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium text-xs shadow-md"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
};
