'use client';

import React, { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import Layout from '@/components/UI/Layout';
import { RadialMenu } from '@/components/UI/RadialMenu';
import { PressAnyKey } from '@/components/UI/PressAnyKey';
import { QuickLinks } from '@/components/UI/QuickLinks';
import { menuItems } from '@/data/menuItems';
import { MobileSectionSheet } from '@/components/Mobile/MobileSectionSheet';
import { MobileAbout } from '@/components/Mobile/MobileAbout';
import { MobileProjects } from '@/components/Mobile/MobileProjects';
import { MobileExperience } from '@/components/Mobile/MobileExperience';
import { MobileContact } from '@/components/Mobile/MobileContact';
import { useCameraArrived, useIsMobileLayout } from '@/components/Mobile/hooks';
import { dialGesture } from '@/components/UI/dialGesture';
import { SimplePortfolio } from '@/components/Simple/SimplePortfolio';
import { useSimpleMode } from '@/components/Simple/useSimpleMode';
import { playNavSound, preloadNavSound, startMusic, unlockAudio } from '@/components/Audio/sound';

// The 3D scene (and three.js with it) only downloads in 3D mode
const Background = dynamic(() => import('@/components/UI/Background'), { ssr: false });
const LoadingScreen = dynamic(
  () => import('@/components/UI/LoadingScreen').then((m) => m.LoadingScreen),
  { ssr: false, loading: () => <div className="absolute inset-0 z-30 bg-[#141414]" /> },
);

/** Phone layouts for billboards. A section without one keeps showing its 3D billboard. */
const MOBILE_SECTIONS: Record<string, () => React.ReactElement> = {
  about: MobileAbout,
  projects: MobileProjects,
  experience: MobileExperience,
  contact: MobileContact,
};

const noopSubscribe = () => () => {};

const IGNORED_KEYS = ['Escape', 'Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'];

export default function Home() {
  const [simple, setSimple] = useSimpleMode();
  if (simple) return <SimplePortfolio onExit={() => setSimple(false)} />;
  return <CityPortfolio onSimple={() => setSimple(true)} />;
}

/** The full experience: the 3D city with a billboard per section. */
function CityPortfolio({ onSimple }: { onSimple: () => void }) {
  // False while prerendering, true in the browser: the UI portal needs document.body
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [introDone, setIntroDone] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // The visitor clicked or pressed a key on the loading screen. Browsers only allow sound
  // after an interaction, so the fly-in (and the music after it) waits for this.
  const [entered, setEntered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const reduce = useReducedMotion();

  // Phones: once the camera reaches a billboard, open it as a readable full-screen sheet
  const isMobile = useIsMobileLayout();
  const arrived = useCameraArrived(activeSection);
  // The sheet opens only when asked for (Read button, tapping the billboard, or the
  // sheet's own section tabs); arriving at a billboard never opens it by itself.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const MobileContent = MOBILE_SECTIONS[activeSection];
  const hasSheet = isMobile && menuOpen && !!MobileContent && arrived;
  const sheetOpen = hasSheet && openFor === activeSection;
  const activeIndex = menuItems.findIndex((item) => item.id === activeSection);

  useEffect(() => {
    preloadNavSound();
  }, []);

  // The music comes in once the intro fly-in has finished
  useEffect(() => {
    if (introDone) startMusic();
  }, [introDone]);

  // Safety fallback: if the 3D scene doesn't finish its intro within 4s of entering, reveal the prompt
  useEffect(() => {
    if (!entered) return;
    const timer = setTimeout(() => {
      setIntroDone(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [entered]);

  const handleEnter = useCallback(() => {
    unlockAudio();
    playNavSound();
    setEntered(true);
  }, []);

  const handleLoaded = useCallback(() => {
    setLoaded(true);
  }, []);

  const handleOpen = useCallback(() => {
    playNavSound();
    setMenuOpen(true);
    // Transition scene immediately to the first active menu item
    if (menuItems.length > 0) {
      setActiveSection(menuItems[0].id);
    }
  }, []);

  const handleClose = useCallback(() => {
    playNavSound();
    setMenuOpen(false);
    setActiveSection('home');
  }, []);

  // Picking a section from the radial menu flies there and shows the billboard
  const handleSelect = useCallback((id: string) => {
    setOpenFor(null);
    setActiveSection(id);
  }, []);

  // Moving on from inside the sheet keeps reading: it reopens at the next section
  const handleSheetNavigate = useCallback((id: string) => {
    playNavSound();
    setOpenFor(id);
    setActiveSection(id);
  }, []);

  const dismissSheet = useCallback(() => {
    setOpenFor(null);
  }, []);

  // Phones: tapping the billboard you're looking at opens it for reading. The tap is
  // matched against the billboard's on-screen box, because on touch screens it lands on
  // the WebGL canvas rather than the billboard element. Capture phase, so it never also
  // reaches the tiny buttons inside the 3D billboard.
  useEffect(() => {
    if (!hasSheet || sheetOpen) return;
    // Only a press that stays put counts as a tap (a mouse drag still fires a click)
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e: MouseEvent) => {
      // A drag on the radial menu that lifts over the billboard isn't a tap on it
      if (dialGesture.suppressNextClick) return;
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) return;
      const target = e.target as Element | null;
      const onBillboard = !!target?.closest?.(`.billboard-${activeSection}`);
      // Taps on the menu, the quick links or the Read button keep doing their own thing
      if (!onBillboard && target?.closest?.('button, a, [data-ui]')) return;
      const box = document.querySelector(`.billboard-${activeSection}`)?.getBoundingClientRect();
      const inBox = !!box && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
      if (!onBillboard && !inBox) return;
      e.preventDefault();
      e.stopPropagation();
      setOpenFor(activeSection);
    };
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('click', onClick, true);
    };
  }, [hasSheet, sheetOpen, activeSection]);

  // The sheet gets its own history entry, so the phone's back gesture closes it
  // instead of leaving the site.
  useEffect(() => {
    if (!sheetOpen) return;
    if (!window.history.state?.mobileSheet) {
      window.history.pushState({ ...window.history.state, mobileSheet: true }, '');
    }
    const onPop = () => dismissSheet();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [sheetOpen, dismissSheet]);

  // Moved to a section with no sheet, or left the menu: drop the sheet's history entry
  // so the next back press isn't spent on nothing.
  useEffect(() => {
    if ((!menuOpen || !MobileContent) && window.history.state?.mobileSheet) {
      window.history.back();
    }
  }, [menuOpen, MobileContent]);

  const closeSheet = useCallback(() => {
    // Going back pops the sheet's history entry; the popstate listener then dismisses it
    if (window.history.state?.mobileSheet) window.history.back();
    else dismissSheet();
  }, [dismissSheet]);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (menuOpen) {
        if (e.key === 'Escape') {
          handleClose();
        }
        return;
      }
      // Any key opens the menu once the scene has loaded; this also skips the rest of the intro fly-in
      if (!loaded) return;
      if (IGNORED_KEYS.includes(e.key)) return;
      // Keys pressed on an overlay control (e.g. Enter on the music toggle) belong to that control
      if ((e.target as Element | null)?.closest?.('[data-ui]')) return;
      e.preventDefault();
      // The first key press only enters the city and starts the fly-in
      if (!entered) handleEnter();
      else handleOpen();
    };

    const onPointerDown = (e: MouseEvent | PointerEvent) => {
      if (menuOpen || !loaded) return;
      // Clicks on overlay links (resume, GitHub, LinkedIn) shouldn't also open the menu
      if ((e.target as Element | null)?.closest?.('[data-ui]')) return;
      // Allow any mouse button click to enter
      if (!entered) handleEnter();
      else handleOpen();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, loaded, entered, handleClose, handleOpen, handleEnter]);

  const uiLayer = (
    <div
      id="ui-portal-root"
      className="fixed inset-0 pointer-events-none select-none"
      style={{ zIndex: 999999, isolation: 'isolate' }}
    >
      <AnimatePresence>{entered ? null : <LoadingScreen key="loading" ready={loaded} onSimple={onSimple} />}</AnimatePresence>
      <QuickLinks onSimple={onSimple} />
      <AnimatePresence>
        {sheetOpen ? (
          <MobileSectionSheet
            key="mobile-sheet"
            section={activeSection}
            prev={menuItems[activeIndex - 1]}
            next={menuItems[activeIndex + 1]}
            onClose={closeSheet}
            onNavigate={handleSheetNavigate}
          >
            <MobileContent />
          </MobileSectionSheet>
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {hasSheet && !sheetOpen ? (
          <motion.button
            key="reopen"
            data-ui
            type="button"
            onClick={() => setOpenFor(activeSection)}
            className="pointer-events-auto absolute right-4 top-16 z-40 px-4 py-2.5"
            style={{ background: '#D92323', border: '2px solid #FFFFFF', boxShadow: '4px 4px 0 #0D0D0D', skewX: -12 }}
            initial={reduce ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: 16 }}
            transition={{ duration: 0.2 }}
          >
            <span style={{ display: 'inline-block', transform: 'skewX(12deg)', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#FFFFFF' }}>
              Read {menuItems[activeIndex]?.label.toLowerCase()} ↗
            </span>
          </motion.button>
        ) : null}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {menuOpen && !sheetOpen ? (
          // The radial menu draws its own clockwise open / close sweep
          <motion.div
            key="menu"
            className="pointer-events-none absolute inset-0"
          >
            <RadialMenu
              items={menuItems}
              initialIndex={Math.max(0, activeIndex)}
              onSelect={handleSelect}
              onClose={handleClose}
            />
          </motion.div>
        ) : loaded && introDone ? (
          <PressAnyKey
            key="prompt"
            onEnter={handleOpen}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );

  return (
    <Layout>
      {/* Persistent 3D Three.js Canvas */}
      <Background
        activeSection={activeSection}
        onIntroComplete={handleIntroComplete}
        onLoaded={handleLoaded}
        paused={sheetOpen}
        started={entered}
      />

      {/* Render UI layer directly into document.body to guarantee it is above all CSS3D billboards */}
      {mounted ? createPortal(uiLayer, document.body) : null}
    </Layout>
  );
}
