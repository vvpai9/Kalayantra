import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Sparkles,
  Flame,
  Info,
  Clock,
  Settings
} from 'lucide-react';
import { CityInfo, AyanamshaMode, FestivalItem, Language, MonthSystem, CalendarSystem, PanchangaDay } from '../types/kalayantra';
import { calculatePanchanga } from '../engine/panchanga';
import { formatCityTime, formatDateFull, formatDateShort, getSunMoonSidereal } from '../engine/astronomy';
import { NAKSHATRAS } from '../engine/kosha';
import { BackendFestivalItem, fetchRangeFestivals, toDateKey } from '../engine/backendApi';
import { getUiStrings, localizeAstroName, tr } from '../engine/i18n';

interface KaladarshanaViewProps {
  currentDate: Date;
  onSelectDate: (date: Date) => void;
  onOpenInPanchanga?: (date: Date) => void;
  city: CityInfo;
  ayanamsha: AyanamshaMode;
  monthSystem?: MonthSystem;
  calendarSystem?: CalendarSystem;
  language: Language;
  enabledLists?: string[];
  onOpenSettings?: () => void;
}

export const KaladarshanaView: React.FC<KaladarshanaViewProps> = ({
  currentDate,
  onSelectDate,
  onOpenInPanchanga,
  city,
  ayanamsha,
  monthSystem = 'amavasyanta',
  calendarSystem = 'shaka_samvat',
  language,
  enabledLists = ['common_festivals', 'common_events', 'common_vratas', 'common_sankrantis', 'common_yogas'],
  onOpenSettings,
}) => {
  const ui = getUiStrings(language);
  // Anchor date for Hindu month determination
  const [anchorDate, setAnchorDate] = useState<Date>(currentDate);
  const [inspectedDay, setInspectedDay] = useState<Date | null>(currentDate);
  const [backendFestivalsMap, setBackendFestivalsMap] = useState<Record<string, BackendFestivalItem[]> | null>(null);

  // Sync anchorDate with currentDate prop if changed externally
  useEffect(() => {
    setAnchorDate(currentDate);
    setInspectedDay(currentDate);
  }, [currentDate]);

  // Classical Sanskrit Vaara column headers with Bhanu (Sunday) as Day 0
  const weekDayHeaders = [
    { sanskrit: 'Bhanu', en: 'Sun', devanagari: 'भानु' },
    { sanskrit: 'Indu', en: 'Mon', devanagari: 'इन्दु' },
    { sanskrit: 'Bhauma', en: 'Tue', devanagari: 'भौम' },
    { sanskrit: 'Saumya', en: 'Wed', devanagari: 'सौम्य' },
    { sanskrit: 'Guru', en: 'Thu', devanagari: 'गुरु' },
    { sanskrit: 'Bhargava', en: 'Fri', devanagari: 'भार्गव' },
    { sanskrit: 'Sthira', en: 'Sat', devanagari: 'स्थिर' },
  ];

  // Anchor Panchanga to identify the current Hindu Month and Year
  const anchorPanchanga = useMemo(() => {
    return calculatePanchanga(anchorDate, city, 'udaya', ayanamsha, monthSystem, calendarSystem);
  }, [anchorDate, city, ayanamsha, monthSystem, calendarSystem]);

  // Generate days strictly partitioned by Hindu Month (Amavasyanta, Purnimanta, or Saura)
  const { monthDays, monthTitle, subTitle } = useMemo(() => {
    const days: { dayNum: number; date: Date; panchanga: PanchangaDay }[] = [];

    let title = '';
    let sub = '';

    if (calendarSystem === 'saura') {
      // 1. Saura (Solar Calendar): Month runs while Sun is in anchor's Saura Masa
      const targetSauraIdx = anchorPanchanga.solar.sauraMasaIdx;
      title = `${localizeAstroName(anchorPanchanga.solar.sauraMasa, language)}`;
      sub = language === 'iast'
        ? `Saura Calendar • Śaka ${anchorPanchanga.years.shaka} (${anchorPanchanga.years.samvatsara} Saṃvatsara)`
        : `${tr('Saura Calendar', language)} • ${ui.panchanga.shakaYear} ${anchorPanchanga.years.shaka} (${localizeAstroName(anchorPanchanga.years.samvatsara, language)} ${tr('Samvatsara', language)})`;

      // Step backward to find the 1st day of this Saura month
      let firstDate = new Date(anchorDate);
      for (let i = 0; i < 35; i++) {
        const prev = new Date(firstDate.getTime() - 86400000);
        const p = calculatePanchanga(prev, city, 'udaya', ayanamsha, monthSystem, calendarSystem);
        if (p.solar.sauraMasaIdx !== targetSauraIdx) {
          break;
        }
        firstDate = prev;
      }

      // Collect forward while in target Saura Masa
      let cur = new Date(firstDate);
      let dayCount = 1;
      for (let i = 0; i < 35; i++) {
        const p = calculatePanchanga(cur, city, 'udaya', ayanamsha, monthSystem, calendarSystem);
        if (p.solar.sauraMasaIdx !== targetSauraIdx) {
          break;
        }
        days.push({
          dayNum: p.solar.dayOfMonth || dayCount,
          date: new Date(cur),
          panchanga: p,
        });
        cur = new Date(cur.getTime() + 86400000);
        dayCount++;
      }
    } else if (monthSystem === 'purnimanta') {
      // 2. Purnimanta: Month runs Krishna Pratipada to Shukla Purnima
      const targetMonthIdx = anchorPanchanga.lunarMonthIdx;
      title = `${localizeAstroName(anchorPanchanga.lunarMonth, language)} ${tr('Masa', language)}`;
      sub = language === 'iast'
        ? `Pūrṇimānta • Vikram Saṃvat ${anchorPanchanga.years.vikram} (${anchorPanchanga.years.samvatsara} Saṃvatsara)`
        : `Purnimanta • ${ui.panchanga.vikramYear} ${anchorPanchanga.years.vikram} (${localizeAstroName(anchorPanchanga.years.samvatsara, language)} ${tr('Samvatsara', language)})`;

      // Step backward to find start of this Purnimanta month
      let firstDate = new Date(anchorDate);
      for (let i = 0; i < 35; i++) {
        const prev = new Date(firstDate.getTime() - 86400000);
        const p = calculatePanchanga(prev, city, 'udaya', ayanamsha, 'purnimanta', calendarSystem);
        if (p.lunarMonthIdx !== targetMonthIdx) {
          break;
        }
        firstDate = prev;
      }

      // Collect forward all days of this Purnimanta month
      let cur = new Date(firstDate);
      let dayCount = 1;
      for (let i = 0; i < 35; i++) {
        const p = calculatePanchanga(cur, city, 'udaya', ayanamsha, 'purnimanta', calendarSystem);
        if (p.lunarMonthIdx !== targetMonthIdx) {
          break;
        }
        days.push({
          dayNum: dayCount,
          date: new Date(cur),
          panchanga: p,
        });
        cur = new Date(cur.getTime() + 86400000);
        dayCount++;
      }
    } else {
      // 3. Amavasyanta (Default Lunar): Month runs Shukla Pratipada to Krishna Amavasya
      const targetMonthIdx = anchorPanchanga.lunarMonthIdx;
      title = `${localizeAstroName(anchorPanchanga.lunarMonth, language)} ${tr('Masa', language)}`;
      const yearStr = calendarSystem === 'vikram_samvat'
        ? `${ui.panchanga.vikramYear} ${anchorPanchanga.years.vikram}`
        : calendarSystem === 'vikram_kartak'
          ? `Vikram Kartak ${anchorPanchanga.years.vikramKartak}`
          : `${ui.panchanga.shakaYear} ${anchorPanchanga.years.shaka}`;
      sub = language === 'iast'
        ? `Amāvāsyānta • ${yearStr} (${anchorPanchanga.years.samvatsara} Saṃvatsara)`
        : `Amavasyanta • ${yearStr} (${localizeAstroName(anchorPanchanga.years.samvatsara, language)} ${tr('Samvatsara', language)})`;

      // Step backward to find Shukla Pratipada of this lunar month
      let firstDate = new Date(anchorDate);
      for (let i = 0; i < 35; i++) {
        const prev = new Date(firstDate.getTime() - 86400000);
        const p = calculatePanchanga(prev, city, 'udaya', ayanamsha, 'amavasyanta', calendarSystem);
        if (p.lunarMonthIdx !== targetMonthIdx) {
          break;
        }
        firstDate = prev;
      }

      // Collect forward all days of this Amavasyanta month
      let cur = new Date(firstDate);
      let dayCount = 1;
      for (let i = 0; i < 35; i++) {
        const p = calculatePanchanga(cur, city, 'udaya', ayanamsha, 'amavasyanta', calendarSystem);
        if (p.lunarMonthIdx !== targetMonthIdx) {
          break;
        }
        days.push({
          dayNum: dayCount,
          date: new Date(cur),
          panchanga: p,
        });
        cur = new Date(cur.getTime() + 86400000);
        dayCount++;
      }
    }

    // Grid padding before the first weekday
    const firstDayOfWeek = days.length > 0 ? days[0].date.getDay() : 0; // 0=Bhanu/Sunday
    const paddedList: ({ dayNum: number; date: Date; panchanga: PanchangaDay } | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      paddedList.push(null);
    }
    for (const d of days) {
      paddedList.push(d);
    }

    return { monthDays: paddedList, monthTitle: title, subTitle: sub };
  }, [anchorDate, anchorPanchanga, city, ayanamsha, monthSystem, calendarSystem]);

  // Fetch complete backend festivals for the visible Hindu month range (respecting enabledLists)
  const enabledListsKey = enabledLists.join(',');
  useEffect(() => {
    const validDays = monthDays.filter((x): x is { dayNum: number; date: Date; panchanga: PanchangaDay } => x !== null);
    if (validDays.length === 0) return;
    const firstDate = validDays[0].date;
    const lastDate = validDays[validDays.length - 1].date;
    let cancelled = false;
    fetchRangeFestivals(firstDate, lastDate, city, monthSystem, calendarSystem, enabledLists, language, ayanamsha).then((res) => {
      if (!cancelled) {
        setBackendFestivalsMap(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [monthDays, city, ayanamsha, monthSystem, calendarSystem, enabledListsKey, language]);

  const getFestivalsForDate = (date: Date, fallbackLocal: FestivalItem[]): BackendFestivalItem[] => {
    const key = toDateKey(date);
    if (backendFestivalsMap && Object.prototype.hasOwnProperty.call(backendFestivalsMap, key)) {
      return backendFestivalsMap[key];
    }
    // Offline fallback: filter local festivals according to enabled common sublists
    return fallbackLocal.filter((f) => {
      if (f.type === 'Sankranti') return enabledLists.includes('common_sankrantis');
      if (f.type === 'Ekadashi' || f.type === 'Vrata') return enabledLists.includes('common_vratas');
      return enabledLists.includes('common_festivals');
    });
  };

  const handlePrevMonth = () => {
    // Step back approximately one Hindu month (~29.5 days)
    setAnchorDate(prev => new Date(prev.getTime() - 29.5 * 86400000));
  };

  const handleNextMonth = () => {
    // Step forward approximately one Hindu month (~29.5 days)
    setAnchorDate(prev => new Date(prev.getTime() + 29.5 * 86400000));
  };

  const handleCurrentMonth = () => {
    const now = new Date();
    setAnchorDate(now);
    setInspectedDay(now);
    onSelectDate(now);
  };

  const inspectedPanchanga = useMemo(() => {
    if (!inspectedDay) return null;
    return calculatePanchanga(inspectedDay, city, 'udaya', ayanamsha, monthSystem, calendarSystem);
  }, [inspectedDay, city, ayanamsha, monthSystem, calendarSystem]);

  return (
    <div className="space-y-6">
      {/* 1. Hindu Month Navigation Banner & Legend */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-slate-700 text-slate-300 hover:text-amber-300 rounded transition-colors"
              title="Previous Hindu Month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-3 min-w-[200px] text-center">
              <span className="font-heading font-bold text-base sm:text-lg text-amber-200 block">
                {monthTitle}
              </span>
              <span className="text-[10px] text-slate-400 font-sans block">
                {subTitle}
              </span>
            </div>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-slate-700 text-slate-300 hover:text-amber-300 rounded transition-colors"
              title="Next Hindu Month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleCurrentMonth}
            className="text-xs font-semibold px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors cursor-pointer"
          >
            Current Month
          </button>

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-amber-500/40 transition-colors cursor-pointer"
              title="Choose which festival lists are shown in the calendar"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Lists ({enabledLists.length})</span>
            </button>
          )}
        </div>

        {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
              {localizeAstroName('Ekadashi', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
              {localizeAstroName('Sankranti', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
              {localizeAstroName('Sankashti', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              {localizeAstroName('Purnima', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
              {localizeAstroName('Amavasya', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              Major Vrata
            </span>
          </div>
        </div>

      {/* 2. Main Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-xl overflow-hidden">
          {/* Weekday Headers: Compact on mobile, full Sanskrit + (EN) on desktop */}
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1.5 sm:mb-2 text-center">
            {weekDayHeaders.map((w, idx) => (
              <div 
                key={w.sanskrit} 
                className={`py-1 sm:py-1.5 px-0.5 sm:px-1 rounded flex flex-col items-center justify-center ${
                  idx === 0 ? 'text-amber-400 bg-amber-500/10 font-bold' : 'text-slate-300'
                }`}
              >
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-tight sm:tracking-wide font-heading truncate max-w-full">
                  <span className="sm:hidden">{w.en.slice(0, 3)}</span>
                  <span className="hidden sm:inline">{w.sanskrit}</span>
                </span>
                <span className="hidden sm:inline text-[10px] text-slate-500 font-mono">({w.en})</span>
              </div>
            ))}
          </div>

          {/* Month Grid Cells: Compact & uncluttered on mobile, full details on tablet/desktop */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {monthDays.map((item, idx) => {
              if (!item) {
                return (
                  <div 
                    key={`empty-${idx}`} 
                    className="min-h-[62px] sm:min-h-[96px] bg-slate-950/20 rounded-lg sm:rounded-xl border border-transparent"
                  />
                );
              }

              const { dayNum, date, panchanga } = item;
              const isSelected = inspectedDay?.toDateString() === date.toDateString();
              const isToday = new Date().toDateString() === date.toDateString();
              const isKrishna = panchanga.tithi.paksha === 'Krishna';
              const pakshaAbbr = language === 'sa'
                ? (isKrishna ? 'कृ.' : 'शु.')
                : language === 'kn'
                ? (isKrishna ? 'ಕೃ.' : 'ಶು.')
                : isKrishna ? 'Kṛṣ' : 'Śuk';
              const gregDateFull = formatDateFull(date);
              const gregDateShort = formatDateShort(date);
              const dayFestivals = getFestivalsForDate(date, panchanga.festivals);

              // Match Plasma widget Shukla (warm gold) / Krishna (cool slate-blue) color scheme
              const cellBg = isKrishna
                ? (isToday ? '#162836' : '#121b22')
                : (isToday ? '#332c11' : '#201a05');
              const cellBorder = isSelected
                ? '#f59e0b'
                : isToday
                ? '#3daee9'
                : isKrishna
                ? '#2e3b46'
                : '#c69b12';
              const primaryTextColor = isKrishna ? '#9eb1c2' : '#ffe473';

              return (
                <button
                  key={`day - ${ toDateKey(date) } - ${ dayNum }`}
                  onClick={() => {
                    setInspectedDay(date);
                    onSelectDate(date);
                  }}
                  style={{
                    backgroundColor: cellBg,
                    borderColor: cellBorder,
                    borderWidth: isSelected || isToday ? '2px' : '1px',
                  }}
                  className={`min-h-[64px] sm:min-h-[104px] p-1 sm:p-2 rounded-lg sm:rounded-xl text-left border flex flex-col justify-between transition-all cursor-pointer relative overflow-hidden group hover:brightness-125 ${
                    isSelected ? 'shadow-md shadow-amber-500/20 ring-1 ring-amber-400' : ''
                  }`}
                >
                  {/* Top Bar: Saura Solar Day OR Lunar Paksha/Tithi & Gregorian Date */}
                  <div className="flex items-center justify-between w-full gap-0.5">
                    {calendarSystem === 'saura' ? (
                      <span
                        className="text-[10px] sm:text-xs font-bold px-1 sm:px-1.5 py-0 sm:py-0.5 rounded shadow-sm flex items-center gap-0.5 sm:gap-1 border"
                        style={{
                          color: primaryTextColor,
                          borderColor: isKrishna ? '#2e3b46' : '#c69b1280',
                          backgroundColor: isKrishna ? '#1c2b38' : '#3a2f0b',
                        }}
                      >
                        <span className="hidden sm:inline text-[10px] opacity-80 font-medium">Day</span>
                        <span className="font-extrabold">{dayNum}</span>
                      </span>
                    ) : (
                      <span
                        className="text-[10px] sm:text-xs font-bold px-1 sm:px-1.5 py-0 sm:py-0.5 rounded shadow-sm flex items-center gap-0.5 sm:gap-1 border"
                        style={{
                          color: primaryTextColor,
                          borderColor: isKrishna ? '#2e3b46' : '#c69b1280',
                          backgroundColor: isKrishna ? '#1c2b38' : '#3a2f0b',
                        }}
                      >
                        <span className="text-[9px] sm:text-[10px] opacity-80 font-medium">
                          <span className="sm:hidden">{pakshaAbbr.slice(0, 1)}</span>
                          <span className="hidden sm:inline">{pakshaAbbr}</span>
                        </span>
                        <span className="font-extrabold">{panchanga.tithi.tithiInPaksha}</span>
                      </span>
                    )}

                    {/* Gregorian Date: day number on mobile, '4 Dec' on desktop */}
                    <span className={`text-[10px] font-medium px-0.5 sm:px-1 rounded shrink-0 ${
                      isToday 
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50 font-bold' 
                        : 'opacity-80 group-hover:opacity-100'
                    }`} style={!isToday ? { color: primaryTextColor } : undefined} title={gregDateFull}>
                      <span className="sm:hidden">{date.getDate()}</span>
                      <span className="hidden sm:inline">{gregDateShort}</span>
                    </span>
                  </div>

                  {/* Primary Centerpiece: Saura Day OR Lunar Tithi Name (with Kshaya/Vriddhi badge on Tithi) */}
                  <div className="my-0.5 min-w-0">
                    {calendarSystem === 'saura' ? (
                      <>
                        <div className="text-[10px] sm:text-[13px] font-bold transition-colors truncate leading-tight" style={{ color: primaryTextColor }}>
                          {panchanga.solar.sauraMasa} {dayNum}
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-400 truncate">
                          {panchanga.nakshatra.name}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
                          <span className="text-[10px] sm:text-[13px] font-bold transition-colors truncate leading-tight" style={{ color: primaryTextColor }}>
                            {localizeAstroName(panchanga.tithi.name, language)}
                          </span>
                          {panchanga.tithi.isKshaya && (
                            <span className="hidden sm:inline text-[9px] bg-rose-500/25 text-rose-300 border border-rose-500/40 px-1 rounded font-bold shrink-0" title={ui.panchanga.kshaya}>
                              K
                            </span>
                          )}
                                          {panchanga.tithi.isVriddhi && (
                            <span className="hidden sm:inline text-[9px] bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 px-1 rounded font-bold shrink-0" title={ui.panchanga.vriddhi}>
                              V
                            </span>
                          )}
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-400 truncate">
                          {localizeAstroName(panchanga.nakshatra.name, language)}
                        </div>
                      </>
                                          )}
                                        </div>

                  {/* Event Badges / Dots: Dots only on mobile, first event label + dots on desktop */}
                  <div className="space-y-0.5 mt-auto overflow-hidden">
                    {dayFestivals.length > 0 && (
                      <div className="hidden sm:block text-[9px] text-amber-200/90 truncate font-medium" title={dayFestivals.map((f) => f.name).join(' • ')}>
                        {dayFestivals[0].name}
                      </div>
                    )}
                    <div className="flex items-center gap-0.5 sm:gap-1 overflow-hidden">
                      {dayFestivals.slice(0, 4).map((f, i) => (
                        <span
                          key={i}
                          className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full inline-block flex-shrink-0"
                          style={{ backgroundColor: f.color }}
                          title={`${f.name} (${gregDateFull})`}
                        />
                      ))}
                      {dayFestivals.length > 4 && (
                        <span className="hidden sm:inline text-[8px] text-slate-400 font-bold">
                          +{dayFestivals.length - 4}
                        </span>
                      )}
                                                  </div>
                  </div>
                                            </button>
                                            );
            })}
                                          </div>
        </div>

                                      {/* Day Details Drawer / Inspector Card */}
                                      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
                                        {inspectedPanchanga ? (
                                          <div className="space-y-4">
                                            <div className="border-b border-slate-800 pb-3">
                                              <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                                                Day Inspector
                                              </div>
                                              <h3 className="font-heading text-lg font-bold text-slate-100 mt-1">
                                                {formatDateFull(inspectedPanchanga.date)} <span className="text-sm font-sans font-normal text-slate-300">({inspectedPanchanga.vaara.name})</span>
                                              </h3>
                                              <div className="text-xs text-slate-400 mt-0.5">
                                                {calendarSystem === 'saura'
                                                  ? `${inspectedPanchanga.solar.sauraMasa} • Solar Day ${inspectedPanchanga.solar.dayOfMonth} (Saura Calendar)`
                                                  : `${inspectedPanchanga.lunarMonth} ${inspectedPanchanga.tithi.paksha} ${inspectedPanchanga.tithi.tithiInPaksha} • ${inspectedPanchanga.solar.sauraMasa}`}
                                              </div>
                                            </div>

                                            {/* Day Events */}
                                            {(() => {
                                              const inspectedFestivals = getFestivalsForDate(inspectedPanchanga.date, inspectedPanchanga.festivals);
                                              return inspectedFestivals.length > 0 ? (
                                                <div className="space-y-2">
                                                  <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                                                    Observances on {formatDateFull(inspectedPanchanga.date)}:
                                                  </div>
                                                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                                    {inspectedFestivals.map((fest) => (
                                                      <div
                                                        key={fest.id}
                                                        className="p-2.5 rounded-xl border bg-slate-950/60 text-xs"
                                                        style={{ borderColor: `${fest.color}40` }}
                                                      >
                                                        <div className="flex items-center justify-between gap-1.5 font-bold text-slate-200">
                                                          <div className="flex items-center gap-1.5">
                                                            <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: fest.color }} />
                                                            <span>{fest.name}</span>
                                                          </div>
                                                          {fest.listName && fest.listId !== 'private' && (
                                                            <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">
                                                              {fest.listName}
                                                            </span>
                                                          )}
                                                        </div>
                                                        {fest.description && <p className="text-[11px] text-slate-400 mt-1">{fest.description}</p>}
                                                        {fest.rule && <div className="text-[10px] text-amber-400/90 mt-1">Rule: {fest.rule}</div>}
                                                      </div>
                                                    ))}
                                                  </div>
                                                </div>
                                              ) : (
                                                <div className="text-xs text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                                                  {ui.panchanga.noMajorFast}
                                                </div>
                                              );
                                            })()}

                                            {/* Panchanga Snapshot with Exact End Times & Kshaya Tithi */}
                                            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                                              {(() => {
                                                const t = inspectedPanchanga.tithi;
                                                const kshayaShort = t.kshayaTithiName ? t.kshayaTithiName.split(' ').slice(-1)[0] : '';
                                                const tithiDisplay = t.isKshaya && kshayaShort
                                                  ? `${t.name}-${kshayaShort}`
                                                  : t.name;
                                                return (
                                                  <div className="py-1.5 border-b border-slate-800/60 space-y-1">
                                                    <div className="flex justify-between gap-2">
                                                      <span className="text-slate-400">{ui.panchanga.tithi}:</span>
                                                      <span className="text-slate-100 font-semibold text-right">
                                                        {localizeAstroName(t.paksha, language)} {localizeAstroName(tithiDisplay, language)}
                                                        {t.isKshaya && (
                                                          <span className="ml-1.5 text-[9px] bg-rose-500/20 text-rose-300 border border-rose-500/40 px-1.5 py-0.5 rounded uppercase">
                                                            {ui.panchanga.kshaya}
                                                          </span>
                                                        )}
                                                        {t.isVriddhi && (
                                                          <span className="ml-1.5 text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded uppercase">
                                                            {ui.panchanga.vriddhi}
                                                          </span>
                                                        )}
                                                      </span>
                                                    </div>
                                                    <div className="flex justify-between text-[11px] text-slate-400">
                                                      <span>{localizeAstroName(t.name, language)} {ui.panchanga.ends}:</span>
                                                      <span className="text-amber-300 font-mono">{formatCityTime(t.endTime, city.tz, false)}</span>
                                                    </div>
                                                    {t.isKshaya && kshayaShort && (
                                                      <div className="flex justify-between text-[11px] text-rose-300">
                                                        <span>{ui.panchanga.kshaya} ({localizeAstroName(kshayaShort, language)}) {ui.panchanga.ends}:</span>
                                                        <span className="font-mono">{formatCityTime(t.kshayaEndTime, city.tz, false)}</span>
                                                      </div>
                                                    )}
                                                  </div>
                                                );
                                              })()}
                                              <div className="py-1.5 border-b border-slate-800/60">
                                                {(() => {
                                                  const now = new Date();
                                                  const isTodayInspected = inspectedPanchanga.date.toDateString() === now.toDateString();
                                                  const refInstant = isTodayInspected ? now : inspectedPanchanga.sunMoon.sunrise;
                                                  const { moonLon } = getSunMoonSidereal(refInstant, ayanamsha);
                                                  const span = 360.0 / 27.0;
                                                  const liveNakIdx = Math.floor(moonLon / span) % 27;
                                                  const liveNakName = NAKSHATRAS[liveNakIdx].en;
                                                  const transitioned = isTodayInspected && liveNakIdx !== inspectedPanchanga.nakshatra.idx;
                                                  return (
                                                    <>
                                                      <div className="flex justify-between gap-2">
                                                        <span className="text-slate-400">{ui.panchanga.nakshatra}:</span>
                                                        <span className="text-slate-100 font-medium text-right">
                                                          {transitioned
                                                            ? `${localizeAstroName(inspectedPanchanga.nakshatra.name, language)} → ${localizeAstroName(liveNakName, language)}`
                                                            : `${localizeAstroName(liveNakName, language)}`}
                                                        </span>
                                                      </div>
                                                      <div className="flex justify-between text-[11px] text-slate-400 mt-0.5">
                                                        <span>{`${localizeAstroName(inspectedPanchanga.nakshatra.name, language)} ${ui.panchanga.ends}:`}</span>
                                                        <span className="text-blue-300 font-mono">{formatCityTime(inspectedPanchanga.nakshatra.endTime, city.tz, false)}</span>
                                                      </div>
                                                    </>
                                                  );
                                                })()}
                                              </div>
                                              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                                                <span className="text-slate-400">{ui.panchanga.vaara}:</span>
                                                <span className="text-amber-200 font-medium">{localizeAstroName(inspectedPanchanga.vaara.name, language)} ({localizeAstroName(inspectedPanchanga.vaara.lord, language)})</span>
                                              </div>
                                              <div className="py-1.5 border-b border-slate-800/60">
                                                <div className="flex justify-between gap-2">
                                                  <span className="text-slate-400">{ui.panchanga.yoga}:</span>
                                                  <span className="text-slate-100 font-medium">{localizeAstroName(inspectedPanchanga.yoga.name, language)}</span>
                                                </div>
                                                <div className="flex justify-between text-[11px] text-slate-400 mt-0.5">
                                                  <span>{ui.panchanga.ends}:</span>
                                                  <span className="text-emerald-300 font-mono">{formatCityTime(inspectedPanchanga.yoga.endTime, city.tz, false)}</span>
                                                </div>
                                              </div>
                                              <div className="py-1.5 border-b border-slate-800/60">
                                                <div className="flex justify-between gap-2">
                                                  <span className="text-slate-400">{ui.panchanga.karana}:</span>
                                                  <span className="text-slate-100 font-medium">{localizeAstroName(inspectedPanchanga.karana.name, language)}</span>
                                                </div>
                                                <div className="flex justify-between text-[11px] text-slate-400 mt-0.5">
                                                  <span>{ui.panchanga.ends}:</span>
                                                  <span className="text-purple-300 font-mono">{formatCityTime(inspectedPanchanga.karana.endTime, city.tz, false)}</span>
                                                </div>
                                              </div>
                                              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                                                <span className="text-slate-400">{ui.panchanga.sunrise} / {ui.panchanga.sunset}:</span>
                                                <span className="text-slate-100 font-mono">
                                                  {formatCityTime(inspectedPanchanga.sunMoon.sunrise, city.tz, false)} / {formatCityTime(inspectedPanchanga.sunMoon.sunset, city.tz, false)}
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        ) : (
                                          <div className="text-center py-10 text-slate-400 text-xs">
                                            Select a day from the calendar to inspect.
                                          </div>
                                        )}

          <div className="pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                if (inspectedDay) {
                  if (onOpenInPanchanga) {
                    onOpenInPanchanga(inspectedDay);
                  } else {
                    onSelectDate(inspectedDay);
                  }
                }
              }}
              className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium text-xs transition-colors shadow-md cursor-pointer"
            >
              Open in Core Panchanga
            </button>
          </div>
        </div>
      </div>

      {/* 3. Monthly Festivals & Vrats Summary + .ics Calendar Export */}
      {(() => {
        const monthEvents: { date: Date; panchanga: PanchangaDay; fest: FestivalItem }[] = [];
        for (const item of monthDays) {
          if (!item) continue;
          const fests = getFestivalsForDate(item.date, item.panchanga.festivals);
          for (const fest of fests) {
            monthEvents.push({ date: item.date, panchanga: item.panchanga, fest });
          }
        }
        if (monthEvents.length === 0) return null;

        const downloadIcs = (evDate: Date, title: string, desc: string) => {
          const y = evDate.getFullYear();
          const m = String(evDate.getMonth() + 1).padStart(2, '0');
          const d = String(evDate.getDate()).padStart(2, '0');
          const nextD = new Date(y, evDate.getMonth(), evDate.getDate() + 1);
          const ny = nextD.getFullYear();
          const nm = String(nextD.getMonth() + 1).padStart(2, '0');
          const nd = String(nextD.getDate()).padStart(2, '0');
          const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Kalayantra//Hindu Calendar//EN',
            'BEGIN:VEVENT',
            `DTSTART;VALUE=DATE:${y}${m}${d}`,
            `DTEND;VALUE=DATE:${ny}${nm}${nd}`,
            `SUMMARY:${title.replace(/\r?\n/g, ' ')}`,
            `DESCRIPTION:${(desc || '').replace(/\r?\n/g, ' ')}`,
            'END:VEVENT',
            'END:VCALENDAR',
          ].join('\r\n');
          const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${title.replace(/[^a-z0-9]+/gi, '_').slice(0, 40)}_${y}-${m}-${d}.ics`;
          a.click();
          URL.revokeObjectURL(url);
        };

        return (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-heading font-semibold text-amber-300">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>
                  {language === 'sa' ? 'मासस्य उत्सवाः व्रतानि च'
                    : language === 'kn' ? 'ಈ ಮಾಸದ ಹಬ್ಬಗಳು ಮತ್ತು ವ್ರತಗಳು'
                    : language === 'iast' ? 'Māsasya Utsavāḥ Vratāni ca'
                    : 'Monthly Festivals & Vrats Summary'} ({monthEvents.length})
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {monthEvents.map(({ date, panchanga, fest }, idx) => (
                <div
                  key={`${toDateKey(date)}-${fest.id}-${idx}`}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: fest.color }} />
                      <button
                        onClick={() => { setInspectedDay(date); onSelectDate(date); }}
                        className="font-semibold text-slate-100 hover:text-amber-300 text-left truncate cursor-pointer"
                      >
                        {fest.name}
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {formatDateShort(date)} • {localizeAstroName(panchanga.tithi.paksha, language)} {localizeAstroName(panchanga.tithi.name, language)}
                    </div>
                    {fest.description && (
                      <div className="text-[11px] text-slate-500 line-clamp-2">{fest.description}</div>
                    )}
                  </div>
                  <button
                    onClick={() => downloadIcs(date, fest.name, fest.description || '')}
                    className="shrink-0 px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-600/30 border border-slate-700 hover:border-amber-500/40 text-[10px] text-amber-300 font-medium cursor-pointer"
                    title="Add to Calendar (.ics)"
                  >
                    + .ics
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
