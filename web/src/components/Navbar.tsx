/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  Calendar, 
  Clock, 
  Sparkles, 
  Compass, 
  HeartHandshake, 
  BookOpen, 
  Flame, 
  Bookmark, 
  BookmarkCheck,
  Share2, 
  Radio,
  Settings,
  RefreshCw
} from 'lucide-react';
import { getAllBookmarks, BOOKMARKS_UPDATED_EVENT } from '../engine/bookmarks';
import { Language } from '../types/kalayantra';
import { getUiStrings } from '../engine/i18n';

export type AppTab = 
  | 'panchanga' 
  | 'kaladarshana' 
  | 'muhurta' 
  | 'agnikarya'
  | 'kundali' 
  | 'ashtakoota' 
  | 'bodha' 
  | 'vidya' 
  | 'festivals' 
  | 'mytithis';

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  language?: Language;
  onOpenNotifications?: () => void;
  onOpenSettings?: () => void;
  activeAlertsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  activeTab, 
  onTabChange, 
  language = 'en',
  onOpenNotifications,
  onOpenSettings,
  activeAlertsCount = 0 
}) => {
  const ui = getUiStrings(language);
  const [savedCount, setSavedCount] = useState<number>(0);

  useEffect(() => {
    const updateCount = () => {
      const bms = getAllBookmarks();
      setSavedCount(bms.length);
    };

    updateCount();
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, updateCount);
    return () => {
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, updateCount);
    };
  }, []);

  const tabs: { id: AppTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'panchanga', label: ui.tabs.panchanga, icon: <Sun className="w-4 h-4" /> },
    { id: 'kaladarshana', label: ui.tabs.kaladarshana, icon: <Calendar className="w-4 h-4" /> },
    { id: 'muhurta', label: ui.tabs.muhurta, icon: <Clock className="w-4 h-4" /> },
    { id: 'agnikarya', label: ui.tabs.agnikarya, icon: <Flame className="w-4 h-4 text-orange-400" /> },
    { id: 'kundali', label: ui.tabs.kundali, icon: <Compass className="w-4 h-4" /> },
    { id: 'ashtakoota', label: ui.tabs.ashtakoota, icon: <HeartHandshake className="w-4 h-4" /> },
    { id: 'bodha', label: ui.tabs.bodha, icon: <Sparkles className="w-4 h-4" /> },
    { id: 'vidya', label: ui.tabs.vidya, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'festivals', label: ui.tabs.festivals, icon: <Flame className="w-4 h-4" /> },
    { id: 'mytithis', label: ui.tabs.mytithis, icon: <Bookmark className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border-b border-amber-500/30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/kalayantra-icon.svg"
            alt="Kalayantra Logo"
            className="w-10 h-10 rounded-xl shadow-lg shadow-amber-500/20 border border-amber-400/40 shrink-0"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-lg sm:text-xl font-bold tracking-wide text-amber-100">
                {ui.appName}
              </h1>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 uppercase tracking-widest font-semibold hidden md:inline">
                {ui.offlineBadge}
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              {ui.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/40 text-slate-200 hover:text-amber-200 text-xs font-semibold shadow-sm transition-all cursor-pointer"
            title="Refresh Kalayantra"
          >
            <RefreshCw className="w-4 h-4 text-amber-400" />
            <span className="hidden md:inline">Refresh</span>
          </button>

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/40 text-slate-200 hover:text-amber-200 text-xs font-semibold shadow-sm transition-all cursor-pointer"
              title="Calendar & Festival List Settings"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">{ui.settings}</span>
            </button>
          )}

          {onOpenNotifications && (
            <button
              onClick={onOpenNotifications}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:text-amber-100 text-xs font-semibold shadow-sm transition-all cursor-pointer"
              title="Alert Center"
            >
              <span className="relative">
                <Clock className="w-4 h-4 text-amber-400" />
                {activeAlertsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                )}
                {activeAlertsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-2 h-2 rounded-full bg-emerald-400"></span>
                )}
              </span>
              <span className="hidden sm:inline">{ui.alerts}</span>
              {activeAlertsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/30 text-amber-200 text-[10px] font-bold">
                  {activeAlertsCount}
                </span>
              )}
            </button>
          )}

          <div className="hidden lg:block text-right">
            <div className="text-xs text-amber-300/80 font-medium">
              {ui.motto}
            </div>
          </div>
        </div>
      </div>

      <nav className="border-t border-slate-800/80 px-2 sm:px-4 bg-slate-950/50 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center gap-1 sm:gap-1.5 py-1 min-w-max">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md shadow-amber-900/30 font-semibold'
                    : 'text-slate-300 hover:text-amber-200 hover:bg-slate-800/60'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-amber-400/80'}>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                    isActive ? 'bg-amber-900/80 text-amber-200' : 'bg-slate-800 text-amber-400/90'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
