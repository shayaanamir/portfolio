'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import Background from '@/components/UI/Background';
import Layout from '@/components/UI/Layout';
import { RadialMenu } from '@/components/UI/RadialMenu';
import { PressAnyKey } from '@/components/UI/PressAnyKey';
import { LoadingScreen } from '@/components/UI/LoadingScreen';
import { QuickLinks } from '@/components/UI/QuickLinks';
import { menuItems } from '@/data/menuItems';

const IGNORED_KEYS = ['Escape', 'Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'];

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const reduce = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Safety fallback: if the 3D scene doesn't finish its intro within 4s of loading, reveal the prompt
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      setIntroDone(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [loaded]);

  const handleLoaded = useCallback(() => {
    setLoaded(true);
  }, []);

  const handleOpen = useCallback(() => {
    setMenuOpen(true);
    // Transition scene immediately to the first active menu item
    if (menuItems.length > 0) {
      setActiveSection(menuItems[0].id);
    }
  }, []);

  const handleClose = useCallback(() => {
    setMenuOpen(false);
    setActiveSection('home');
  }, []);

  const handleSelect = useCallback((id: string) => {
    setActiveSection(id);
  }, []);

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
      e.preventDefault();
      handleOpen();
    };

    const onPointerDown = (e: MouseEvent | PointerEvent) => {
      if (menuOpen || !loaded) return;
      // Clicks on overlay links (resume, GitHub, LinkedIn) shouldn't also open the menu
      if ((e.target as Element | null)?.closest?.('[data-ui]')) return;
      // Allow any mouse button click to enter
      handleOpen();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, loaded, handleClose, handleOpen]);

  const uiLayer = (
    <div
      id="ui-portal-root"
      className="fixed inset-0 pointer-events-none select-none"
      style={{ zIndex: 999999, isolation: 'isolate' }}
    >
      <AnimatePresence>{loaded ? null : <LoadingScreen key="loading" />}</AnimatePresence>
      <QuickLinks />
      <AnimatePresence mode="wait">
        {menuOpen ? (
          <motion.div
            key="menu"
            className="pointer-events-none absolute inset-0 origin-bottom-left"
            initial={reduce ? false : { opacity: 0, rotate: -24 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduce ? undefined : { opacity: 0, rotate: -24 }}
            transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
          >
            <RadialMenu
              items={menuItems}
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
      />

      {/* Render UI layer directly into document.body to guarantee it is above all CSS3D billboards */}
      {mounted ? createPortal(uiLayer, document.body) : null}
    </Layout>
  );
}
