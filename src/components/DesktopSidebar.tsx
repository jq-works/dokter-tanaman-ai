import React from "react";
import {
  BookOpen,
  Flower2,
  Home,
  Leaf,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage, AppTab, ThemeMode } from "../types/plant";

interface DesktopSidebarProps {
  lang: AppLanguage;
  theme: ThemeMode;
  resolvedDark: boolean;
  activeTab: AppTab;
  streak: number;
  onSelectTab: (tab: AppTab) => void;
  onStartScan: () => void;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  lang,
  theme,
  resolvedDark,
  activeTab,
  streak,
  onSelectTab,
  onStartScan,
  onToggleTheme,
  onChangeLanguage,
}) => {
  const dict = getTranslations(lang);

  const navItems: Array<{ tab: AppTab; label: string; Icon: typeof Home }> = [
    { tab: "beranda", label: dict.nav.beranda, Icon: Home },
    { tab: "kebunku", label: dict.nav.kebunku, Icon: Flower2 },
    { tab: "pelajari", label: dict.nav.pelajari, Icon: BookOpen },
    { tab: "lainnya", label: dict.nav.lainnya, Icon: Settings },
  ];

  const langOptions = dict.settings.languageOptions;

  return (
    <aside
      data-testid="desktop-sidebar"
      data-print-hide="true"
      aria-label={dict.brandName}
      className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-60 lg:flex-col lg:justify-between border-r border-emerald-950/10 bg-white/95 px-4 py-6 backdrop-blur-md dark:border-white/10 dark:bg-[#141b18]/95"
    >
      <div className="space-y-6">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onSelectTab("beranda")}
          aria-label={dict.brandName}
          className="flex min-h-[48px] w-full items-center gap-2.5 rounded-2xl px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-[17px] font-extrabold tracking-tight text-emerald-950 dark:text-[#e8efe9]">
            {dict.brandName}
          </span>
        </button>

        {/* Big green scan CTA */}
        <button
          type="button"
          onClick={onStartScan}
          aria-label={dict.nav.scanDesktopCta}
          data-testid="sidebar-scan-button"
          className="flex min-h-[54px] w-full items-center justify-center rounded-3xl bg-emerald-600 px-4 py-3 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
        >
          <span className="truncate">{dict.nav.scanDesktopCta}</span>
        </button>

        {/* Navigation Links */}
        <nav className="space-y-1.5" aria-label={dict.brandName}>
          {navItems.map(({ tab, label, Icon }) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectTab(tab)}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-base font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  active
                    ? "bg-emerald-50 text-emerald-800 font-bold ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls: Streak, Theme/Language, Shortcuts, Disclaimer */}
      <div className="space-y-3 border-t border-slate-200/80 pt-4 dark:border-white/10">
        <div className="rounded-2xl bg-emerald-50/80 px-3.5 py-2.5 text-sm font-bold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {dict.home.streakDaysText(streak)}
        </div>

        {/* Quick Theme & Language toggles */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`${dict.settings.themeLabel}: ${theme}`}
            data-testid="sidebar-theme-toggle"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            {resolvedDark ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <div
            className="flex flex-1 items-center rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-white/15 dark:bg-white/5"
            role="group"
            aria-label={dict.settings.languageLabel}
          >
            {langOptions.map((opt) => {
              const active = lang === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeLanguage(opt.value)}
                  aria-label={opt.label}
                  aria-pressed={active}
                  className={`min-h-[36px] flex-1 rounded-xl text-xs font-extrabold transition-colors duration-200 ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs leading-snug text-slate-500 dark:text-slate-400">
          {dict.nav.shortcutsHint}
        </p>

        <p className="text-xs leading-snug text-slate-400 dark:text-slate-500">
          {dict.settings.aboutDisclaimer}
        </p>
      </div>
    </aside>
  );
};
