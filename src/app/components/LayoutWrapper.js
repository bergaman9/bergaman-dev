"use client";

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import { PreferencesProvider, usePreferences } from './PreferencesProvider';
import { getMiniAppByPathname, getMiniAppTheme } from '@/lib/miniApps';
import { PANELLER } from '@/app/elektrik/paneller';

// 3B simülasyon rotaları: site başlığı ve altlığı olmadan tam ekran açılır.
const SIM_ROUTES = new Set([
  '/elektrik/trafo-tipleri',
  '/elektrik/paratoner',
  '/elektrik/topraklama',
  '/elektrik/yg-hucre-ve-koordinasyon',
  '/elektrik/ag-pano-seciciligi',
  '/elektrik/topraklama-olcumu',
  '/elektrik/og-kablo-secimi',
  '/elektrik/konut-tesisati',
  '/elektrik/apartman-tesisati',
  '/elektrik/sanayi-tesisi',
  ...PANELLER.map((p) => `/elektrik/${p.slug}`),
]);

function LayoutContent({ children }) {
  const { locale } = usePreferences();
  const pathname = usePathname();
  const activeMiniApp = getMiniAppByPathname(pathname);
  const miniTheme = activeMiniApp ? getMiniAppTheme(activeMiniApp) : null;

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Don't render header/footer on admin and 3D simulation pages
  const isAdminPage = pathname?.startsWith('/admin');
  const isSimulationPage = SIM_ROUTES.has(pathname);
  const hideChrome = isAdminPage || isSimulationPage;

  // Show home link when not on home page
  return (
    <>
      {!hideChrome && <a href="#main-content" className="skip-link">{locale === 'tr' ? 'Ana içeriğe geç' : 'Skip to main content'}</a>}
      {!hideChrome && <Header />}
      {/* Add padding-top to account for fixed header */}
      <main
        id="main-content"
        tabIndex={-1}
        className={!hideChrome ? (activeMiniApp ? "mini-app-shell pt-[var(--mini-header-height)]" : "") : ""}
        style={miniTheme?.cssVars}
      >
        {children}
      </main>
      {!hideChrome && <Footer />}
    </>
  );
}

export default function LayoutWrapper({ children }) {
  return <PreferencesProvider><LayoutContent>{children}</LayoutContent></PreferencesProvider>;
}
