import React from "react";
import {
  BookOpen,
  Camera,
  Flame,
  Flower2,
  Home,
  Leaf,
  Settings,
} from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage, AppTab } from "../types/plant";

interface DesktopSidebarProps {
  lang: AppLanguage;
  activeTab: AppTab;
  streak: number;
  onSelectTab: (tab: AppTab) => void;
  onStartScan: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  lang,
  activeTab,
  streak,
  onSelectTab,
  onStartScan,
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
      className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-64 lg:flex-col lg:justify-between border-r border-emerald-950/10 bg-white px-4 py-6"
    >
      <div className="space-y-6">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onSelectTab("beranda")}
          aria-label={dict.brandName}
          className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-[18px] font-extrabold tracking-tight text-emerald-950">
            {dict.brandName}
          </span>
        </button>

        {/* Big green scan CTA */}
        <button
          type="button"
          onClick={onStartScan}
          aria-label={dict.nav.scanDesktopCta}
          data-testid="sidebar-scan-button"
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-4 py-3 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
        >
          <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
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
                    ? "bg-emerald-50 text-emerald-800 font-bold ring-1 ring-emerald-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls: Streak, Language, Shortcuts, Disclaimer */}
      <div className="space-y-3 border-t border-slate-200/80 pt-4">
        <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-50/90 px-3.5 py-2.5 text-sm font-bold text-emerald-900 ring-1 ring-emerald-100">
          <Flame className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span className="truncate">{dict.home.streakDaysText(streak)}</span>
        </div>

        <div
          className="flex items-center rounded-2xl border border-slate-200 bg-slate-50 p-1"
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
                className={`min-h-[38px] flex-1 rounded-xl text-xs font-extrabold transition-colors duration-200 ${
                  active
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.short}
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-snug text-slate-500">
          {dict.nav.shortcutsHint}
        </p>

        <p className="text-xs leading-snug text-slate-400">
          {dict.settings.aboutDisclaimer}
        </p>
      </div>
    </aside>
  );
};
