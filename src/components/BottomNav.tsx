import React from "react";
import { BookOpen, Camera, Flower2, Home, Settings } from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage, AppTab } from "../types/plant";

interface BottomNavProps {
  lang: AppLanguage;
  activeTab: AppTab | null;
  isScanActive?: boolean;
  onSelectTab: (tab: AppTab) => void;
  onStartScan: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  lang,
  activeTab,
  isScanActive = false,
  onSelectTab,
  onStartScan,
}) => {
  const dict = getTranslations(lang);

  const navBtnClass = (tab: AppTab) =>
    `relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
      activeTab === tab
        ? "bg-emerald-50/90 text-emerald-700 font-bold"
        : "text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-900"
    }`;

  return (
    <nav
      aria-label={dict.brandName}
      data-testid="bottom-nav"
      data-print-hide="true"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[720px] -translate-x-1/2 border-t border-emerald-950/10 bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(6,78,59,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5 items-end gap-1">
        <button
          type="button"
          onClick={() => onSelectTab("beranda")}
          aria-label={dict.nav.beranda}
          aria-current={activeTab === "beranda" ? "page" : undefined}
          className={navBtnClass("beranda")}
        >
          <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] leading-tight whitespace-nowrap">
            {dict.nav.beranda}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("kebunku")}
          aria-label={dict.nav.kebunku}
          aria-current={activeTab === "kebunku" ? "page" : undefined}
          className={navBtnClass("kebunku")}
        >
          <Flower2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] leading-tight whitespace-nowrap">
            {dict.nav.kebunku}
          </span>
        </button>

        {/* Center raised scan CTA */}
        <div className="flex flex-col items-center justify-end pb-0.5">
          <button
            type="button"
            onClick={onStartScan}
            aria-label={dict.nav.scanDesktopCta}
            aria-current={isScanActive ? "page" : undefined}
            data-testid="nav-scan-button"
            className={`-mt-5 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 ${
              isScanActive
                ? "bg-emerald-700 shadow-emerald-700/35 ring-emerald-100"
                : "bg-emerald-600 shadow-emerald-600/30 hover:bg-emerald-700"
            }`}
          >
            <Camera className="h-6 w-6" aria-hidden="true" />
          </button>
          <span
            className={`mt-0.5 text-[11px] whitespace-nowrap ${
              isScanActive
                ? "font-bold text-emerald-800"
                : "font-semibold text-emerald-700"
            }`}
          >
            {dict.nav.scan}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab("pelajari")}
          aria-label={dict.nav.pelajari}
          aria-current={activeTab === "pelajari" ? "page" : undefined}
          className={navBtnClass("pelajari")}
        >
          <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] leading-tight whitespace-nowrap">
            {dict.nav.pelajari}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("lainnya")}
          aria-label={dict.nav.lainnya}
          aria-current={activeTab === "lainnya" ? "page" : undefined}
          className={navBtnClass("lainnya")}
        >
          <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] leading-tight whitespace-nowrap">
            {dict.nav.lainnya}
          </span>
        </button>
      </div>
    </nav>
  );
};
