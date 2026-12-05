import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  HelpCircle,
  Compass,
  Calculator,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from 'lucide-react';
import { VIDYA_CATEGORIES, searchVidya } from '../engine/vidya';
import { Language, VidyaConcept } from '../types/kalayantra';
import { pickLang, tr } from '../engine/i18n';

interface BeginnerGuide {
  brief: string;
  whatItIs: string;
  whyItMatters: string;
  howToCalculate: string;
}

const BEGINNER_GUIDES: Record<string, BeginnerGuide> = {
  tithi: {
    brief: 'A Tithi is a Vedic lunar day — the time it takes for the Moon to move 12° ahead of the Sun.',
    whatItIs:
      'Unlike a solar day (sunrise to sunrise, ~24 hours), a Tithi tracks the changing phase of the Moon relative to the Sun. There are 30 Tithis in one lunar month: 15 in the waxing bright half (Shukla Paksha, ending in Purnima) and 15 in the waning dark half (Krishna Paksha, ending in Amavasya).',
    whyItMatters:
      'Almost all Hindu festivals, Vratas (like Ekadashi, Sankashti, Shivaratri), and personal observances (Janmadin, Shraddha) are anchored to Tithis rather than fixed Gregorian dates. Because the Moon orbits in an ellipse, a Tithi can last anywhere from ~19 to ~26 hours, causing occasional Kshaya (skipped) or Vriddhi (repeated) Tithis.',
    howToCalculate:
      'Step 1: Find the sidereal (or tropical) ecliptic longitude of the Moon (M) and the Sun (S).\nStep 2: Compute the angular separation: Diff = (M − S + 360°) mod 360°.\nStep 3: Divide by 12° and take the integer part (0 to 29). 0–14 are Shukla Pratipada to Purnima; 15–29 are Krishna Pratipada to Amavasya.',
  },
  nakshatra: {
    brief: 'A Nakshatra is one of 27 lunar star-mansions dividing the 360° zodiac into equal 13° 20\' arcs.',
    whatItIs:
      'As the Moon orbits Earth once every ~27.3 days, it passes through 27 distinct star regions called Nakshatras (starting from Ashwini and ending at Revati). Each Nakshatra is further split into 4 quarters called Padas (3° 20\' each).',
    whyItMatters:
      'Your birth Nakshatra (Janma Nakshatra) determines your Vimshottari Dasha timeline, Tarabala compatibility for daily activities and Homas, Ashtakoota marriage compatibility, and traditional naming syllables.',
    howToCalculate:
      'Step 1: Take the Moon\'s sidereal longitude (0° to 360°).\nStep 2: Divide by 13.3333° (13° 20\'). The integer part (0–26) gives the Nakshatra.\nStep 3: Divide the remainder by 3.3333° (3° 20\') and add 1 to get the Pada (1–4).',
  },
  yoga: {
    brief: 'A Panchanga Yoga is the combined daily angular sum of the Sun and Moon divided into 27 segments.',
    whatItIs:
      'Yoga literally means "union". It measures the joint longitudinal progress of the Sun and Moon along the zodiac, cycling through 27 named Yogas (Vishkambha to Vaidhriti).',
    whyItMatters:
      'Each Yoga carries a classical auspicious (Shubha) or cautious (Ashubha) quality used in Muhurta selection to judge the overall harmony of a day for starting new work or rituals.',
    howToCalculate:
      'Step 1: Add the sidereal longitudes of the Sun (S) and Moon (M): Sum = (S + M) mod 360°.\nStep 2: Divide Sum by 13° 20\' (13.3333°). The integer part (0–26) gives the active Yoga.',
  },
  karana: {
    brief: 'A Karana is half of a Tithi — every 6° of Moon–Sun angular separation.',
    whatItIs:
      'Because each Tithi spans 12°, it contains exactly two Karanas of 6° each. There are 11 Karana names in total: 7 movable (Chara) Karanas that repeat 8 times across the month, and 4 fixed (Sthira) Karanas that occur only once around Amavasya.',
    whyItMatters:
      'Karana refines timing within a Tithi. For example, Vishti Karana (also called Bhadra) is classically avoided for auspicious beginnings, whereas Bava, Balava, and Taitila are considered supportive.',
    howToCalculate:
      'Step 1: Compute Diff = (Moon − Sun + 360°) mod 360°.\nStep 2: Divide by 6° to get the sequence index (0 to 59).\nStep 3: Index 0 = Kintughna; indices 1–56 cycle through Bava, Balava, Kaulava, Taitila, Gara, Vanija, Vishti; indices 57–59 = Shakuni, Chatushpada, Naga.',
  },
  vaara: {
    brief: 'A Vaara is the Vedic weekday, running from one local sunrise to the next sunrise.',
    whatItIs:
      'The seven weekdays (Ravi/Sunday through Shani/Saturday) are named after the seven classical visible planets (Grahas) in the order of the first Hora (planetary hour) at sunrise.',
    whyItMatters:
      'In Panchanga calculations, the Vedic day changes at local sunrise — not midnight. Vaara combines with Tithi and Nakshatra to form special yogas like Amritasiddhi Yoga and determines Agnivasa.',
    howToCalculate:
      'Step 1: Compare the observation time with local sunrise.\nStep 2: If the time is at or after sunrise, use the civil weekday; if before sunrise, use the previous day\'s weekday.',
  },
  ayanamsha: {
    brief: 'Ayanamsha is the angular shift between the seasonal (Tropical) zodiac and the fixed-star (Sidereal) zodiac.',
    whatItIs:
      'Because Earth\'s axis slowly wobbles (precession of the equinoxes at ~50.3" per year), the Spring Equinox point drifts backward against the background constellations. The accumulated drift (~24.23° today for Lahiri, ~22.79° for B.V. Raman) is the Ayanamsha.',
    whyItMatters:
      'Vedic astronomy (Nirayana) anchors signs and Nakshatras to the fixed stars. Subtracting the chosen Ayanamsha from tropical planetary longitudes yields exact sidereal positions used in Panchanga and Kundali.',
    howToCalculate:
      'Step 1: Obtain the tropical ecliptic longitude of a planet.\nStep 2: Compute the Ayanamsha for the date under the chosen system (e.g., Lahiri / Chitrapaksha or B.V. Raman).\nStep 3: Sidereal Longitude = (Tropical Longitude − Ayanamsha + 360°) mod 360°.',
  },
  lagna: {
    brief: 'Lagna (Ascendant) is the exact zodiac sign and degree rising on the eastern horizon at a given time and place.',
    whatItIs:
      'As Earth rotates once every 24 hours, all 12 zodiac signs rise over the eastern horizon, spending roughly 2 hours each. The sign rising at the exact moment of birth (or sunrise) becomes the 1st House (Lagna) of the Kundali.',
    whyItMatters:
      'Lagna anchors the entire house structure (Bhavas 1–12) of a horoscope, defining which planets rule which life areas (health, family, career, dharma).',
    howToCalculate:
      'Step 1: Compute Local Sidereal Time (LST) from Greenwich Sidereal Time + geographic longitude.\nStep 2: Solve the spherical trigonometry equation using LST, observer latitude, and Earth\'s axial tilt (obliquity) to get the tropical ascendant.\nStep 3: Subtract Ayanamsha to get the sidereal Lagna.',
  },
};

function buildBeginnerGuide(concept: VidyaConcept): BeginnerGuide {
  const key = concept.id.toLowerCase();
  if (BEGINNER_GUIDES[key]) {
    return BEGINNER_GUIDES[key];
  }
  const summaryText = concept.summary?.en || concept.meaning || '';
  const firstSentence = summaryText.split(/(?<=[.!?])\s+/)[0] || summaryText;
  return {
    brief: firstSentence || `${concept.title.en} is a core concept in Vedic astronomy and Jyotisha.`,
    whatItIs: concept.meaning || summaryText || `${concept.title.en} defines an astronomical or calendrical measure in the Vedic Panchanga system.`,
    whyItMatters: concept.source
      ? `Grounded in classical tradition (${concept.source}), ${concept.title.en} is used to interpret timing, planetary strength, or calendrical alignment in everyday practice.`
      : `${concept.title.en} helps determine auspicious timing, planetary relationships, and calendrical accuracy in Vedic Jyotisha.`,
    howToCalculate: concept.formula
      ? `Use the astronomical relation shown below with sidereal planetary longitudes and local sunrise/coordinates for the chosen date and location.`
      : `Evaluate using the date, local coordinates, and sidereal positions computed by Kalayantra.`,
  };
}

export const KalaVidyaView: React.FC<{ language?: Language }> = ({ language = 'en' }) => {
  const t = (s: string) => tr(s, language);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'brief' | 'detailed'>('brief');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const concepts = useMemo(() => {
    return searchVidya(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  const toggleCard = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-amber-500/20 text-amber-300 font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                KalaVidya — Beginner&apos;s Guide &amp; Reference
              </span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-100">
              Understand Vedic Astronomy &amp; Panchanga Concepts
            </h2>
            <p className="text-xs text-slate-300 mt-1.5 max-w-3xl leading-relaxed">
              Every concept is explained from scratch for beginners: <strong>What it is</strong>, <strong>Why it matters</strong>, and <strong>How to calculate it</strong> — with step-by-step intuition, formulas, and worked examples.
            </p>
          </div>

          {/* Brief / Detailed Mode Toggle */}
          <div className="flex items-center bg-slate-950/80 border border-slate-700 rounded-xl p-1 shrink-0 self-start">
            <button
              onClick={() => setViewMode('brief')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'brief'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Brief View
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'detailed'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Detailed View
            </button>
          </div>
        </div>
      </div>

      {/* 2. Search & Category Filters */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Vedic concepts (e.g. 'tithi', 'nakshatra', 'ayanamsha', 'lagna', 'muhurta', 'dasha')..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 shadow-inner"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-amber-600 text-white font-semibold'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Categories ({VIDYA_CATEGORIES.length})
          </button>
          {VIDYA_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors capitalize cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-amber-600 text-white font-semibold'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Concepts Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span>Showing {concepts.length} concepts</span>
          <span>Click any card to expand or collapse the detailed explanation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {concepts.map((concept) => {
            const guide = buildBeginnerGuide(concept);
            const isDetailed = viewMode === 'detailed' || !!expandedIds[concept.id];

            return (
              <div
                key={concept.id}
                onClick={() => toggleCard(concept.id)}
                className={`bg-slate-900/90 border rounded-2xl p-4 transition-all cursor-pointer shadow-md flex flex-col justify-between ${
                  isDetailed
                    ? 'border-amber-500/60 ring-1 ring-amber-400/30 bg-slate-900'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-heading font-bold text-base text-slate-100">
                        {pickLang(concept.title, language)}
                      </h3>
                      <div className="text-[11px] text-amber-300/80 mt-0.5">
                        {concept.title.en} • {concept.title.iast} • {concept.title.devanagari}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] bg-slate-800 text-amber-300 px-2 py-0.5 rounded font-semibold uppercase tracking-wider border border-slate-700">
                        {concept.category}
                      </span>
                      {isDetailed ? (
                        <ChevronUp className="w-4 h-4 text-amber-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Brief Summary (Always Visible) */}
                  <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-2.5 text-xs text-amber-100 leading-relaxed mb-3 flex items-start gap-2">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{guide.brief}</span>
                  </div>

                  {/* Detailed Beginner Breakdown */}
                  {isDetailed && (
                    <div className="space-y-3 pt-2 border-t border-slate-800/80 text-xs">
                      {/* What it is */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>What It Is</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{guide.whatItIs}</p>
                      </div>

                      {/* Why it matters */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          <Compass className="w-3.5 h-3.5" />
                          <span>Why It Matters</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{guide.whyItMatters}</p>
                      </div>

                      {/* How to calculate */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          <Calculator className="w-3.5 h-3.5" />
                          <span>How to Calculate</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                          {guide.howToCalculate}
                        </p>
                        {concept.formula && (
                          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 font-mono text-[11px] text-amber-200/90 overflow-x-auto">
                            <div className="text-[9px] uppercase tracking-wider text-slate-500 font-sans mb-1 font-bold">
                              Formula
                            </div>
                            <code>{concept.formula}</code>
                          </div>
                        )}
                      </div>

                      {/* Worked Example */}
                      {concept.example && (
                        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                          <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">
                            Worked Example
                          </div>
                          <div className="text-slate-300 text-[11px] leading-relaxed">
                            {concept.example}
                          </div>
                        </div>
                      )}

                      {concept.source && (
                        <div className="text-[11px] text-amber-400/90 font-medium">
                          <strong className="text-slate-400">Classical Source:</strong> {concept.source}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
