import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CHURCH } from '../config/church';
import MEDIA_CONFIG from '../config/media';
import ChurchStructuredData from './ChurchStructuredData';
import BagButton from './tienda/BagButton';
import CartDrawer from './tienda/CartDrawer';
import './tienda/tienda.css';

const GIVE_LINKS = [
  { path: '/donate', label: 'Diezmos y Ofrendas' },
  { path: '/ayuda-al-necesitado', label: 'Ayuda al Necesitado' },
];

const Layout = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [giveOpen, setGiveOpen] = useState(false);
  const [mobileGiveOpen, setMobileGiveOpen] = useState(false);
  const giveRef = useRef(null);
  const giveButtonRef = useRef(null);
  const giveCloseTimer = useRef(null);
  const giveItemRefs = useRef([]);
  const location = useLocation();

  const isActive = useCallback(
    (path) => {
      if (path === '/') return location.pathname === '/';
      return location.pathname.startsWith(path);
    },
    [location.pathname]
  );

  const giveActive = isActive('/donate') || isActive('/ayuda-al-necesitado');

  const navigationItems = useMemo(
    () => [
      { path: '/', label: 'Inicio' },
      { path: '/about', label: 'Acerca de' },
      { path: '/events', label: 'Eventos' },
      { path: '/prayer', label: 'Oración' },
      { path: '/visit', label: 'Visítanos' },
      { path: '/tienda', label: 'Tienda' },
      { path: '/donate', label: 'Dar' },
    ],
    []
  );

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 24);
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setGiveOpen(false);
    setMobileGiveOpen(false);
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let attempts = 0;
      let frame = 0;
      const scrollToHash = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 20) {
          frame = window.requestAnimationFrame(scrollToHash);
        } else {
          window.scrollTo(0, 0);
        }
      };
      frame = window.requestAnimationFrame(scrollToHash);
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [location.pathname, location.hash]);

  const clearGiveCloseTimer = useCallback(() => {
    if (giveCloseTimer.current) {
      window.clearTimeout(giveCloseTimer.current);
      giveCloseTimer.current = null;
    }
  }, []);

  const openGiveMenu = useCallback(() => {
    clearGiveCloseTimer();
    setGiveOpen(true);
  }, [clearGiveCloseTimer]);

  const scheduleGiveClose = useCallback(() => {
    clearGiveCloseTimer();
    giveCloseTimer.current = window.setTimeout(() => {
      setGiveOpen(false);
      giveCloseTimer.current = null;
    }, 180);
  }, [clearGiveCloseTimer]);

  useEffect(() => () => clearGiveCloseTimer(), [clearGiveCloseTimer]);

  const focusGiveItem = useCallback((index) => {
    const items = giveItemRefs.current.filter(Boolean);
    if (!items.length) return;
    const next = (index + items.length) % items.length;
    items[next]?.focus();
  }, []);

  const onGiveButtonKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openGiveMenu();
        window.requestAnimationFrame(() => focusGiveItem(0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openGiveMenu();
        window.requestAnimationFrame(() => focusGiveItem(GIVE_LINKS.length - 1));
      } else if (event.key === 'Escape') {
        setGiveOpen(false);
      }
    },
    [focusGiveItem, openGiveMenu]
  );

  const onGiveMenuKeyDown = useCallback(
    (event) => {
      const items = giveItemRefs.current.filter(Boolean);
      const current = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusGiveItem(current + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusGiveItem(current - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusGiveItem(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusGiveItem(items.length - 1);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        setGiveOpen(false);
        giveButtonRef.current?.focus();
      }
    },
    [focusGiveItem]
  );

  useEffect(() => {
    if (!giveOpen) return undefined;
    const onPointerDown = (event) => {
      if (giveRef.current && !giveRef.current.contains(event.target)) {
        setGiveOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setGiveOpen(false);
        giveButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [giveOpen]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  // Keep the homepage header readable over its light editorial hero, while
  // retaining the frosted state on scroll or when the mobile menu is open.
  const solidNav =
    isScrolled ||
    isMenuOpen ||
    location.pathname === '/' ||
    location.pathname === '/ayuda-al-necesitado' ||
    location.pathname.startsWith('/tienda');

  return (
    <div className="site-shell">
      <ChurchStructuredData />
      <a
        href="#contenido-principal"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-block focus:h-auto focus:w-auto focus:overflow-visible focus:whitespace-normal focus:bg-ink focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brass"
      >
        Saltar al contenido principal
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-all duration-500 ease-cinematic ${
          solidNav
            ? 'border-b border-ink/5 bg-paper/90 shadow-[0_10px_40px_rgba(2,21,38,0.06)] backdrop-blur-xl'
            : 'bg-transparent'
        }`}
      >
        <div className="container-site">
          <div className="flex h-20 items-center justify-between gap-6">
            <Link
              to="/"
              className="group flex items-center gap-3"
              aria-label="Obra de Adulam — Inicio"
            >
              <div className="h-11 w-11 overflow-hidden ring-1 ring-white/20 transition duration-500 group-hover:ring-brass/50">
                <img
                  src="/Adulam Logo.jpg"
                  alt="Obra de Adulam"
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </div>
              <div className="hidden min-[420px]:block leading-tight">
                <span
                  className={`block font-display text-xl font-semibold tracking-tight transition-colors duration-500 ${
                    solidNav ? 'text-ink' : 'text-white'
                  }`}
                >
                  Obra de Adulam
                </span>
                <span
                  className={`block text-[0.65rem] uppercase tracking-[0.18em] transition-colors duration-500 ${
                    solidNav ? 'text-ink/50' : 'text-white/65'
                  }`}
                >
                  Richmond, CA
                </span>
              </div>
            </Link>

            <nav
              className="hidden items-center gap-1 xl:flex"
              role="navigation"
              aria-label="Navegación principal"
            >
              {navigationItems.map((item) =>
                item.path === '/donate' ? (
                  <div
                    key={item.path}
                    ref={giveRef}
                    className="relative"
                    onMouseEnter={openGiveMenu}
                    onMouseLeave={scheduleGiveClose}
                  >
                    <button
                      ref={giveButtonRef}
                      type="button"
                      className={`relative px-3 py-2 font-sans text-[0.78rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                        giveActive
                          ? solidNav
                            ? 'text-ocean'
                            : 'text-white'
                          : solidNav
                            ? 'text-ink/60 hover:text-ink'
                            : 'text-white/70 hover:text-white'
                      }`}
                      aria-expanded={giveOpen}
                      aria-haspopup="menu"
                      aria-controls="menu-dar"
                      onKeyDown={onGiveButtonKeyDown}
                      onClick={(event) => {
                        if (event.detail === 0) {
                          setGiveOpen((open) => !open);
                          return;
                        }
                        clearGiveCloseTimer();
                        setGiveOpen(true);
                      }}
                    >
                      Dar
                      <span
                        className={`absolute bottom-0 left-3 right-3 h-px origin-left bg-current transition-transform duration-500 ease-cinematic ${
                          giveActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </button>
                    {giveOpen && (
                      <div
                        id="menu-dar"
                        className="aan-nav-panel"
                        role="menu"
                        aria-label="Dar"
                        onKeyDown={onGiveMenuKeyDown}
                      >
                        {GIVE_LINKS.map((link, index) => (
                          <Link
                            key={link.path}
                            ref={(node) => {
                              giveItemRefs.current[index] = node;
                            }}
                            to={link.path}
                            role="menuitem"
                            tabIndex={0}
                            aria-current={location.pathname === link.path ? 'page' : undefined}
                            onClick={() => setGiveOpen(false)}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-3 py-2 font-sans text-[0.78rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                      isActive(item.path)
                        ? solidNav
                          ? 'text-ocean'
                          : 'text-white'
                        : solidNav
                          ? 'text-ink/60 hover:text-ink'
                          : 'text-white/70 hover:text-white'
                    }`}
                    aria-current={isActive(item.path) ? 'page' : undefined}
                  >
                    {item.label}
                    <span
                      className={`absolute bottom-0 left-3 right-3 h-px origin-left bg-current transition-transform duration-500 ease-cinematic ${
                        isActive(item.path) ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </Link>
                )
              )}
              <Link
                to="/visit"
                className={`ml-3 btn ${
                  solidNav ? 'btn-primary' : 'btn-light'
                } !px-5 !py-2.5 !text-xs uppercase tracking-[0.14em]`}
              >
                Planifica Tu Visita
              </Link>
              <span className={solidNav ? 'text-ink' : 'text-white'}>
                <BagButton />
              </span>
            </nav>

            <div className={`relative z-[80] flex items-center xl:hidden ${solidNav ? 'text-ink' : 'text-white'}`}>
              <BagButton />
              <button
                type="button"
                className="relative flex h-11 w-11 items-center justify-center"
              onClick={toggleMenu}
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMenuOpen}
            >
              <span className="sr-only">Menú</span>
              <div className="relative h-4 w-6">
                <span
                  className={`absolute left-0 top-0 h-[1.5px] w-6 bg-current transition-all duration-500 ease-cinematic ${
                    isMenuOpen ? 'translate-y-[7px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`absolute left-0 top-[7px] h-[1.5px] w-6 bg-current transition-all duration-300 ${
                    isMenuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 top-[14px] h-[1.5px] w-6 bg-current transition-all duration-500 ease-cinematic ${
                    isMenuOpen ? '-translate-y-[7px] -rotate-45' : ''
                  }`}
                />
              </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile overlay menu */}
      <div
        className={`fixed inset-0 z-[60] xl:hidden transition-all duration-700 ease-cinematic ${
          isMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
        aria-hidden={!isMenuOpen}
      >
        <div
          className={`absolute inset-0 bg-ink/50 backdrop-blur-sm transition-opacity duration-500 ${
            isMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setIsMenuOpen(false)}
        />
        <div
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-[#FAF9F7] px-8 pb-10 pt-28 shadow-2xl transition-transform duration-700 ease-cinematic ${
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <nav className="flex flex-1 flex-col gap-2" aria-label="Navegación móvil">
            {navigationItems.map((item, index) =>
              item.path === '/donate' ? (
                <div key={item.path} className="border-b border-ink/10">
                  <button
                    type="button"
                    className={`flex w-full items-center justify-between py-4 text-left font-display text-3xl transition-colors ${
                      giveActive ? 'text-ocean' : 'text-ink hover:text-ocean'
                    }`}
                    aria-expanded={mobileGiveOpen}
                    aria-controls="menu-dar-movil"
                    onClick={() => setMobileGiveOpen((open) => !open)}
                  >
                    Dar
                    <span className="font-sans text-2xl text-ocean" aria-hidden="true">
                      {mobileGiveOpen ? '–' : '+'}
                    </span>
                  </button>
                  {mobileGiveOpen && (
                    <div id="menu-dar-movil" className="flex flex-col gap-1 pb-4">
                      {GIVE_LINKS.map((link) => (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setIsMenuOpen(false)}
                          className={`min-h-11 py-2 pl-1 font-sans text-lg ${
                            location.pathname === link.path ? 'text-ocean' : 'text-ink/75'
                          }`}
                          aria-current={location.pathname === link.path ? 'page' : undefined}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`border-b border-ink/10 py-4 font-display text-3xl transition-colors ${
                    isActive(item.path) ? 'text-ocean' : 'text-ink hover:text-ocean'
                  }`}
                  style={{
                    transitionDelay: isMenuOpen ? `${index * 40}ms` : '0ms',
                  }}
                  aria-current={isActive(item.path) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
          <Link
            to="/visit"
            onClick={() => setIsMenuOpen(false)}
            className="btn-primary mt-8 w-full uppercase tracking-[0.14em]"
          >
            Planifica Tu Visita
          </Link>
          <p className="mt-6 text-sm text-ink/50">
            Domingos · {CHURCH.serviceTime}<br />
            {CHURCH.addressShort}
          </p>
        </div>
      </div>

      <main id="contenido-principal" className="flex-grow" tabIndex={-1}>
        {children}
      </main>
      <CartDrawer />

      <footer className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(3,52,110,0.45),transparent_55%)]" />
        <div className="container-site relative z-10 py-16 md:py-20">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="font-display text-4xl text-white">Obra de Adulam</p>
              <p className="mt-4 max-w-sm text-white/65 leading-relaxed">
                Ministerios Sobre El Final De Los Tiempos. Una comunidad llamada a enseñar
                y ejercer el sacerdocio de Dios.
              </p>
              <div className="mt-8 flex flex-wrap gap-5 text-sm">
                <a
                  href={MEDIA_CONFIG.youtube.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-white/70 hover:text-white"
                >
                  YouTube
                </a>
                <a
                  href="https://www.facebook.com/profile.php?id=100093414965081"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-white/70 hover:text-white"
                >
                  Facebook
                </a>
                <a
                  href="https://www.instagram.com/obradeadulam/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-white/70 hover:text-white"
                >
                  Instagram
                </a>
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="eyebrow text-brass-soft">Explorar</p>
              <ul className="mt-5 space-y-3">
                {navigationItems.map((item) =>
                  item.path === '/donate' ? (
                    <li key={item.path}>
                      <Link to="/donate" className="text-white/70 transition hover:text-white">
                        Diezmos y Ofrendas
                      </Link>
                      <Link
                        to="/ayuda-al-necesitado"
                        className="mt-3 block text-white/70 transition hover:text-white"
                      >
                        Ayuda al Necesitado
                      </Link>
                    </li>
                  ) : (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="text-white/70 transition hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="eyebrow text-brass-soft">Visítanos</p>
              <p className="mt-5 text-white/80 leading-relaxed">
                {CHURCH.addressLines[0]}<br />
                {CHURCH.addressLines[1]}<br />
                {CHURCH.addressLines[2]}
              </p>
              <p className="mt-4 text-white/80">{CHURCH.serviceLabel}</p>
              <a
                href={`mailto:${CHURCH.email}`}
                className="mt-4 inline-block link-underline text-white/70 hover:text-white"
              >
                {CHURCH.email}
              </a>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Obra de Adulam. Todos los derechos reservados.</p>
            <p className="font-display text-base italic text-white/55">
              Encuentra a Dios. Encuentra comunidad. Crece en fe.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default React.memo(Layout);
