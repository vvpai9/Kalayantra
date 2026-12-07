import React, { useState, useMemo } from 'react';
import { Flame, Calendar, CheckCircle2, XCircle, AlertTriangle, Sparkles, Table } from 'lucide-react';
import { AyanamshaMode, CityInfo, Language } from '../types/kalayantra';
import { DEFAULT_CITY, NAKSHATRAS, RASHIS, VAARAS } from '../engine/kosha';
import { pickLang, tr } from '../engine/i18n';
import {
  AGNIVASA_FORMULA_DESC,
  AGNIVASA_SHLOKA,
  buildAgnivasaTable,
  buildTarabalaChakra,
  calculateAgnikaryaMuhurtas,
  MuhurtaEventType,
  PARYAYA_NAMES,
} from '../engine/agnikarya';

interface AgnikaryaViewProps {
  currentDate?: Date;
  city?: CityInfo;
  ayanamsha?: AyanamshaMode;
  language?: Language;
}

// Classical Rashi -> Nakshatra mapping (each 30° Rashi spans 2.25 Nakshatras = 3 possible Nakshatras)
const RASHI_NAKSHATRAS: number[][] = [
  [0, 1, 2],     // 0 Mesha: Ashwini, Bharani, Krittika
  [2, 3, 4],     // 1 Vrishabha: Krittika, Rohini, Mrigashira
  [4, 5, 6],     // 2 Mithuna: Mrigashira, Ardra, Punarvasu
  [6, 7, 8],     // 3 Karka: Punarvasu, Pushya, Ashlesha
  [9, 10, 11],   // 4 Simha: Magha, Purva Phalguni, Uttara Phalguni
  [11, 12, 13],  // 5 Kanya: Uttara Phalguni, Hasta, Chitra
  [13, 14, 15],  // 6 Tula: Chitra, Swati, Vishakha
  [15, 16, 17],  // 7 Vrishchika: Vishakha, Anuradha, Jyeshtha
  [18, 19, 20],  // 8 Dhanu: Mula, Purva Ashadha, Uttara Ashadha
  [20, 21, 22],  // 9 Makara: Uttara Ashadha, Shravana, Dhanishtha
  [22, 23, 24],  // 10 Kumbha: Dhanishtha, Shatabhisha, Purva Bhadrapada
  [24, 25, 26],  // 11 Meena: Purva Bhadrapada, Uttara Bhadrapada, Revati
];

export const AgnikaryaView: React.FC<AgnikaryaViewProps> = ({
  currentDate = new Date(),
  city = DEFAULT_CITY,
  ayanamsha = 'raman',
  language = 'en',
}) => {
  const t = (s: string) => tr(s, language);
  const [eventType, setEventType] = useState<MuhurtaEventType>('general');
  const [janmaRashi, setJanmaRashi] = useState<number>(0);
  const [janmaNakshatra, setJanmaNakshatra] = useState<number>(0);
  const [partnerRashi, setPartnerRashi] = useState<number>(0);
  const [partnerNakshatra, setPartnerNakshatra] = useState<number>(0);
  const [scanDays, setScanDays] = useState<number>(15);
  const [suitableOnly, setSuitableOnly] = useState<boolean>(false);
  const [subTab, setSubTab] = useState<'muhurta' | 'tarabala' | 'agnivasa'>('muhurta');

  const allowedNakshatras = RASHI_NAKSHATRAS[janmaRashi] || [0, 1, 2];
  const allowedPartnerNakshatras = RASHI_NAKSHATRAS[partnerRashi] || [0, 1, 2];

  const handleRashiChange = (newRashi: number) => {
    setJanmaRashi(newRashi);
    const validNaks = RASHI_NAKSHATRAS[newRashi] || [0, 1, 2];
    if (!validNaks.includes(janmaNakshatra)) {
      setJanmaNakshatra(validNaks[0]);
    }
  };

  const handlePartnerRashiChange = (newRashi: number) => {
    setPartnerRashi(newRashi);
    const validNaks = RASHI_NAKSHATRAS[newRashi] || [0, 1, 2];
    if (!validNaks.includes(partnerNakshatra)) {
      setPartnerNakshatra(validNaks[0]);
    }
  };

  const scanResult = useMemo(
    () =>
      calculateAgnikaryaMuhurtas(
        currentDate,
        city,
        ayanamsha,
        janmaRashi,
        janmaNakshatra,
        scanDays,
        eventType,
        eventType === 'vivaha' ? partnerRashi : undefined,
        eventType === 'vivaha' ? partnerNakshatra : undefined
      ),
    [currentDate, city, ayanamsha, janmaRashi, janmaNakshatra, scanDays, eventType, partnerRashi, partnerNakshatra]
  );

  const tarabalaChakra = useMemo(() => buildTarabalaChakra(janmaNakshatra), [janmaNakshatra]);
  const agnivasaTable = useMemo(() => buildAgnivasaTable(), []);

  const displayedDays = suitableOnly ? scanResult.suitableDays : scanResult.days;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs bg-amber-500/20 text-amber-300 font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            {t('Muhurta Selector')}
          </span>
          <span className="text-xs text-slate-400">
            {t('Tarabala Chakra')} · {t('Chandrabala')} · {eventType === 'general' ? t('Agnivasa') : t('Gurubala')} ({city.name})
          </span>
        </div>
        <h2 className="font-heading text-xl font-bold text-amber-100">
          {t('Muhurta Selector')}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Select an event type, Janma Rāśi, and Janma Nakṣatra to find auspicious dates and time windows using classical Muhūrta rules (including Gurubala for Vivāha, Upanayana, and Gṛha Praveśa).
        </p>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-amber-300/80 mb-1">
              {t('Event Type')}
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as MuhurtaEventType)}
              className="w-full bg-slate-950/80 border border-amber-500/30 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
            >
              <option value="general">General (Agnikarya / Homa)</option>
              <option value="vivaha">Vivaha (Marriage)</option>
              <option value="upanayana">Upanayana (Sacred Thread)</option>
              <option value="griha_pravesha">Griha Pravesha (Housewarming)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-amber-300/80 mb-1">
              {eventType === 'vivaha' ? 'Vara (Groom) Rashi' : t('Janma Rashi')}
            </label>
            <select
              value={janmaRashi}
              onChange={(e) => handleRashiChange(Number(e.target.value))}
              className="w-full bg-slate-950/80 border border-amber-500/30 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {RASHIS.map((r, idx) => (
                <option key={idx} value={idx}>
                  {idx + 1}. {pickLang(r, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-amber-300/80 mb-1">
              {eventType === 'vivaha' ? 'Vara (Groom) Nakshatra' : t('Janma Nakshatra')} ({pickLang(RASHIS[janmaRashi], language)})
            </label>
            <select
              value={janmaNakshatra}
              onChange={(e) => setJanmaNakshatra(Number(e.target.value))}
              className="w-full bg-slate-950/80 border border-amber-500/30 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {allowedNakshatras.map((idx) => {
                const n = NAKSHATRAS[idx];
                return (
                  <option key={idx} value={idx}>
                    {idx + 1}. {pickLang(n, language)}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-amber-300/80 mb-1">
              {t('Scan Window')}
            </label>
            <select
              value={scanDays}
              onChange={(e) => setScanDays(Number(e.target.value))}
              className="w-full bg-slate-950/80 border border-amber-500/30 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {[7, 15, 30, 45, 60].map((d) => (
                <option key={d} value={d}>
                  Next {d} days
                </option>
              ))}
            </select>
          </div>
        </div>

        {eventType === 'vivaha' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-amber-500/20">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-rose-300/90 mb-1">
                Vadhu (Bride) Rashi
              </label>
              <select
                value={partnerRashi}
                onChange={(e) => handlePartnerRashiChange(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-rose-500/30 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-400"
              >
                {RASHIS.map((r, idx) => (
                  <option key={idx} value={idx}>
                    {idx + 1}. {pickLang(r, language)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-rose-300/90 mb-1">
                Vadhu (Bride) Nakshatra ({pickLang(RASHIS[partnerRashi], language)})
              </label>
              <select
                value={partnerNakshatra}
                onChange={(e) => setPartnerNakshatra(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-rose-500/30 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-400"
              >
                {allowedPartnerNakshatras.map((idx) => {
                  const n = NAKSHATRAS[idx];
                  return (
                    <option key={idx} value={idx}>
                      {idx + 1}. {pickLang(n, language)}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setSubTab('muhurta')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'muhurta'
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-900/70 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            {t('Suitable Days')} ({scanResult.suitableDays.length}/{scanResult.days.length})
          </button>
          <button
            onClick={() => setSubTab('tarabala')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'tarabala'
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-900/70 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t('Tarabala Chakra')} (9×3)
          </button>
          <button
            onClick={() => setSubTab('agnivasa')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'agnivasa'
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-900/70 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            Agnivāsa Formula & Table (30×7)
          </button>
        </div>

        {subTab === 'muhurta' && (
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={suitableOnly}
              onChange={(e) => setSuitableOnly(e.target.checked)}
              className="accent-amber-500"
            />
            Suitable days only
          </label>
        )}
      </div>

      {/* Tab 1: Muhurta Selector */}
      {subTab === 'muhurta' && (
        <div className="space-y-3">
          {displayedDays.map((day) => {
            const borderClass =
              day.verdict === 'uttama'
                ? 'border-emerald-500/50 bg-emerald-950/15'
                : day.verdict === 'madhyama'
                  ? 'border-amber-500/50 bg-amber-950/15'
                  : 'border-slate-800 bg-slate-900/60';
            const badgeClass =
              day.verdict === 'uttama'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : day.verdict === 'madhyama'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40';

            return (
              <div key={day.dateStr} className={`rounded-2xl border p-4 space-y-3 ${borderClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-100">{day.dateStr}</span>
                    <span className="text-slate-400 text-sm ml-2">
                      {day.vaara} · {day.masa} {day.paksha} {day.tithi}
                    </span>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeClass}`}>
                    {day.verdictLabel} ({day.score}/100)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {day.eventType === 'general' || !day.gurubala ? (
                    <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
                      <div className="text-slate-400 uppercase text-[10px] tracking-wider">Agnivāsa</div>
                      <div className={`font-semibold mt-0.5 ${day.agnivasa.auspicious ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {day.agnivasa.locationLabel}
                      </div>
                      <div className="text-slate-500 mt-0.5">{day.agnivasa.formula}</div>
                    </div>
                  ) : (
                    <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
                      <div className="text-slate-400 uppercase text-[10px] tracking-wider">Gurubala</div>
                      <div className={`font-semibold mt-0.5 ${
                        day.gurubala.status === 'auspicious'
                          ? 'text-emerald-400'
                          : day.gurubala.status === 'remedy'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }`}>
                        House {day.gurubala.house} ({day.gurubala.status})
                      </div>
                      <div className="text-slate-500 mt-0.5">Transit Guru in {day.gurubala.guruRashi}</div>
                    </div>
                  )}

                  <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
                    <div className="text-slate-400 uppercase text-[10px] tracking-wider">Tārābala</div>
                    <div className={`font-semibold mt-0.5 ${day.tarabala.auspicious ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {day.tarabala.taraName} ({day.tarabala.taraDevanagari})
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {day.nakshatra} · {day.tarabala.paryayaName}
                    </div>
                  </div>

                  <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
                    <div className="text-slate-400 uppercase text-[10px] tracking-wider">Chandrabala</div>
                    <div className={`font-semibold mt-0.5 ${day.chandrabala.auspicious ? 'text-emerald-400' : 'text-rose-400'}`}>
                      House {day.chandrabala.house} ({day.chandrabala.status})
                    </div>
                    <div className="text-slate-500 mt-0.5">Transit Moon in {day.moonRashi}</div>
                  </div>
                </div>

                {day.eventType === 'vivaha' && day.partnerGurubala && day.partnerTarabala && day.partnerChandrabala && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="bg-slate-950/60 rounded-xl p-3 border border-rose-900/40">
                      <div className="text-rose-300/80 uppercase text-[10px] tracking-wider">Vadhu Gurubala</div>
                      <div className={`font-semibold mt-0.5 ${
                        day.partnerGurubala.status === 'auspicious'
                          ? 'text-emerald-400'
                          : day.partnerGurubala.status === 'remedy'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }`}>
                        House {day.partnerGurubala.house} ({day.partnerGurubala.status})
                      </div>
                      <div className="text-slate-500 mt-0.5">Transit Guru in {day.partnerGurubala.guruRashi}</div>
                    </div>
                    <div className="bg-slate-950/60 rounded-xl p-3 border border-rose-900/40">
                      <div className="text-rose-300/80 uppercase text-[10px] tracking-wider">Vadhu Tārābala</div>
                      <div className={`font-semibold mt-0.5 ${day.partnerTarabala.auspicious ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {day.partnerTarabala.taraName} ({day.partnerTarabala.taraDevanagari})
                      </div>
                      <div className="text-slate-500 mt-0.5">{day.nakshatra} · {day.partnerTarabala.paryayaName}</div>
                    </div>
                    <div className="bg-slate-950/60 rounded-xl p-3 border border-rose-900/40">
                      <div className="text-rose-300/80 uppercase text-[10px] tracking-wider">Vadhu Chandrabala</div>
                      <div className={`font-semibold mt-0.5 ${day.partnerChandrabala.auspicious ? 'text-emerald-400' : 'text-rose-400'}`}>
                        House {day.partnerChandrabala.house} ({day.partnerChandrabala.status})
                      </div>
                      <div className="text-slate-500 mt-0.5">Transit Moon in {day.moonRashi}</div>
                    </div>
                  </div>
                )}

                {day.suitable && day.muhurtaLagnas && day.muhurtaLagnas.length > 0 && (
                  <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      Exact Muhurta Lagna Windows (Rashi & Time)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {day.muhurtaLagnas.map((lg, idx) => (
                        <span
                          key={idx}
                          title={lg.note}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border ${
                            lg.quality === 'uttama'
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40'
                              : 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                          }`}
                        >
                          <strong>{lg.rashiName}</strong> ({lg.rashiWestern}) · <span className="font-mono">{lg.startTime} – {lg.endTime}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(day.blockingReasons.length > 0 || day.cautions.length > 0) && (
                  <div className="flex items-start gap-2 text-xs text-amber-300/90 bg-amber-950/30 border border-amber-500/20 rounded-xl p-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                    <div>{[...day.blockingReasons, ...day.cautions].join(' · ')}</div>
                  </div>
                )}

                {day.suitable && day.recommendedWindows.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {day.recommendedWindows.map((w, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-lg"
                      >
                        {w.name}: <span className="font-mono">{w.time}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Tarabala Chakra */}
      {subTab === 'tarabala' && (
        <div className="bg-slate-900/70 border border-amber-500/25 rounded-2xl p-5 overflow-x-auto">
          <h3 className="font-heading text-base font-bold text-amber-200 mb-3">
            Tārābala Chakra for {NAKSHATRAS[janmaNakshatra].en} ({NAKSHATRAS[janmaNakshatra].devanagari})
          </h3>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-amber-300/80 uppercase text-[10px]">
                <th className="py-2 pr-3">Tara</th>
                {PARYAYA_NAMES.map((p) => (
                  <th key={p} className="py-2 px-3">{p}</th>
                ))}
                <th className="py-2 pl-3">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {tarabalaChakra.map((row) => (
                <tr key={row.tara.code} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                  <td className="py-2.5 pr-3 font-semibold text-slate-100">
                    {row.tara.num}. {row.tara.en} <span className="text-amber-400/80 font-normal">({row.tara.devanagari})</span>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">{row.tara.effect}</div>
                  </td>
                  {row.nakshatras.map((n) => (
                    <td key={n.idx} className="py-2.5 px-3 text-slate-300">{n.name}</td>
                  ))}
                  <td className="py-2.5 pl-3">
                    {row.tara.auspicious ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Śubha
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                        <XCircle className="w-3.5 h-3.5" /> Avoid
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Agnivasa Formula & 30x7 Lookup Table */}
      {subTab === 'agnivasa' && (
        <div className="space-y-4">
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-4 space-y-1.5">
            <div className="font-indic text-amber-300 text-sm">{AGNIVASA_SHLOKA}</div>
            <div className="text-xs text-slate-300">{AGNIVASA_FORMULA_DESC}</div>
          </div>

          <div className="bg-slate-900/70 border border-amber-500/25 rounded-2xl p-4 overflow-x-auto">
            <table className="w-full text-[11px] text-center border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-amber-300/80">
                  <th className="py-2 px-2 text-left">Tithi (1–30)</th>
                  {VAARAS.map((v, i) => (
                    <th key={i} className="py-2 px-2">{v.en.slice(0, 3)} ({i + 1})</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agnivasaTable.map((row) => (
                  <tr key={row.tithiIdx} className="border-b border-slate-800/50">
                    <td className="py-1.5 px-2 text-left font-medium text-slate-200 whitespace-nowrap">
                      {row.tithiNum30}. {row.paksha[0]}-{row.tithiName}
                    </td>
                    {row.cells.map((c) => (
                      <td key={c.vaaraIdx} className="py-1 px-1">
                        <span
                          className={`inline-block w-full py-0.5 rounded font-semibold ${
                            c.locationCode === 'prithivi'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : c.locationCode === 'akasha'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {c.locationCode === 'prithivi' ? 'Pṛthivī ✓' : c.locationCode === 'akasha' ? 'Ākāśa' : 'Pātāla'}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
