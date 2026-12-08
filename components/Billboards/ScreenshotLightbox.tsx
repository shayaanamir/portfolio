import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Screenshot } from '@/app/data/portfolio';
import { useOverlayKeys } from './useEscapeToClose';
import './billboard_glitch.css';

const ARCHIVO = "'Archivo Black', Impact, sans-serif";
const MONO = "'Roboto Mono', ui-monospace, monospace";

const MIN_SCALE = 1;
const MAX_SCALE = 6;
const STEP = 1.5; // per +/- press
const DOUBLE_CLICK_SCALE = 2.5;

type View = { scale: number; x: number; y: number };
const FIT: View = { scale: 1, x: 0, y: 0 };

function ControlButton({ label, onClick, disabled, children, wide }: {
  label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode; wide?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const active = hovered && !disabled;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        height: '46px', minWidth: '46px', padding: wide ? '0 14px' : 0,
        border: '3px solid #FFFFFF',
        background: active ? '#FFFFFF' : '#0D0D0D',
        color: active ? '#0D0D0D' : '#FFFFFF',
        opacity: disabled ? 0.35 : 1,
        fontFamily: wide ? MONO : ARCHIVO, fontSize: wide ? '15px' : '22px', fontWeight: 700,
        letterSpacing: wide ? '0.14em' : 0, lineHeight: 1,
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 0.15s, color 0.15s',
      }}
    >
      {children}
    </button>
  );
}

function ArrowButton({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      aria-label={side === 'left' ? 'Previous screenshot' : 'Next screenshot'}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'absolute', top: '50%', [side]: '20px', zIndex: 2,
        width: '64px', height: '64px', marginTop: '-32px',
        border: '4px solid #FFFFFF',
        background: hovered ? '#D92323' : '#0D0D0D',
        color: '#FFFFFF', fontFamily: ARCHIVO, fontSize: '30px', lineHeight: 1,
        transform: `skewX(${side === 'left' ? 8 : -8}deg)`,
        boxShadow: hovered ? 'none' : '5px 5px 0px #732424',
        cursor: 'pointer',
        transition: 'background 0.15s, box-shadow 0.15s',
      }}
    >
      {side === 'left' ? '←' : '→'}
    </button>
  );
}

/**
 * Full-screen, zoomable screenshot viewer. Portalled to <body> so it sits flat on the
 * screen above the 3D scene instead of on the (small, angled) billboard.
 *
 * Zoom: scroll wheel (toward the cursor), double-click, +/- buttons or keys. Drag to pan.
 * Arrows switch screenshots; Escape or a click on the backdrop closes.
 */
export function ScreenshotLightbox({ screenshots, startIndex, title, onClose }: {
  screenshots: Screenshot[]; startIndex: number; title: string; onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [view, setView] = useState<View>(FIT);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{
    id: number; x: number; y: number; startX: number; startY: number;
    moved: boolean;
    /** Pressed on the empty stage, not the image: a click there closes. */
    onBackdrop: boolean;
  } | null>(null);

  const count = screenshots.length;
  const shot = screenshots[index];
  const zoomed = view.scale > MIN_SCALE;

  /** Keep the zoomed image covering the stage: no panning it off into empty space. */
  const clamp = useCallback((v: View): View => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return v;
    const maxX = Math.max(0, (img.offsetWidth * v.scale - stage.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * v.scale - stage.clientHeight) / 2);
    return { scale: v.scale, x: Math.min(maxX, Math.max(-maxX, v.x)), y: Math.min(maxY, Math.max(-maxY, v.y)) };
  }, []);

  /** Zoom to `scale`, keeping the image point under (clientX, clientY) fixed. Defaults to the stage centre. */
  const zoomTo = useCallback((scale: number, clientX?: number, clientY?: number) => {
    setView((v) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
      if (next === MIN_SCALE) return FIT;
      const rect = stageRef.current?.getBoundingClientRect();
      // Cursor position relative to the stage centre
      const px = rect && clientX !== undefined ? clientX - (rect.left + rect.width / 2) : 0;
      const py = rect && clientY !== undefined ? clientY - (rect.top + rect.height / 2) : 0;
      const k = next / v.scale;
      return clamp({ scale: next, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
    });
  }, [clamp]);

  const go = useCallback((delta: number) => {
    if (count < 2) return;
    setIndex((i) => (i + delta + count) % count);
    setView(FIT);
  }, [count]);

  useOverlayKeys((e) => {
    switch (e.key) {
      case 'Escape': onClose(); return true;
      case 'ArrowLeft': go(-1); return true;
      case 'ArrowRight': go(1); return true;
      case '+': case '=': zoomTo(view.scale * STEP); return true;
      case '-': case '_': zoomTo(view.scale / STEP); return true;
      case '0': setView(FIT); return true;
      // Swallow the rest of the menu's keys so the section can't change behind the viewer
      case 'ArrowUp': case 'ArrowDown': return true;
      default: return false;
    }
  });

  // Wheel zoom. Attached by hand: React's onWheel is passive, so it can't stop the page scrolling.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018));
      setView((v) => {
        const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale * factor));
        if (next === MIN_SCALE) return FIT;
        const rect = stage.getBoundingClientRect();
        const px = e.clientX - (rect.left + rect.width / 2);
        const py = e.clientY - (rect.top + rect.height / 2);
        const k = next / v.scale;
        return clamp({ scale: next, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
      });
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [clamp]);

  // Re-clamp when the window resizes so a zoomed image doesn't end up stranded
  useEffect(() => {
    const onResize = () => setView((v) => clamp(v));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [clamp]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    // Leave buttons alone: capturing their pointer would retarget the click to the stage
    if ((e.target as HTMLElement).closest('button')) return;
    drag.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY,
      moved: false, onBackdrop: e.target === e.currentTarget,
    };
    if (zoomed) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 4) d.moved = true;
    if (!zoomed) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    // A plain click on the empty stage (not the image, not the end of a drag) closes
    if (!d.moved && d.onBackdrop) onClose();
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    if (zoomed) setView(FIT);
    else zoomTo(DOUBLE_CLICK_SCALE, e.clientX, e.clientY);
  };

  if (!shot) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshot viewer`}
      className="lightbox-in"
      // Clicks must not reach the project card behind: React bubbles portal events to it.
      onClick={(e) => e.stopPropagation()}
      style={{
        // Above #ui-portal-root (999999), which holds the radial menu
        position: 'fixed', inset: 0, zIndex: 1000000,
        display: 'flex', flexDirection: 'column',
        background: 'rgba(13,13,13,0.94)',
        color: '#FFFFFF',
      }}
    >
      {/* Halftone + scanlines */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(217,35,35,0.22) 1.6px, transparent 1.7px)',
        backgroundSize: '9px 9px',
      }} aria-hidden="true" />

      {/* Top bar */}
      <div style={{
        position: 'relative', zIndex: 3, flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap',
        padding: '14px 20px',
        background: '#D92323', borderBottom: '4px solid #FFFFFF',
      }}>
        <span style={{
          fontFamily: ARCHIVO, fontSize: '26px', textTransform: 'uppercase', lineHeight: 1,
          background: '#0D0D0D', color: '#FFFFFF', padding: '6px 12px', transform: 'skewX(-8deg)',
        }}>
          {title}
        </span>
        <span style={{ fontFamily: MONO, fontSize: '15px', fontWeight: 700, letterSpacing: '0.2em', color: '#0D0D0D' }}>
          {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </span>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ControlButton label="Zoom out" onClick={() => zoomTo(view.scale / STEP)} disabled={!zoomed}>−</ControlButton>
          <span style={{
            minWidth: '72px', textAlign: 'center',
            fontFamily: MONO, fontSize: '16px', fontWeight: 700, letterSpacing: '0.08em',
            background: '#0D0D0D', color: '#FFFFFF', padding: '12px 8px',
          }} aria-live="polite">
            {Math.round(view.scale * 100)}%
          </span>
          <ControlButton label="Zoom in" onClick={() => zoomTo(view.scale * STEP)} disabled={view.scale >= MAX_SCALE}>+</ControlButton>
          <ControlButton label="Fit to screen" onClick={() => setView(FIT)} disabled={!zoomed} wide>FIT</ControlButton>
          <span style={{ width: '8px' }} aria-hidden="true" />
          <ControlButton label="Close" onClick={onClose}>✕</ControlButton>
        </div>
      </div>

      {/* Stage */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
        style={{
          position: 'relative', flex: 1, minHeight: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '28px 104px', boxSizing: 'border-box',
          overflow: 'hidden', touchAction: 'none', userSelect: 'none',
          cursor: zoomed ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
        }}
      >
        {count > 1 && <ArrowButton side="left" onClick={() => go(-1)} />}
        {count > 1 && <ArrowButton side="right" onClick={() => go(1)} />}

        {/* eslint-disable-next-line @next/next/no-img-element -- plain img for a transform-driven viewer */}
        <img
          key={shot.src}
          ref={imgRef}
          src={shot.src}
          alt={shot.alt}
          draggable={false}
          style={{
            maxWidth: '100%', maxHeight: '100%', display: 'block',
            border: '4px solid #FFFFFF',
            boxShadow: '10px 10px 0px #D92323',
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            transformOrigin: 'center center',
            transition: dragging ? 'none' : 'transform 0.12s ease-out',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Caption + hints */}
      <div style={{
        position: 'relative', zIndex: 3, flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap',
        padding: '12px 20px 16px',
        borderTop: '3px solid #FFFFFF', background: '#0D0D0D',
      }}>
        <span style={{
          fontFamily: "'Barlow Condensed', Oswald, sans-serif", fontSize: '24px', fontWeight: 800,
          fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          {shot.alt}
        </span>
        <span style={{
          marginLeft: 'auto',
          fontFamily: MONO, fontSize: '13px', fontWeight: 700, letterSpacing: '0.16em',
          color: 'rgba(255,255,255,0.6)',
        }}>
          SCROLL / DOUBLE-CLICK TO ZOOM · DRAG TO PAN{count > 1 ? ' · ← → TO SWITCH' : ''} · ESC TO CLOSE
        </span>
      </div>
    </div>,
    document.body,
  );
}
