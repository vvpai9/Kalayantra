/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import { 
  Share2, 
  CheckCircle, 
  AlertTriangle, 
  Compass, 
  ArrowRight, 
  Bookmark, 
  BookmarkCheck, 
  Sparkles,
  Clock,
  Calendar
} from 'lucide-react';
import { CityInfo, AyanamshaMode, KundaliChartData, Language } from '../types/kalayantra';
import { calculateGochara, calculateSadeSatiTimeline } from '../engine/gochara';
import { calculateTarabala, calculateChandrabala } from '../engine/agnikarya';
import { calculateKundali } from '../engine/kundali';
import { NAKSHATRAS, RASHIS } from '../engine/kosha';
import { formatDateFull } from '../engine/astronomy';
import { tr } from '../engine/i18n';
import { DatePickerField } from './DatePickerField';
import { 
  isTransitBookmarked, 
  toggleTransitBookmark, 
  BOOKMARKS_UPDATED_EVENT 
} from '../engine/bookmarks';

interface GocharaViewProps {
  currentDate: Date;
  selectedCity: CityInfo;
  ayanamsha: AyanamshaMode;
  language?: Language;
  natalMoonRashi?: number;
  natalLagnaRashi?: number;
  natalMoonNakshatra?: number;
}

const RASHI_NAKSHATRAS: number[][] = [
  [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 8],
  [9, 10, 11], [11, 12, 13], [13, 14, 15], [15, 16, 17],
  [18, 19, 20], [20, 21, 22], [22, 23, 24], [24, 25, 26],
];

export const GocharaView: React.FC<GocharaViewProps> = ({
  currentDate,
  selectedCity,
  ayanamsha,
  language = 'en',
  natalMoonRashi: propMoonRashi,
  natalLagnaRashi: propLagnaRashi,
  natalMoonNakshatra: propMoonNakshatra,
}) => {
  const _t = (s: string) => tr(s, language);
  void _t;
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [bookmarkUpdateTick, setBookmarkUpdateTick] = useState(0);

  // Observation Date & Time state for exact Gochara moments
  const [observationDateTime, setObservationDateTime] = useState<Date>(currentDate);
  const [selectedMoonRashi, setSelectedMoonRashi] = useState<number>(propMoonRashi ?? 0);
  const [selectedLagnaRashi, setSelectedLagnaRashi] = useState<number>(propLagnaRashi ?? 0);
  const [selectedMoonNakshatra, setSelectedMoonNakshatra] = useState<number>(
    propMoonNakshatra ?? (RASHI_NAKSHATRAS[propMoonRashi ?? 0]?.[0] ?? 0)
  );

  // Sync when prop date changes
  useEffect(() => {
    setObservationDateTime(currentDate);
  }, [currentDate]);

  useEffect(() => {
    if (propMoonRashi !== undefined) setSelectedMoonRashi(propMoonRashi);
  }, [propMoonRashi]);

  useEffect(() => {
    if (propMoonNakshatra !== undefined) setSelectedMoonNakshatra(propMoonNakshatra);
  }, [propMoonNakshatra]);

  useEffect(() => {
    if (propLagnaRashi !== undefined) setSelectedLagnaRashi(propLagnaRashi);
  }, [propLagnaRashi]);

  const handleMoonRashiChange = (r: number) => {
    setSelectedMoonRashi(r);
    const allowed = RASHI_NAKSHATRAS[r] || [0, 1, 2];
    if (!allowed.includes(selectedMoonNakshatra)) {
      setSelectedMoonNakshatra(allowed[0]);
    }
  };

  const transitChart: KundaliChartData = useMemo(() => {
    return calculateKundali(observationDateTime, selectedCity, 'D1', ayanamsha);
  }, [observationDateTime, selectedCity, ayanamsha]);

  const moonRashi = selectedMoonRashi;
  const lagnaRashi = selectedLagnaRashi;

  const gocharaResult = useMemo(() => {
    return calculateGochara(moonRashi, lagnaRashi, transitChart.grahas);
  }, [moonRashi, lagnaRashi, transitChart]);

  const sadeSatiTimeline = useMemo(() => {
    return calculateSadeSatiTimeline(observationDateTime, moonRashi, ayanamsha);
  }, [observationDateTime, moonRashi, ayanamsha]);

  const transitMoon = transitChart.grahas.find((g) => g.id === 1);
  const transitMoonRashi = transitMoon ? transitMoon.rashiIdx : 0;
  const transitMoonNakIdx = transitMoon ? transitMoon.nakshatraIdx : 0;
  const todayTarabala = useMemo(
    () => calculateTarabala(selectedMoonNakshatra, transitMoonNakIdx),
    [selectedMoonNakshatra, transitMoonNakIdx]
  );
  const todayChandrabala = useMemo(
    () => calculateChandrabala(moonRashi, transitMoonRashi),
    [moonRashi, transitMoonRashi]
  );

  const { sadeSati, ashtamaShani, kantakaShani, guruBenefic, grahas } = gocharaResult;

  const dateISO = observationDateTime.toISOString().split('T')[0];
  const displayDate = formatDateFull(observationDateTime);

  // Time component helpers
  const hours = observationDateTime.getHours();
  const minutes = observationDateTime.getMinutes();
  const seconds = observationDateTime.getSeconds();

  const updateObservationTime = (newH: number, newM: number, newS: number) => {
    const next = new Date(observationDateTime);
    next.setHours(newH, newM, newS, 0);
    setObservationDateTime(next);
  };

  const stepHours = (offsetHours: number) => {
    const next = new Date(observationDateTime.getTime() + offsetHours * 3600000);
    setObservationDateTime(next);
  };

  const stepDays = (offsetDays: number) => {
    const next = new Date(observationDateTime.getTime() + offsetDays * 86400000);
    setObservationDateTime(next);
  };

  useEffect(() => {
    const handleUpdate = () => {
      setBookmarkUpdateTick((prev) => prev + 1);
    };
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, handleUpdate);
    };
  }, []);

  const showToast = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3000);
  };

  // Check if a specific graha transit is bookmarked
  const checkGrahaBookmarked = (grahaName: string, rashiName: string) => {
    return isTransitBookmarked(grahaName, dateISO, rashiName);
  };

  const handleToggleGrahaBookmark = (g: (typeof grahas)[0]) => {
    const res = toggleTransitBookmark({
      type: 'transit',
      title: `${g.name} Gocara in ${g.transitRashiName}`,
      subtitle: `House ${g.houseFromMoon} from Janma Moon (${RASHIS[moonRashi].en}) • House ${g.houseFromLagna} from Lagna`,
      dateISO,
      displayDate,
      cityName: selectedCity.name,
      cityLat: selectedCity.lat,
      cityLon: selectedCity.lon,
      cityTz: selectedCity.tz,
      tags: ['Gocara', g.name, g.transitRashiName, g.isBeneficTransit ? 'Benefic' : 'Mixed'],
      notes: '',
      transitDetails: {
        grahaName: g.name,
        grahaGlyph: g.glyph,
        transitRashi: g.transitRashiName,
        degreeFormatted: g.degreeFormatted,
        isRetrograde: g.isRetrograde,
        isBeneficTransit: g.isBeneficTransit,
        houseFromMoon: g.houseFromMoon,
        houseFromLagna: g.houseFromLagna,
        transitEffect: g.transitEffect,
        category: 'Standard Transit',
      },
    });

    if (res.bookmarked) {
      showToast(`Bookmarked ${g.name} transit to Saved view!`);
    } else {
      showToast(`Removed ${g.name} transit from Saved view`);
    }
  };

  const handleToggleSadeSatiBookmark = () => {
    const title = sadeSati.isActive 
      ? `Śani Sāḍhe Sātī (${sadeSati.phase})` 
      : 'Śani Transit Influence (Saturn Gocara)';

    const res = toggleTransitBookmark({
      type: 'transit',
      title,
      subtitle: `Evaluated from Janma Moon in ${RASHIS[moonRashi].en}`,
      dateISO,
      displayDate,
      cityName: selectedCity.name,
      tags: ['Saturn', 'Sade Sati', sadeSati.isActive ? 'Active' : 'Neutral'],
      notes: '',
      transitDetails: {
        grahaName: 'Śani (Saturn)',
        grahaGlyph: '♄',
        transitRashi: RASHIS[moonRashi].en,
        isBeneficTransit: !sadeSati.isActive,
        category: 'Sade Sati',
        transitEffect: sadeSati.description,
        remedy: sadeSati.remedy,
      },
    });

    if (res.bookmarked) {
      showToast('Bookmarked Sade Sati influence to Saved view!');
    } else {
      showToast('Removed Sade Sati from Saved view');
    }
  };

  const isSadeSatiBookmarked = isTransitBookmarked('Śani (Saturn)', dateISO);

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedbackMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 px-4 py-2.5 rounded-xl font-semibold shadow-2xl flex items-center gap-2 text-sm border border-amber-300 animate-in fade-in slide-in-from-bottom-2">
          <BookmarkCheck className="w-4 h-4 text-slate-950 fill-slate-950" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* 0. Observation Date & Exact Time Bar with Steppers */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Left: Date & Time Picker */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Transit Moment:</span>
          </div>

          {/* Date Input */}
          <div className="flex items-center bg-slate-950/80 border border-slate-700 rounded-lg px-2.5 py-1 text-xs">
            <DatePickerField
              date={observationDateTime}
              onChange={(val) => {
                const [y, m, d] = val.split('-').map(Number);
                const next = new Date(observationDateTime);
                next.setFullYear(y, m - 1, d);
                setObservationDateTime(next);
              }}
              title="Select Transit Date"
              iconClassName="w-3.5 h-3.5 text-amber-400"
            />
          </div>

          {/* Time Input (HH:MM:SS) */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-mono">
            <span className="text-slate-400 text-[10px] uppercase font-bold mr-1">Time:</span>
            <input
              type="number"
              min="0"
              max="23"
              value={hours.toString().padStart(2, '0')}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateObservationTime(isNaN(val) ? 0 : Math.min(23, Math.max(0, val)), minutes, seconds);
              }}
              className="w-7 bg-transparent text-center focus:bg-slate-800 rounded focus:outline-none text-amber-300 font-bold"
              title="Hour (00-23)"
            />
            <span className="text-slate-500">:</span>
            <input
              type="number"
              min="0"
              max="59"
              value={minutes.toString().padStart(2, '0')}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateObservationTime(hours, isNaN(val) ? 0 : Math.min(59, Math.max(0, val)), seconds);
              }}
              className="w-7 bg-transparent text-center focus:bg-slate-800 rounded focus:outline-none text-amber-200"
              title="Minute (00-59)"
            />
            <span className="text-slate-500">:</span>
            <input
              type="number"
              min="0"
              max="59"
              value={seconds.toString().padStart(2, '0')}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateObservationTime(hours, minutes, isNaN(val) ? 0 : Math.min(59, Math.max(0, val)));
              }}
              className="w-7 bg-transparent text-center focus:bg-slate-800 rounded focus:outline-none text-slate-400"
              title="Second (00-59)"
            />
          </div>

          {/* Steppers */}
          <div className="flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => stepDays(-1)}
              className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
              title="Back 1 day"
            >
              -1d
            </button>
            <button
              type="button"
              onClick={() => stepHours(-1)}
              className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
              title="Back 1 hour"
            >
              -1h
            </button>
            <button
              type="button"
              onClick={() => stepHours(1)}
              className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
              title="Forward 1 hour"
            >
              +1h
            </button>
            <button
              type="button"
              onClick={() => stepDays(1)}
              className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[11px]"
              title="Forward 1 day"
            >
              +1d
            </button>
            <button
              type="button"
              onClick={() => setObservationDateTime(new Date())}
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors font-semibold text-[11px]"
              title="Reset to now"
            >
              Now
            </button>
          </div>
        </div>

        {/* Right: Natal Reference Signs (Moon, Nakshatra & Lagna) */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold">Janma Rashi:</span>
            <select
              value={selectedMoonRashi}
              onChange={(e) => handleMoonRashiChange(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-amber-300 font-semibold focus:outline-none"
            >
              {RASHIS.map((r, i) => (
                <option key={r.idx} value={i} className="bg-slate-900 text-slate-100">
                  {r.en}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold">Janma Nakshatra:</span>
            <select
              value={selectedMoonNakshatra}
              onChange={(e) => setSelectedMoonNakshatra(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-blue-300 font-semibold focus:outline-none"
            >
              {(RASHI_NAKSHATRAS[selectedMoonRashi] || [0, 1, 2]).map((nIdx) => (
                <option key={nIdx} value={nIdx} className="bg-slate-900 text-slate-100">
                  {NAKSHATRAS[nIdx].en}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold">Lagna:</span>
            <select
              value={selectedLagnaRashi}
              onChange={(e) => setSelectedLagnaRashi(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 font-medium focus:outline-none"
            >
              {RASHIS.map((r, i) => (
                <option key={r.idx} value={i} className="bg-slate-900 text-slate-100">
                  {r.en}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 0. Today's Tarabala, Chandrabala & Sade Sati Periods */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Today's Tarabala */}
        <div className={`rounded-2xl p-4 border shadow-md ${
          todayTarabala.auspicious
            ? 'bg-emerald-950/20 border-emerald-500/40'
            : 'bg-rose-950/20 border-rose-500/40'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Tarabala ({displayDate})
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
              todayTarabala.auspicious
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}>
              {todayTarabala.auspicious ? 'Auspicious' : 'Avoid / Caution'}
            </span>
          </div>
          <div className="font-heading text-lg font-bold text-slate-100">
            {todayTarabala.taraName} <span className="text-xs font-normal text-slate-400">(Tara {todayTarabala.taraNum}/9 • Paryaya {todayTarabala.paryaya})</span>
          </div>
          <div className="text-xs text-slate-300 mt-1">
            Transit Moon: <strong className="text-blue-300">{NAKSHATRAS[transitMoonNakIdx].en}</strong> (from Janma {NAKSHATRAS[selectedMoonNakshatra].en})
          </div>
        </div>

        {/* Today's Chandrabala */}
        <div className={`rounded-2xl p-4 border shadow-md ${
          todayChandrabala.status === 'auspicious'
            ? 'bg-emerald-950/20 border-emerald-500/40'
            : todayChandrabala.status === 'neutral'
            ? 'bg-amber-950/20 border-amber-500/40'
            : 'bg-rose-950/20 border-rose-500/40'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Chandrabala ({displayDate})
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${
              todayChandrabala.status === 'auspicious'
                ? 'bg-emerald-500/20 text-emerald-300'
                : todayChandrabala.status === 'neutral'
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}>
              {todayChandrabala.house === 8 ? 'Chandrashtama (8th)' : todayChandrabala.status}
            </span>
          </div>
          <div className="font-heading text-lg font-bold text-slate-100">
            House {todayChandrabala.house} from Janma Rashi
          </div>
          <div className="text-xs text-slate-300 mt-1">
            Transit Moon in <strong className="text-amber-200">{RASHIS[transitMoonRashi].en}</strong> (from {RASHIS[moonRashi].en})
          </div>
        </div>

        {/* Sade Sati Period Timeline */}
        <div className="rounded-2xl p-4 border bg-slate-900/90 border-amber-500/30 shadow-md">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Sade Sati Periods ({RASHIS[moonRashi].en})
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
              sadeSatiTimeline.isActiveNow
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-slate-800 text-slate-300'
            }`}>
              {sadeSatiTimeline.isActiveNow ? sadeSatiTimeline.activePhase : 'Next Cycle'}
            </span>
          </div>
          <div className="space-y-1 text-[11px] text-slate-300 mt-1">
            <div className="flex justify-between">
              <span className="text-slate-400">1. Rising ({sadeSatiTimeline.risingRashi}):</span>
              <span className="font-mono text-slate-100">
                {sadeSatiTimeline.risingStart ? formatDateFull(sadeSatiTimeline.risingStart) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">2. Peak ({sadeSatiTimeline.peakRashi}):</span>
              <span className="font-mono text-amber-200">
                {sadeSatiTimeline.peakStart ? formatDateFull(sadeSatiTimeline.peakStart) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">3. Setting ({sadeSatiTimeline.settingRashi}):</span>
              <span className="font-mono text-slate-100">
                {sadeSatiTimeline.settingStart ? formatDateFull(sadeSatiTimeline.settingStart) : '—'}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-800">
              <span className="text-slate-400">Ends:</span>
              <span className="font-mono text-emerald-300 font-semibold">
                {sadeSatiTimeline.endDate ? formatDateFull(sadeSatiTimeline.endDate) : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Sade Sati & Special Transits Hero */}
      <div className={`rounded-2xl p-5 border shadow-xl relative overflow-hidden ${
        sadeSati.isActive 
          ? 'bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-900 border-rose-500/40' 
          : 'bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border-emerald-500/40'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                sadeSati.isActive 
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' 
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}>
                {sadeSati.isActive ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                {sadeSati.isActive ? `Sāḍhe Sātī Active: ${sadeSati.phase}` : 'No Active Sāḍhe Sātī'}
              </span>
              <span className="text-xs text-slate-400">
                Natal Moon in <strong className="text-slate-200">{RASHIS[moonRashi].en}</strong>
              </span>

              {/* Bookmark Sade Sati Action */}
              <button
                onClick={handleToggleSadeSatiBookmark}
                className={`text-xs px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 transition cursor-pointer ${
                  isSadeSatiBookmarked
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {isSadeSatiBookmarked ? (
                  <>
                    <BookmarkCheck className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3 h-3 text-slate-400" />
                    <span>Bookmark Transit</span>
                  </>
                )}
              </button>
            </div>

            <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-100">
              {sadeSati.isActive ? `Śani Sāḍhe Sātī — ${sadeSati.phase}` : 'Saturn Transit in Auspicious / Neutral House'}
            </h2>

            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              {sadeSati.description}
            </p>

            <div className="mt-3 text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-slate-300 inline-block">
              <span className="text-amber-400 font-semibold">Classical Remedy: </span>
              {sadeSati.remedy}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 min-w-[200px]">
            <div className={`p-2.5 rounded-xl border text-xs ${
              ashtamaShani 
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-200' 
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <div className="font-bold">Aṣṭama Śani (8th House)</div>
              <div className="text-[11px]">{ashtamaShani ? 'Active Challenge' : 'Not Active'}</div>
            </div>

            <div className={`p-2.5 rounded-xl border text-xs ${
              kantakaShani 
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-200' 
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <div className="font-bold">Kaṇṭaka Śani (4th/10th)</div>
              <div className="text-[11px]">{kantakaShani ? 'Active Transit' : 'Not Active'}</div>
            </div>

            <div className={`p-2.5 rounded-xl border text-xs ${
              guruBenefic 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' 
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <div className="font-bold">Guru Gocara (Jupiter)</div>
              <div className="text-[11px]">{guruBenefic ? 'Benefic Ingress' : 'Mixed Ingress'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Planetary Transits Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl overflow-x-auto">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
          <h3 className="font-heading font-semibold text-sm text-slate-100 flex items-center gap-2">
            <Share2 className="w-4 h-4 text-amber-400" />
            <span>Real-Time Planetary Transit Influences (Gocara)</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Evaluated from Janma Rāśi ({RASHIS[moonRashi].en})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {grahas.map((g) => {
            const isBm = checkGrahaBookmarked(g.name, g.transitRashiName);
            return (
              <div 
                key={g.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between transition-colors ${
                  g.isBeneficTransit 
                    ? 'bg-slate-900/80 border-emerald-500/30 hover:border-emerald-500/50' 
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 font-bold text-slate-100 text-sm">
                      <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-amber-400">
                        {g.glyph}
                      </span>
                      <span>{g.name}</span>
                      {g.isRetrograde && (
                        <span className="text-[9px] bg-rose-500/20 text-rose-300 px-1 rounded font-bold">
                          R
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase ${
                        g.isBeneficTransit 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {g.isBeneficTransit ? 'Benefic' : 'Mixed'}
                      </span>

                      {/* Bookmark Icon Button */}
                      <button
                        onClick={() => handleToggleGrahaBookmark(g)}
                        title={isBm ? "Remove transit from Saved bookmarks" : "Save transit influence to Bookmarks"}
                        className={`p-1 rounded-lg border transition cursor-pointer ${
                          isBm 
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10' 
                            : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border-slate-700'
                        }`}
                      >
                        {isBm ? (
                          <BookmarkCheck className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 font-medium">
                    Transiting {g.transitRashiName} ({g.degreeFormatted})
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                    <span>From Moon: <strong className="text-amber-300">House {g.houseFromMoon}</strong></span>
                    <span>•</span>
                    <span>From Lagna: <strong className="text-slate-200">House {g.houseFromLagna}</strong></span>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                    {g.transitEffect}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
