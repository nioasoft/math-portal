'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Cookie, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import {
  hasConsentChoice,
  acceptAllCookies,
  acceptNecessaryOnly,
  saveCookiePreferences,
  getCookiePreferences,
  type CookiePreferences,
} from '@/lib/cookie-consent';
import { Link, usePathname } from '@/i18n/navigation';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  // Optional categories start off: EU law does not accept pre-ticked boxes as consent.
  const [preferences, setPreferences] = useState<Omit<CookiePreferences, 'necessary' | 'timestamp'>>({
    functional: false,
    analytics: false,
    marketing: false,
  });
  const t = useTranslations('cookies');
  const settingsToggleRef = useRef<HTMLButtonElement>(null);
  // Inside a game the bottom sheet lands squarely on the Check/+/− control row
  // (and on the ModePicker's start button at phone widths), so the banner waits
  // until the child is back on a browsing page. This lives in the root layout, so
  // it stays mounted across client-side navigations and the sheet reappears on
  // its own — and no optional cookie loads before consent either way.
  const pathname = usePathname();
  const inGame = /^\/play\/(?!grade\/|topic\/)[^/]+/.test(pathname);

  useEffect(() => {
    // Small delay to avoid hydration issues and let page load
    const timer = setTimeout(() => {
      if (!hasConsentChoice()) {
        setShowBanner(true);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Escape collapses the settings panel and returns focus to its toggle, since
  // the panel unmounts and would otherwise drop focus to the document body.
  useEffect(() => {
    if (!showSettings) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setShowSettings(false);
      settingsToggleRef.current?.focus();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showSettings]);

  const handleAcceptAll = () => {
    acceptAllCookies();
    setShowBanner(false);
  };

  const handleDeclineOptional = () => {
    acceptNecessaryOnly();
    setShowBanner(false);
  };

  const handleSavePreferences = () => {
    saveCookiePreferences(preferences);
    setShowBanner(false);
  };

  const handleOpenSettings = () => {
    // Load current preferences if they exist
    const current = getCookiePreferences();
    if (current) {
      setPreferences({
        functional: current.functional,
        analytics: current.analytics,
        marketing: current.marketing,
      });
    }
    setShowSettings(true);
  };

  if (!showBanner || inGame) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[70] p-4 print:hidden">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-xl border border-slate-200">
        {/* Main Banner */}
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-100 rounded-lg flex-shrink-0">
              <Cookie size={20} className="text-orange-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-700 leading-relaxed">
                {t('message')}{' '}
                <Link href="/privacy" className="text-orange-600 hover:underline">
                  {t('learnMore')}
                </Link>
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              onClick={handleAcceptAll}
              className="min-h-11 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {t('acceptAll')}
            </button>
            <button
              onClick={handleDeclineOptional}
              className="min-h-11 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
            >
              {t('necessaryOnly')}
            </button>
            <button
              ref={settingsToggleRef}
              onClick={handleOpenSettings}
              aria-expanded={showSettings}
              aria-controls="cookie-preferences"
              className="flex min-h-11 items-center gap-1.5 px-3 py-2 text-slate-500 hover:text-slate-700 text-sm transition-colors"
            >
              <Settings size={16} aria-hidden="true" />
              {t('settings')}
              {showSettings ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div
            id="cookie-preferences"
            role="group"
            aria-label={t('settings')}
            className="border-t border-slate-200 p-4 bg-slate-50 rounded-b-xl"
          >
            <div className="space-y-3">
              {/* Necessary - Always on */}
              <label className="flex items-center justify-between p-3 bg-white rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-800">{t('categories.necessary')}</p>
                  <p className="text-xs text-slate-500">{t('categories.necessaryDesc')}</p>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={true}
                    disabled
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-orange-500 rounded-full opacity-70 cursor-not-allowed" />
                  <div className="absolute start-1 top-1 w-4 h-4 bg-white rounded-full translate-x-4 rtl:-translate-x-4" />
                </div>
              </label>

              {/* Functional */}
              <label className="flex items-center justify-between p-3 bg-white rounded-lg cursor-pointer hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-800">{t('categories.functional')}</p>
                  <p className="text-xs text-slate-500">{t('categories.functionalDesc')}</p>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={preferences.functional}
                    onChange={(e) => setPreferences({ ...preferences, functional: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-slate-200 peer-checked:bg-orange-500 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
                  <div className="absolute start-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 peer-checked:rtl:-translate-x-4 transition-transform shadow" />
                </div>
              </label>

              {/* Analytics */}
              <label className="flex items-center justify-between p-3 bg-white rounded-lg cursor-pointer hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-800">{t('categories.analytics')}</p>
                  <p className="text-xs text-slate-500">{t('categories.analyticsDesc')}</p>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-slate-200 peer-checked:bg-orange-500 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
                  <div className="absolute start-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 peer-checked:rtl:-translate-x-4 transition-transform shadow" />
                </div>
              </label>

              {/* Marketing */}
              <label className="flex items-center justify-between p-3 bg-white rounded-lg cursor-pointer hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-800">{t('categories.marketing')}</p>
                  <p className="text-xs text-slate-500">{t('categories.marketingDesc')}</p>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={preferences.marketing}
                    onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-slate-200 peer-checked:bg-orange-500 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
                  <div className="absolute start-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 peer-checked:rtl:-translate-x-4 transition-transform shadow" />
                </div>
              </label>
            </div>

            <button
              onClick={handleSavePreferences}
              className="w-full mt-4 min-h-11 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {t('savePreferences')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
