import React, { useState, useEffect, useMemo } from 'react';
import { 
  AyanamshaMode, 
  CityInfo, 
  Language, 
  PanchangaDay, 
  PanchangaMode,
  MonthSystem,
  CalendarSystem
} from './types/kalayantra';
import { DEFAULT_CITY, BUILTIN_CITIES } from './engine/kosha';
import { calculatePanchanga } from './engine/panchanga';
import { Navbar, AppTab } from './components/Navbar';
import { HeaderControls } from './components/HeaderControls';
import { PanchangaView } from './components/PanchangaView';
import { KaladarshanaView } from './components/KaladarshanaView';
import { HoraMuhurtaView } from './components/HoraMuhurtaView';
import { AgnikaryaView } from './components/AgnikaryaView';
import { KundaliView } from './components/KundaliView';
import { AshtakootaView } from './components/AshtakootaView';
import { KalaBodhaView } from './components/KalaBodhaView';
import { KalaVidyaView } from './components/KalaVidyaView';
import { FestivalDirectoryView } from './components/FestivalDirectoryView';
import { MyTithisView } from './components/MyTithisView';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { SettingsModal } from './components/SettingsModal';
import {
  BackendDayData,
  BackendFestivalItem,
  FestivalListMeta,
  fetchBackendConfig,
  fetchBackendDay,
  fetchFestivalListPrefs,
  fromBackendCalendarSystem,
  loadLocalEnabledLists,
  saveBackendConfig,
  saveFestivalListPrefs,
  toBackendCalendarSystem,
} from './engine/backendApi';
import { NotificationToastContainer } from './components/NotificationToast';
import { ActiveToast, ScheduledAlert } from './types/notifications';
import { 
  generateDailyAlerts, 
  findDueAlerts, 
  loadNotificationPreferences, 
  saveTriggeredAlertRecord, 
  dispatchWebNotification 
} from './engine/notifications';
import { playAlertChime } from './engine/audioAlert';
import { getUiStrings, tr } from './engine/i18n';

export default function App() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [liveTime, setLiveTime] = useState<Date>(new Date());
  const [selectedCity, setSelectedCity] = useState<CityInfo>(DEFAULT_CITY);
  const [mode, setMode] = useState<PanchangaMode>('udaya');
  const [ayanamsha, setAyanamsha] = useState<AyanamshaMode>('raman');
  const [monthSystem, setMonthSystem] = useState<MonthSystem>('amavasyanta');
  const [calendarSystem, setCalendarSystem] = useState<CalendarSystem>('shaka_samvat');
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<AppTab>('panchanga');
  const [configLoaded, setConfigLoaded] = useState<boolean>(false);

  // Notification & Settings state
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [enabledLists, setEnabledLists] = useState<string[]>(() => loadLocalEnabledLists());
  const [availableLists, setAvailableLists] = useState<FestivalListMeta[]>([]);
  const [backendDay, setBackendDay] = useState<BackendDayData | null>(null);
  const [todayBackendFestivals, setTodayBackendFestivals] = useState<BackendFestivalItem[] | null>(null);
  const [activeToasts, setActiveToasts] = useState<ActiveToast[]>([]);
  const [triggeredIds, setTriggeredIds] = useState<Set<string>>(() => new Set<string>());
  const [activeAlertsCount, setActiveAlertsCount] = useState<number>(0);

  // Trigger toast helper
  const handleTriggerToast = (alert: ScheduledAlert) => {
    const timeFormatted = alert.targetTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const actionTab: AppTab = alert.type === 'transit' ? 'kundali' : 'muhurta';

    const newToast: ActiveToast = {
      id: `${alert.id}_${Date.now()}`,
      title: alert.title,
      subtitle: alert.subtitle,
      type: alert.type,
      timeFormatted,
      description: alert.description,
      actionTab,
    };

    setActiveToasts((prev) => [newToast, ...prev.slice(0, 3)]);

    // Record in history
    saveTriggeredAlertRecord({
      id: newToast.id,
      alertId: alert.id,
      title: alert.title,
      subtitle: alert.subtitle,
      type: alert.type,
      timestamp: new Date().toISOString(),
      cityName: alert.cityName,
      read: false,
    });

    // Auto dismiss after 9s
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 9000);
  };

  const handleDismissToast = (id: string) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Background interval: keep live time ticking & monitor location-aware Muhurta & Transit alerts
  useEffect(() => {
    const checkAlerts = () => {
      const now = new Date();
      setLiveTime(now);

      const prefs = loadNotificationPreferences();
      if (!prefs.enabled) return;

      // Compute today's alerts for selected city and live time
      const todayAlerts = generateDailyAlerts(now, selectedCity, ayanamsha, prefs);

      // Count upcoming or currently active windows within the next 45 minutes
      const nowMs = now.getTime();
      const nearCount = todayAlerts.filter((a) => {
        const diffMs = a.targetTime.getTime() - nowMs;
        return diffMs >= -20 * 60000 && diffMs <= 60 * 60000;
      }).length;
      setActiveAlertsCount(nearCount);

      // Check for alerts that are due right now
      const due = findDueAlerts(todayAlerts, now, triggeredIds);

      if (due.length > 0) {
        due.forEach((alert) => {
          setTriggeredIds((prev) => new Set([...prev, alert.id]));

          if (prefs.sound) {
            playAlertChime(alert.type);
          }

          dispatchWebNotification(alert);

          if (prefs.inAppToasts) {
            handleTriggerToast(alert);
          }
        });
      }
    };

    // Initial check
    checkAlerts();

    const timer = setInterval(checkAlerts, 60000);
    return () => clearInterval(timer);
  }, [selectedCity, ayanamsha, triggeredIds]);

  // Compute daily Panchanga
  const panchanga: PanchangaDay = useMemo(() => {
    return calculatePanchanga(currentDate, selectedCity, mode, ayanamsha, monthSystem, calendarSystem);
  }, [currentDate, selectedCity, mode, ayanamsha, monthSystem, calendarSystem]);

  // Sync city, calendar system, month system & language from KalaSetu backend (shared with KDE widget)
  useEffect(() => {
    fetchBackendConfig().then((cfg) => {
      if (cfg) {
        if (typeof cfg.lat === 'number' && typeof cfg.lon === 'number') {
          const matched = BUILTIN_CITIES.find(
            (c) =>
              (cfg.city && c.name.toLowerCase() === cfg.city.toLowerCase()) ||
              (Math.abs(c.lat - cfg.lat) + Math.abs(c.lon - cfg.lon) < 0.15)
          );
          if (matched) {
            setSelectedCity({
              ...matched,
              name: cfg.city || matched.name,
              lat: cfg.lat,
              lon: cfg.lon,
              alt: cfg.alt ?? matched.alt,
              tz: cfg.tz ?? matched.tz,
            });
          } else {
            setSelectedCity({
              name: cfg.city || 'Custom Location',
              stateCountry: `${cfg.lat.toFixed(2)}°N, ${cfg.lon.toFixed(2)}°E`,
              lat: cfg.lat,
              lon: cfg.lon,
              alt: cfg.alt ?? 0,
              tz: cfg.tz ?? 5.5,
            });
          }
        }
        if (cfg.calendar_system) {
          setCalendarSystem(fromBackendCalendarSystem(cfg.calendar_system));
        }
        if (cfg.month_system === 'amavasyanta' || cfg.month_system === 'purnimanta') {
          setMonthSystem(cfg.month_system);
        }
        if (cfg.lang === 'en' || cfg.lang === 'iast' || cfg.lang === 'devanagari' || cfg.lang === 'kannada') {
          setLanguage(cfg.lang);
        }
        if (cfg.ayanamsa) {
          const a = cfg.ayanamsa === 'sayana' ? 'tropical' : (cfg.ayanamsa === 'kp_old' ? 'krishnamurti' : cfg.ayanamsa);
          if (['lahiri', 'krishnamurti', 'kp_new', 'raman', 'true_citra', 'true_revati', 'fagan_bradley', 'tropical'].includes(a)) {
            setAyanamsha(a as AyanamshaMode);
          }
        }
      }
      setConfigLoaded(true);
    });
  }, []);

  // Load festival list preferences from KalaSetu backend
  useEffect(() => {
    fetchFestivalListPrefs(language).then((prefs) => {
      setEnabledLists(prefs.enabled_lists);
      setAvailableLists(prefs.available_lists);
    });
  }, [language]);

  // Fetch authoritative Swiss Ephemeris /day data + festivals for the active Panchanga date
  const enabledListsKey = enabledLists.join(',');
  useEffect(() => {
    if (!configLoaded) return;
    let cancelled = false;
    fetchBackendDay(currentDate, selectedCity, monthSystem, calendarSystem, language, enabledLists, ayanamsha === 'tropical' ? 'sayana' : ayanamsha).then((res) => {
      if (cancelled) return;
      setBackendDay(res);
      if (res) {
        setTodayBackendFestivals(res.festivals ?? []);
      } else {
        const anyCommon = enabledLists.some((id) =>
          id === 'common' || id === 'common_festivals' || id === 'common_vratas' || id === 'common_sankrantis'
        );
        setTodayBackendFestivals(anyCommon ? null : []);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [configLoaded, currentDate, selectedCity, monthSystem, calendarSystem, language, enabledListsKey, ayanamsha]);

  const handleAyanamshaChange = (a: AyanamshaMode) => {
    setAyanamsha(a);
    saveBackendConfig({ ayanamsa: a === 'tropical' ? 'sayana' : a });
  };

  const handleCityChange = (city: CityInfo) => {
    setSelectedCity(city);
    saveBackendConfig({ city: city.name, lat: city.lat, lon: city.lon, alt: city.alt, tz: city.tz });
  };

  const handleMonthSystemChange = (ms: MonthSystem) => {
    setMonthSystem(ms);
    saveBackendConfig({ month_system: ms });
  };

  const handleCalendarSystemChange = (cs: CalendarSystem) => {
    setCalendarSystem(cs);
    saveBackendConfig({ calendar_system: toBackendCalendarSystem(cs) });
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    saveBackendConfig({ lang });
  };

  const handleToggleFestivalList = async (listId: string) => {
    if (listId === 'private') return;
    const next = enabledLists.includes(listId)
      ? enabledLists.filter((x) => x !== listId)
      : [...enabledLists, listId];
    setEnabledLists(next);
    const updated = await saveFestivalListPrefs(next, language);
    setEnabledLists(updated.enabled_lists);
    setAvailableLists(updated.available_lists);
  };

  // Jump to Panchanga from Saved items
  const handleNavigateToPanchanga = (date: Date, cityName?: string) => {
    if (cityName) {
      const found = BUILTIN_CITIES.find(
        (c) => c.name.toLowerCase() === cityName.toLowerCase() ||
               c.stateCountry.toLowerCase().includes(cityName.toLowerCase())
      );
      if (found) {
        setSelectedCity(found);
      }
    }
    setCurrentDate(date);
    setActiveTab('panchanga');
  };

  // Jump to Gocara from Saved items
  const handleNavigateToGochara = (date: Date) => {
    setCurrentDate(date);
    setActiveTab('kundali');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Branding Navigation */}
      <Navbar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        language={language}
        onOpenNotifications={() => setIsNotificationCenterOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        activeAlertsCount={activeAlertsCount}
      />

      {/* Global Location, Date & Calculation Controls */}
      <HeaderControls
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        selectedCity={selectedCity}
        onCityChange={handleCityChange}
        mode={mode}
        onModeChange={setMode}
        ayanamsha={ayanamsha}
        onAyanamshaChange={handleAyanamshaChange}
        monthSystem={monthSystem}
        onMonthSystemChange={handleMonthSystemChange}
        calendarSystem={calendarSystem}
        onCalendarSystemChange={handleCalendarSystemChange}
        language={language}
        onLanguageChange={handleLanguageChange}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'panchanga' && (
          <PanchangaView
            panchanga={panchanga}
            language={language}
            currentTime={liveTime}
            backendDay={backendDay}
            backendFestivals={todayBackendFestivals}
          />
        )}

        {activeTab === 'kaladarshana' && (
          <KaladarshanaView
            currentDate={currentDate}
            onSelectDate={(d) => {
              setCurrentDate(d);
            }}
            onOpenInPanchanga={(d) => {
              setCurrentDate(d);
              setActiveTab('panchanga');
            }}
            city={selectedCity}
            ayanamsha={ayanamsha}
            monthSystem={monthSystem}
            calendarSystem={calendarSystem}
            language={language}
            enabledLists={enabledLists}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}

        {activeTab === 'muhurta' && (
          <HoraMuhurtaView 
            panchanga={panchanga} 
            currentTime={liveTime} 
            language={language}
            onOpenNotificationCenter={() => setIsNotificationCenterOpen(true)}
          />
        )}

        {activeTab === 'kundali' && (
          <KundaliView
            currentDate={currentDate}
            selectedCity={selectedCity}
            ayanamsha={ayanamsha}
            language={language}
          />
        )}

        {activeTab === 'ashtakoota' && (
          <AshtakootaView language={language} />
        )}

        {activeTab === 'bodha' && (
          <KalaBodhaView
            currentDate={currentDate}
            selectedCity={selectedCity}
            ayanamsha={ayanamsha}
            language={language}
          />
        )}

        {activeTab === 'vidya' && (
          <KalaVidyaView language={language} />
        )}

        {activeTab === 'festivals' && (
          <FestivalDirectoryView 
            currentDate={currentDate}
            city={selectedCity}
            ayanamsha={ayanamsha}
            language={language}
          />
        )}

        {activeTab === 'agnikarya' && (
          <AgnikaryaView
            currentDate={currentDate}
            city={selectedCity}
            ayanamsha={ayanamsha}
            language={language}
          />
        )}

        {activeTab === 'mytithis' && (
          <MyTithisView
            currentDate={currentDate}
            city={selectedCity}
            ayanamsha={ayanamsha}
            language={language}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-heading font-semibold text-slate-300">{getUiStrings(language).appName}</span>
            <span>•</span>
            <span>{tr('Swiss Ephemeris & Vedic Panchanga Engine', language)}</span>
          </div>

          <div className="text-amber-500/80 text-xs">
            {getUiStrings(language).motto}
          </div>

          <div>
            {tr('Powered by Swiss Ephemeris & Classical Siddhanta Rules', language)}
          </div>
        </div>
      </footer>

      {/* Floating In-App Notification Toasts */}
      <NotificationToastContainer
        toasts={activeToasts}
        onDismiss={handleDismissToast}
        onNavigate={(tab) => setActiveTab(tab === 'gochara' ? 'kundali' : tab)}
      />

      {/* Vedic Muhūrta & Transit Alert Center Modal */}
      <NotificationCenterModal
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
        city={selectedCity}
        ayanamsha={ayanamsha}
        currentDate={currentDate}
        onTriggerTestAlert={handleTriggerToast}
        onNavigateTab={(tab) => setActiveTab(tab === 'gochara' ? 'kundali' : tab)}
      />
      {/* Calendar & Festival List Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        availableLists={availableLists}
        enabledLists={enabledLists}
        onToggleList={handleToggleFestivalList}
        language={language}
      />
    </div>
  );
}
