"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/constants";
import { ACTIVE_MINI_APPS, getMiniAppByPathname, getMiniAppTheme, localizeMiniApp } from "@/lib/miniApps";
import { usePreferences } from './PreferencesProvider';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdminDropdownOpen, setIsAdminDropdownOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, locale, setTheme, setLocale, t } = usePreferences();
  const pathname = usePathname();
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const activeMiniApp = getMiniAppByPathname(pathname);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change so navigation always lands on a clean header
  useEffect(() => {
    setIsMenuOpen(false);
    setIsAdminDropdownOpen(false);
  }, [pathname]);

  const hideTransitionClass = 'transition-colors duration-300';

  // Check authentication status
  useEffect(() => {
    let cancelled = false;

    const checkAuth = async () => {
      const shouldCheck = pathname.startsWith('/admin') || sessionStorage.getItem('adminEditMode') === 'true';
      if (!shouldCheck) return;
      try {
        const response = await fetch('/api/admin/auth', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        const data = await response.json();
        if (!cancelled && response.ok && data.authenticated) {
          setIsAuthenticated(true);
          setUser(data.user || { username: data.username || 'Admin', role: 'admin' });
          return;
        }
      } catch {
        // Treat network/auth failures as logged out in the public header.
      }

      if (!cancelled) {
        setIsAuthenticated(false);
        setUser(null);
      }
    };

    // Initial check
    checkAuth();

    const handleAuthChange = () => {
      checkAuth();
    };

    window.addEventListener('adminAuthChange', handleAuthChange);

    return () => {
      cancelled = true;
      window.removeEventListener('adminAuthChange', handleAuthChange);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileMenuRef.current?.querySelector('a')?.focus();
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen || !mobileMenuRef.current) return;
    const menu = mobileMenuRef.current;
    const focusable = [...menu.querySelectorAll('a[href], button:not([disabled])')];
    if (!focusable.length) return;
    const trapFocus = (event) => {
      if (event.key !== 'Tab') return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    menu.addEventListener('keydown', trapFocus);
    return () => menu.removeEventListener('keydown', trapFocus);
  }, [isMenuOpen]);

  // Auto-close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsAdminDropdownOpen(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target) &&
        // Ignore the toggle button itself, otherwise mousedown closes the
        // menu and the following click immediately re-opens it.
        !(menuButtonRef.current && menuButtonRef.current.contains(event.target))
      ) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setIsAdminDropdownOpen(false);
        setIsMenuOpen(false);
      }
    }

    if (isAdminDropdownOpen || isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isAdminDropdownOpen, isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = async () => {
    await fetch('/api/admin/auth', {
      method: 'DELETE',
      credentials: 'include',
    }).catch(() => {});
    setIsAuthenticated(false);
    setUser(null);
    setIsAdminDropdownOpen(false);
    setIsMenuOpen(false);
    window.dispatchEvent(new CustomEvent('adminAuthChange'));
    window.location.href = '/';
  };

  const isActive = (path) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  // Navigation links — single source shared with the footer and sitemap
  const navigationItems = NAV_LINKS.map((item) => ({
    ...item,
    label: t(({ '/': 'home', '/about': 'about', '/portfolio': 'work', '/blog': 'writing', '/picks': 'picks', '/contact': 'contact', '/elektrik': 'electrical' })[item.href] || item.label),
  }));

  if (activeMiniApp) {
    const miniTheme = getMiniAppTheme(activeMiniApp);
    const localizedActiveMiniApp = localizeMiniApp(activeMiniApp, locale);

    return (
      <header className={`mini-app-chrome mini-app-header fixed left-0 right-0 top-0 z-50 border-b backdrop-blur-xl ${hideTransitionClass}`} style={miniTheme.cssVars}>
        <div className="mini-app-header-inner page-content">
          <div className="flex items-center justify-between gap-4">
            <Link href="/portfolio" className="group flex min-w-0 items-center gap-3">
              <span className="mini-app-icon-box relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border">
                <i className={`${localizedActiveMiniApp.icon} mini-app-accent text-lg`}></i>
              </span>
              <span className="min-w-0">
                <span className="mini-app-muted block text-xs font-semibold uppercase tracking-[0.18em]">{locale === 'tr' ? 'Mini Uygulama' : 'Mini App'}</span>
                <span className="mini-app-accent block truncate text-xl font-bold">{localizedActiveMiniApp.title}</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-2 lg:flex">
              {ACTIVE_MINI_APPS.map((sourceApp) => { const app = localizeMiniApp(sourceApp, locale); return (
                <Link
                  key={app.id}
                  href={app.href}
                  className={`mini-app-nav-item flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300 ${pathname === app.href ? 'mini-app-nav-item-active' : ''}`}
                >
                  <i className={`${app.icon} text-xs`}></i>
                  <span>{app.shortTitle}</span>
                </Link>
              ); })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="mini-app-nav-item h-11 w-11 justify-center rounded-lg" aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')} title={theme === 'dark' ? t('themeLight') : t('themeDark')}>
                <ThemeGlyph theme={theme} />
              </button>
              <LanguageSwitch locale={locale} setLocale={setLocale} label={t('language')} tone="mini" />
              <Link
                href="/"
                className="mini-app-nav-item hidden rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300 sm:inline-flex"
                title={locale === 'tr' ? 'bergaman.dev ana sayfasına dön' : 'Back to bergaman.dev'}
              >
                <i className="fas fa-home mr-2 text-xs"></i>
                {t('home')}
              </Link>
              <Link
                href="/portfolio"
                className="mini-app-nav-item hidden rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300 sm:inline-flex"
              >
                <i className="fas fa-arrow-left mr-2 text-xs"></i>
                {t('portfolio')}
              </Link>
              {isAuthenticated && (
                <Link
                  href="/admin"
                  className="mini-app-nav-item mini-app-nav-item-active hidden rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300 lg:inline-flex"
                >
                  <i className="fas fa-crown mr-2 text-xs"></i>
                  Admin
                </Link>
              )}
              <button
                ref={menuButtonRef}
                onClick={toggleMenu}
                className="mini-app-accent rounded-lg p-2 transition-colors duration-300 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-current lg:hidden"
                aria-label={locale === 'tr' ? 'Mini uygulama menüsünü aç veya kapat' : 'Toggle mini app navigation'}
                aria-expanded={isMenuOpen}
                aria-controls="mini-app-mobile-navigation"
              >
                <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`}></i>
              </button>
            </div>
          </div>

          {isMenuOpen && (
            <nav
              id="mini-app-mobile-navigation"
              ref={mobileMenuRef}
              className="mini-app-chrome absolute left-0 right-0 top-full border-b px-4 py-4 shadow-xl backdrop-blur-xl lg:hidden"
            >
              <div className="flex flex-col gap-2">
                {ACTIVE_MINI_APPS.map((sourceApp) => { const app = localizeMiniApp(sourceApp, locale); return (
                  <Link
                    key={app.id}
                    href={app.href}
                    className={`mini-app-nav-item flex items-center gap-3 rounded-lg px-4 py-3 transition-all duration-300 ${pathname === app.href ? 'mini-app-nav-item-active' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className={app.icon}></i>
                    <span className="font-medium">{app.title}</span>
                  </Link>
                ); })}
                <div className="mt-2 grid grid-cols-2 gap-2 border-t pt-3" style={{ borderColor: 'var(--mini-border)' }}>
                  <Link
                    href="/"
                    className="mini-app-nav-item flex items-center gap-2 rounded-lg px-4 py-3 transition-all duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-home"></i>
                    <span className="font-medium">{t('home')}</span>
                  </Link>
                  <Link
                    href="/portfolio"
                    className="mini-app-nav-item flex items-center gap-2 rounded-lg px-4 py-3 transition-all duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-arrow-left"></i>
                    <span className="font-medium">{t('portfolio')}</span>
                  </Link>
                </div>
              </div>
            </nav>
          )}
        </div>
      </header>
    );
  }

  return (
    <header data-scrolled="false" className={`site-header-shell relative z-50 border-b border-white/10 bg-[#0e1b12]/55 backdrop-blur-md backdrop-saturate-150 ${hideTransitionClass}`}>
      <div className="site-header-island page-content py-4">
        <div className="flex items-center justify-between gap-3">
          {/* Logo with Dragon Icon */}
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 lg:w-52" aria-label="Bergaman">
            <i aria-hidden="true" className="site-logo-icon fas fa-dragon text-[22px] leading-none text-[#e8c547] transition-transform duration-300 group-hover:scale-110"></i>
            <span className="flex flex-col leading-none">
              <span className="site-logo-text text-xl font-bold leading-none tracking-tight bg-gradient-to-r from-[#e8c547] to-[#f4d76b] bg-clip-text text-transparent">
                Bergaman
              </span>
              <span className="mt-1 text-[10px] font-medium leading-tight tracking-wide text-gray-400 opacity-75">
                {locale === 'tr' ? 'Ejderhanın Dünyası' : "The Dragon's Domain"}
              </span>
            </span>
          </Link>

          {/* Desktop navigation remains geometrically centered regardless of side controls. */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 px-4 lg:flex">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`site-nav-item flex items-center gap-1.5 rounded-full border border-transparent px-3 py-2 text-sm font-medium transition-all duration-300 xl:px-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]/60 ${isActive(item.href)
                    ? 'bg-[#e8c547]/15 text-[#e8c547] border-[#e8c547]/35 font-semibold'
                    : 'text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 hover:border-[#e8c547]/20'
                  }`}
              >
                <i aria-hidden="true" className={`${item.icon} flex h-3.5 w-3.5 shrink-0 items-center justify-center text-[13px] leading-none opacity-80`}></i>
                <span className="whitespace-nowrap">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Right Side - Admin and Mobile Menu */}
          <div className="flex shrink-0 items-center justify-end gap-2 lg:w-52">
            <div className="hidden items-center justify-end gap-2 lg:flex">
              <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-sm transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]/60 ${theme === 'dark' ? 'border-[#e8c547]/35 bg-[#e8c547]/15 text-[#e8c547] hover:border-[#e8c547]/60 hover:bg-[#e8c547]/25' : 'border-[#3e503e]/30 bg-white/50 text-[#344636] hover:border-[#e8c547]/60 hover:text-[#465a31]'}`} aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')} title={theme === 'dark' ? t('themeLight') : t('themeDark')}>
                <ThemeGlyph theme={theme} />
              </button>
              <LanguageSwitch locale={locale} setLocale={setLocale} label={t('language')} />
            </div>
            {/* Admin Status (Desktop) - Only show if authenticated */}
            {isAuthenticated && (
              <div className="hidden lg:block">
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsAdminDropdownOpen(!isAdminDropdownOpen)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gradient-to-r from-[#e8c547]/20 to-[#d4b445]/20 border border-[#e8c547]/30 hover:border-[#e8c547]/50 transition-all duration-300"
                    aria-expanded={isAdminDropdownOpen}
                    aria-haspopup="menu"
                    aria-label={locale === 'tr' ? 'Yönetici menüsünü aç' : 'Open admin menu'}
                  >
                    <div className="w-6 h-6 bg-gradient-to-br from-[#e8c547] to-[#d4b445] rounded-full flex items-center justify-center">
                      <i className="fas fa-crown text-[#0e1b12] text-xs"></i>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-medium text-[#e8c547]">{user?.username || 'Admin'}</p>
                      <p className="text-xs text-gray-400">Administrator</p>
                    </div>
                    <i className={`fas fa-chevron-down text-xs text-gray-400 transition-transform duration-300 ${isAdminDropdownOpen ? 'rotate-180' : ''}`}></i>
                  </button>

                  {/* Admin Dropdown */}
                  {isAdminDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gradient-to-br from-[#0e1b12] to-[#1a2e1a] backdrop-blur-md border border-[#3e503e]/30 rounded-lg shadow-xl z-50">
                      <div className="py-2">
                        <div className="px-4 py-2 border-b border-[#3e503e]/30">
                          <p className="text-sm font-medium text-[#e8c547]">{user?.username || 'Admin'}</p>
                          <p className="text-xs text-gray-400">Administrator</p>
                        </div>

                        <Link
                          href="/admin"
                          className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 transition-colors duration-300"
                          onClick={() => setIsAdminDropdownOpen(false)}
                        >
                          <i className="fas fa-tachometer-alt"></i>
                          <span>Control Panel</span>
                        </Link>

                        <Link
                          href="/admin/posts"
                          className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 transition-colors duration-300"
                          onClick={() => setIsAdminDropdownOpen(false)}
                        >
                          <i className="fas fa-edit"></i>
                          <span>Manage Posts</span>
                        </Link>

                        <Link
                          href="/admin/portfolio"
                          className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 transition-colors duration-300"
                          onClick={() => setIsAdminDropdownOpen(false)}
                        >
                          <i className="fas fa-briefcase"></i>
                          <span>Portfolio</span>
                        </Link>

                        <Link
                          href="/admin/recommendations"
                          className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 transition-colors duration-300"
                          onClick={() => setIsAdminDropdownOpen(false)}
                        >
                          <i className="fas fa-heart"></i>
                          <span>Recommendations</span>
                        </Link>

                        <Link
                          href="/admin/settings"
                          className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 transition-colors duration-300"
                          onClick={() => setIsAdminDropdownOpen(false)}
                        >
                          <i className="fas fa-cog"></i>
                          <span>Settings</span>
                        </Link>

                        <div className="border-t border-[#3e503e]/30 mt-1 pt-1">
                          <button
                            onClick={handleLogout}
                            className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors duration-300"
                            aria-label={locale === 'tr' ? 'Yönetici oturumundan çıkış yap' : 'Logout from admin session'}
                          >
                            <i className="fas fa-sign-out-alt"></i>
                            <span>Logout</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              ref={menuButtonRef}
              onClick={toggleMenu}
              className="lg:hidden text-[#e8c547] hover:text-[#f4d76b] transition-colors duration-300 p-2 rounded-lg hover:bg-[#e8c547]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]/60"
              aria-label={locale === 'tr' ? 'Gezinme menüsünü aç veya kapat' : 'Toggle navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="site-mobile-navigation"
            >
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`}></i>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav
            id="site-mobile-navigation"
            ref={mobileMenuRef}
            className="lg:hidden absolute top-full left-0 right-0 bg-gradient-to-b from-[#0e1b12] to-[#1a2e1a] backdrop-blur-md border-b border-[#3e503e]/30 shadow-xl"
          >
            <div className="px-4 py-4">
              <div className="flex flex-col space-y-2">
                <div className="mb-2 flex items-center gap-2 border-b border-[#3e503e]/30 pb-3">
                  <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="preference-button flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border">
                    <ThemeGlyph theme={theme} /><span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                  </button>
                  <LanguageSwitch locale={locale} setLocale={setLocale} label={t('language')} fluid />
                </div>
                {/* Public Links */}
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${isActive(item.href)
                        ? 'text-[#e8c547] bg-[#e8c547]/10 font-semibold'
                        : 'text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10'
                      }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className={`${item.icon} text-sm`}></i>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}

                {/* Admin Section (if authenticated) */}
                {isAuthenticated && (
                  <div className="border-t border-[#3e503e]/30 pt-4 mt-4">
                    <div className="flex items-center space-x-3 mb-4 px-2 py-2 bg-gradient-to-r from-[#e8c547]/10 to-[#d4b445]/10 rounded-lg border border-[#e8c547]/20">
                      <div className="w-8 h-8 bg-gradient-to-br from-[#e8c547] to-[#d4b445] rounded-full flex items-center justify-center">
                        <i className="fas fa-crown text-[#0e1b12] text-sm"></i>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#e8c547]">{user?.username || 'Admin'}</p>
                        <p className="text-xs text-gray-400">Administrator</p>
                      </div>
                    </div>

                    <Link
                      href="/admin"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 rounded-lg transition-all duration-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-tachometer-alt"></i>
                      <span>Control Panel</span>
                    </Link>

                    <Link
                      href="/admin/posts"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 rounded-lg transition-all duration-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-edit"></i>
                      <span>Manage Posts</span>
                    </Link>

                    <Link
                      href="/admin/portfolio"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 rounded-lg transition-all duration-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-briefcase"></i>
                      <span>Portfolio</span>
                    </Link>

                    <Link
                      href="/admin/recommendations"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-300 hover:text-[#e8c547] hover:bg-[#e8c547]/10 rounded-lg transition-all duration-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-heart"></i>
                      <span>Recommendations</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 w-full px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-300 mt-2"
                      aria-label={locale === 'tr' ? 'Yönetici oturumundan çıkış yap' : 'Logout from admin session'}
                    >
                      <i className="fas fa-sign-out-alt"></i>
                      <span>Logout</span>
                    </button>
                  </div>
                )}

                {/* Mobile Social Links */}
                <div className="flex justify-center space-x-6 pt-4 mt-4 border-t border-[#3e503e]/30">
                  <a
                    href="https://github.com/bergaman9"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-[#e8c547] transition-colors duration-300"
                    aria-label="GitHub"
                  >
                    <i className="fab fa-github text-xl"></i>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/omerguler/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-[#e8c547] transition-colors duration-300"
                    aria-label="LinkedIn"
                  >
                    <i className="fab fa-linkedin text-xl"></i>
                  </a>
                  <a
                    href="mailto:contact@bergaman.dev"
                    className="text-gray-400 hover:text-[#e8c547] transition-colors duration-300"
                    aria-label={locale === 'tr' ? 'E-posta gönder' : 'Email'}
                  >
                    <i className="fas fa-envelope text-xl"></i>
                  </a>
                </div>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

function ThemeGlyph({ theme }) {
  return theme === 'dark' ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="12" cy="12" r="3.5" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.3 15.6A8.7 8.7 0 0 1 8.4 3.7 8.7 8.7 0 1 0 20.3 15.6Z" />
    </svg>
  );
}

function LanguageSwitch({ locale, setLocale, label, tone = 'site', fluid = false }) {
  const options = [
    { code: 'tr', label: 'TR', name: 'Türkçe' },
    { code: 'en', label: 'EN', name: 'English' },
  ];
  const containerClass = tone === 'mini'
    ? 'inline-flex items-center rounded-full border p-0.5'
    : 'preference-button inline-flex items-center rounded-full border p-0.5';
  const sizeClass = fluid ? 'h-11 flex-1' : 'h-9 shrink-0';
  return (
    <div
      role="group"
      aria-label={label}
      className={`${containerClass} ${sizeClass}`}
      style={tone === 'mini' ? { borderColor: 'var(--mini-border, rgba(232, 197, 71, 0.18))', background: 'var(--mini-surface, rgba(255, 255, 255, 0.055))' } : undefined}
    >
      {options.map((option) => {
        const isActive = locale === option.code;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => setLocale(option.code)}
            aria-pressed={isActive}
            aria-label={option.name}
            title={option.name}
            className={`inline-flex h-full min-h-0 items-center justify-center self-stretch rounded-full py-0 font-bold leading-none tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]/60 ${fluid ? 'flex-1 text-xs' : 'px-2.5 text-[11px]'} ${isActive
              ? 'bg-[#e8c547] text-[#0e1b12]'
              : tone === 'mini'
                ? 'text-[var(--mini-muted,#8f8c9a)] hover:text-white'
                : 'hover:text-[#e8c547]'
              }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
