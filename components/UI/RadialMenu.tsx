'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition, type Transition } from 'framer-motion';
import { RansomText } from './RansomText';
import { MenuHighlight } from './MenuHighlight';
import { dialGesture } from './dialGesture';
import { playNavSound } from '@/components/Audio/sound';

export type MenuItem = {
  id: string;
  label: string;
};

type RadialMenuProps = {
  items: MenuItem[];
  initialIndex?: number;
  onSelect?: (id: string) => void;
  onClose?: () => void;
};

// Clock geometry (px). The clock's center sits just off the bottom-left corner,
// so a quarter of the dial is visible. The dial and labels rotate together so the
// selected option always lands under the fixed hand.
const SIZE = 640;
const CX = -40;
const CY = SIZE + 40;
const DIAL_RADIUS = 360;
const LABEL_RADIUS = 386;
const HUB_RADIUS = 190;
const FOCAL_ANGLE = 44;
const STEP = 20;
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const MINOR_TICKS = Array.from({ length: 120 }, (_, i) => i * 3);
const PAD = 24;
// Opening sweep, in conic degrees clockwise from 12 o'clock around the clock centre.
// The visible quarter runs from 12 to 3 o'clock, so the sweep only needs to cover that.
const SWEEP_START = -8;
const SWEEP_END = 112;
const SWEEP_PAD = 240;
// The sweeping hand is a long minute hand, reaching nearly to the dial's rim
const SWEEP_HAND = DIAL_RADIUS - 24;
const SWEEP_MASK = `conic-gradient(from 0deg at ${CX + SWEEP_PAD}px ${CY + SWEEP_PAD}px, #000 0deg, #000 var(--sweep), transparent calc(var(--sweep) + 4deg))`;
const SWEEP_IN: Transition = { duration: 0.4, ease: [0.23, 1, 0.32, 1] };
const SWEEP_OUT: Transition = { duration: 0.26, ease: [0.55, 0, 0.75, 0] };
/** Animation target for the mask's --sweep angle (a CSS variable, which framer-motion can tween). */
const sweepTo = (deg: number, transition?: Transition) =>
  ({ '--sweep': `${deg}deg`, transition }) as TargetAndTransition;
// The close button fills the hub up to the inside edge of its red ring
const CLOSE_R = HUB_RADIUS - 4;
/** clip-path for a circle on the clock centre, in the close button's box (the hub's visible quarter). */
const hubCircle = (r: number) => `circle(${r}px at ${CX}px ${CLOSE_R}px)`;
// Degrees the finger must travel around the dial's centre to move one item.
// A little under STEP, so the dial feels like it keeps up with the finger.
const DRAG_STEP = 16;
// Travel (degrees) before a press counts as a drag rather than a tap.
const DRAG_SLOP = 4;

export function RadialMenu({ items, initialIndex = 0, onSelect, onClose }: RadialMenuProps) {
  const [active, setActive] = useState(initialIndex);
  // Mirrors `active` so moves can act on the current index outside a state updater
  const activeRef = useRef(initialIndex);
  const reduce = useReducedMotion();
  // Touch screens have no arrow keys, so the hint says to turn the dial instead
  const [touch] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches,
  );
  const navRef = useRef<HTMLElement>(null);

  const goTo = useCallback(
    (next: number) => {
      if (next === activeRef.current || !items[next]) return;
      activeRef.current = next;
      setActive(next);
      playNavSound();
      onSelect?.(items[next].id);
    },
    [items, onSelect],
  );

  const move = useCallback(
    (delta: number) => {
      goTo(Math.min(items.length - 1, Math.max(0, activeRef.current + delta)));
    },
    [items.length, goTo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        move(-1);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, onClose]);

  // Turning the dial: a drag that starts anywhere in the bottom half of the screen
  // turns it. The pointer's angle around the clock centre (off the bottom-left
  // corner) steps through the items: up / anticlockwise is the next item. A press
  // that doesn't move is left alone, so taps still reach whatever is underneath.
  const moveRef = useRef(move);
  useEffect(() => {
    moveRef.current = move;
  }, [move]);

  useEffect(() => {
    type Drag = { cx: number; cy: number; last: number; acc: number; moved: boolean; id: number };
    let drag: Drag | null = null;
    const angleAt = (d: { cx: number; cy: number }, x: number, y: number) =>
      (Math.atan2(-(y - d.cy), x - d.cx) * 180) / Math.PI;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.clientY < window.innerHeight / 2) return;
      const nav = navRef.current;
      if (!nav) return;
      // The nav is scaled from its bottom-left corner, so map the clock centre to the screen
      const rect = nav.getBoundingClientRect();
      const scale = rect.width / SIZE;
      const centre = { cx: rect.left + CX * scale, cy: rect.top + CY * scale };
      drag = { ...centre, last: angleAt(centre, e.clientX, e.clientY), acc: 0, moved: false, id: e.pointerId };
    };

    const onMove = (e: PointerEvent) => {
      const d = drag;
      if (!d || d.id !== e.pointerId) return;
      const angle = angleAt(d, e.clientX, e.clientY);
      let delta = angle - d.last;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      d.last = angle;
      d.acc += delta;
      if (!d.moved && Math.abs(d.acc) > DRAG_SLOP) d.moved = true;
      if (!d.moved) return;
      while (d.acc >= DRAG_STEP) {
        moveRef.current(1);
        d.acc -= DRAG_STEP;
      }
      while (d.acc <= -DRAG_STEP) {
        moveRef.current(-1);
        d.acc += DRAG_STEP;
      }
    };

    const onEnd = (e: PointerEvent) => {
      const d = drag;
      if (!d || d.id !== e.pointerId) return;
      drag = null;
      if (d.moved) {
        // The click that follows a drag shouldn't count as a tap on a label or billboard
        dialGesture.suppressNextClick = true;
        setTimeout(() => { dialGesture.suppressNextClick = false; }, 0);
      }
    };

    const onClick = (e: MouseEvent) => {
      if (!dialGesture.suppressNextClick) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    // Stop the browser panning, zooming or pull-to-refreshing while the menu is up,
    // so a vertical drag turns the dial instead of being taken over (pointercancel).
    const root = document.documentElement;
    const previousTouchAction = root.style.touchAction;
    root.style.touchAction = 'none';

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('click', onClick, true);
    return () => {
      root.style.touchAction = previousTouchAction;
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('click', onClick, true);
    };
  }, []);

  const spring = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 520, damping: 42, mass: 0.8 };

  const box = DIAL_RADIUS + PAD;
  const handLength = DIAL_RADIUS - 70;

  return (
    <>
    {/* Controls hint: small and quiet, stacked in the top-left corner. Hidden on phones,
        where the dial explains itself and the corner holds the quick links. */}
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute left-5 top-4 z-30 hidden md:flex flex-col items-start gap-1.5 select-none whitespace-nowrap uppercase"
      style={{ padding: '6px 9px', background: 'rgba(11, 11, 11, 0.55)', color: 'rgba(255, 255, 255, 0.6)', fontFamily: "'Barlow Condensed', 'Archivo Black', sans-serif", fontWeight: 700, fontSize: 12, letterSpacing: '0.14em' }}
      initial={reduce ? false : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.25, delay: reduce ? 0 : 0.15 } }}
      exit={reduce ? undefined : { opacity: 0, x: -8, transition: { duration: 0.15 } }}
    >
      {touch ? (
        <span className="flex items-center gap-[0.5em]"><HintKey>↻</HintKey> Drag to turn</span>
      ) : (
        <>
          <span className="flex items-center gap-[0.5em]"><HintKey>↑↓</HintKey> Switch</span>
          <span className="flex items-center gap-[0.5em]"><HintKey>Esc</HintKey> Home</span>
        </>
      )}
    </motion.div>
    <nav
      ref={navRef}
      data-ui
      aria-label="Main menu"
      className="pointer-events-none absolute bottom-0 left-0 origin-bottom-left scale-[0.62] sm:scale-[0.8] lg:scale-100 z-30"
      style={{ width: SIZE, height: SIZE }}
    >
      {/* Opening forms the clock clockwise: a conic mask on the clock centre sweeps from
          12 o'clock round to 3 (the visible quarter), with a bright hand riding its edge.
          Closing runs it backwards. The mask box is padded so labels poking out of the
          nav aren't cut off. */}
      <motion.div
        className="absolute"
        style={{
          left: -SWEEP_PAD,
          top: -SWEEP_PAD,
          width: SIZE + SWEEP_PAD * 2,
          height: SIZE + SWEEP_PAD * 2,
          ['--sweep' as string]: `${SWEEP_END}deg`,
          maskImage: SWEEP_MASK,
          WebkitMaskImage: SWEEP_MASK,
        }}
        initial={reduce ? false : sweepTo(SWEEP_START)}
        animate={sweepTo(SWEEP_END, SWEEP_IN)}
        exit={reduce ? undefined : sweepTo(SWEEP_START, SWEEP_OUT)}
      >
      <div className="absolute" style={{ left: SWEEP_PAD, top: SWEEP_PAD, width: SIZE, height: SIZE }}>
      {/* Static dial body */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 overflow-visible"
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
      >
        <circle cx={CX} cy={CY} r={DIAL_RADIUS + 8} fill="var(--p5-red, #D92323)" />
        <circle cx={CX} cy={CY} r={DIAL_RADIUS} fill="var(--p5-ink, #0b0b0b)" />
        <circle cx={CX} cy={CY} r={DIAL_RADIUS - 12} fill="none" stroke="#ffffff" strokeWidth={2} />
      </svg>

      {/* Rotating dial face: ticks, hour markers, numerals */}
      <motion.div
        aria-hidden="true"
        className="absolute h-0 w-0"
        style={{ left: CX, top: CY, transformOrigin: '0 0' }}
        initial={false}
        animate={{ rotate: -active * STEP }}
        transition={spring}
      >
        <svg
          className="absolute overflow-visible"
          style={{ left: -box, top: -box }}
          width={box * 2}
          height={box * 2}
          viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`}
        >
          {MINOR_TICKS.map((deg) => {
            const major = deg % 15 === 0;
            const a = local(deg, DIAL_RADIUS - 18);
            const b = local(deg, DIAL_RADIUS - (major ? 40 : 28));
            return (
              <line
                key={deg}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#ffffff"
                strokeOpacity={major ? 0.9 : 0.45}
                strokeWidth={major ? 3 : 1.5}
              />
            );
          })}

          {items.map((item, i) => {
            const deg = FOCAL_ANGLE - i * STEP;
            const isActive = i === active;
            const n = local(deg, DIAL_RADIUS - 92);
            return (
              <g key={item.id}>
                <polygon
                  points={wedge(deg, DIAL_RADIUS - 18, DIAL_RADIUS - 62, 2.2)}
                  fill={isActive ? 'var(--p5-cyan, #2ee9ff)' : 'var(--p5-red, #D92323)'}
                  stroke="#ffffff"
                  strokeWidth={2}
                  style={{ transition: 'fill 150ms ease-out' }}
                />
                <text
                  x={n.x}
                  y={n.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'Shoplift', 'Archivo Black', Impact, sans-serif"
                  fontSize={26}
                  fill={isActive ? '#ffffff' : 'rgba(255,255,255,0.55)'}
                  transform={`rotate(${90 - deg} ${n.x} ${n.y})`}
                  style={{ transition: 'fill 150ms ease-out' }}
                >
                  {NUMERALS[i] ?? i + 1}
                </text>
              </g>
            );
          })}

          <circle
            r={DIAL_RADIUS - 130}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.35}
            strokeWidth={1.5}
            strokeDasharray="2 9"
          />
        </svg>
      </motion.div>

      {/* Fixed clock hand pointing at the selection */}
      <div
        aria-hidden="true"
        className="absolute h-0"
        style={{
          left: CX,
          top: CY,
          width: handLength,
          transformOrigin: '0 0',
          transform: `rotate(${-FOCAL_ANGLE}deg)`,
        }}
      >
        <svg
          className="absolute left-0 top-0 -translate-y-1/2 overflow-visible"
          width={handLength}
          height={40}
          viewBox={`0 -20 ${handLength} 40`}
        >
          <polygon
            points={`0,-11 ${handLength - 48},-5 ${handLength - 48},-15 ${handLength},0 ${handLength - 48},15 ${handLength - 48},5 0,11`}
            fill="#ffffff"
            stroke="var(--p5-ink, #0b0b0b)"
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <polygon
            points={`${handLength - 42},-8 ${handLength - 12},0 ${handLength - 42},8`}
            fill="var(--p5-red, #D92323)"
          />
        </svg>
      </div>

      {/* Hub cap */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 overflow-visible"
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
      >
        <circle cx={CX} cy={CY} r={HUB_RADIUS} fill="#161616" stroke="var(--p5-red, #D92323)" strokeWidth={8} />
        <circle cx={CX} cy={CY} r={HUB_RADIUS - 14} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={1.5} />
      </svg>

      {/* Menu items riding the bezel */}
      <ul role="menu" className="contents">
        {items.map((item, i) => {
          const offset = i - active;
          const angle = FOCAL_ANGLE - offset * STEP;
          const p = point(angle, LABEL_RADIUS);
          const isActive = offset === 0;
          const distance = Math.abs(offset);

          return (
            <motion.li
              key={item.id}
              role="none"
              className="absolute left-0 top-0 h-0"
              style={{ transformOrigin: '0% 0%', zIndex: isActive ? 10 : 5 - distance }}
              initial={false}
              animate={{
                x: p.x,
                y: p.y,
                rotate: 10 - angle * 0.42,
                scale: isActive ? 1.28 : 1 - distance * 0.06,
                opacity: distance <= 2 ? 1 : distance === 3 ? 0.35 : 0,
              }}
              transition={spring}
            >
              <button
                type="button"
                role="menuitem"
                aria-current={isActive ? 'page' : undefined}
                tabIndex={distance > 3 ? -1 : 0}
                onClick={() => goTo(i)}
                className="group pointer-events-auto absolute left-0 top-0 -translate-y-1/2 whitespace-nowrap px-1 text-[40px] outline-none cursor-pointer"
              >
                <AnimatePresence>{isActive && <MenuHighlight key="hl" />}</AnimatePresence>
                <span
                  className={`relative inline-block transition-transform duration-150 ease-out ${
                    isActive ? '' : 'group-hover:translate-x-2'
                  }`}
                >
                  <RansomText text={item.label} />
                </span>
                <span className="sr-only">{item.label}</span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      {/* Close button filling the hub, in the selection highlight's colours: back to home.
          Its box is the hub's visible quarter; everything inside is clipped to the hub circle. */}
      <button
        type="button"
        onClick={() => onClose?.()}
        aria-label="Close menu and return home"
        title="Back to home (Esc)"
        className="group pointer-events-auto absolute bottom-0 left-0 cursor-pointer outline-none"
        style={{
          width: CX + CLOSE_R,
          height: SIZE - (CY - CLOSE_R),
          clipPath: hubCircle(CLOSE_R),
          backgroundColor: 'var(--p5-ink, #0b0b0b)',
        }}
      >
        {/* bright cyan rim */}
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ clipPath: hubCircle(CLOSE_R - 5), backgroundColor: 'var(--p5-cyan, #2ee9ff)' }}
        />
        {/* deep blue core, cut on a slant like the highlight, with a light glint */}
        <span
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: hubCircle(CLOSE_R - 20) }}
        >
          <span
            className="absolute inset-0"
            style={{ clipPath: 'polygon(0% 12%, 100% 0%, 100% 100%, 0% 100%)', backgroundColor: 'var(--p5-blue, #1c45f2)' }}
          />
          <span
            className="absolute inset-0 opacity-45 transition-opacity duration-150 group-hover:opacity-75 group-focus-visible:opacity-75"
            style={{ clipPath: 'polygon(58% 0%, 78% 0%, 42% 100%, 22% 100%)', background: 'var(--p5-cyan-light, #9ff8ff)' }}
          />
        </span>
        {/* the X: two chunky white bars with a hard black outline and shadow, centred on the
            visual middle of the hub's visible quarter (its centroid, ~(52, 94) in this box) */}
        <span
          aria-hidden="true"
          className="absolute grid place-items-center transition-transform duration-150 ease-out group-hover:scale-110 group-focus-visible:scale-110 group-active:scale-95"
          style={{ left: 10, top: 52, width: 84, height: 84 }}
        >
          {[45, -45].map((deg) => (
            <span
              key={deg}
              className="col-start-1 row-start-1 block"
              style={{
                width: 62,
                height: 14,
                background: '#ffffff',
                border: '3px solid var(--p5-ink, #0b0b0b)',
                boxShadow: '4px 4px 0 var(--p5-ink, #0b0b0b)',
                transform: `rotate(${deg}deg)`,
              }}
            />
          ))}
        </span>
      </button>
      </div>
      </motion.div>

      {/* The sweep's leading edge: a long minute hand, drawn like the menu's own clock hand,
          that sweeps the circle into place and then fades */}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute h-0"
          style={{ left: CX, top: CY, width: SWEEP_HAND, transformOrigin: '0 0' }}
          initial={{ rotate: SWEEP_START - 90, opacity: 1 }}
          animate={{ rotate: SWEEP_END - 90, opacity: [1, 1, 0], transition: { ...SWEEP_IN, opacity: { ...SWEEP_IN, times: [0, 0.7, 1] } } }}
          exit={{ rotate: SWEEP_START - 90, opacity: [0, 1, 1, 0], transition: { ...SWEEP_OUT, opacity: { ...SWEEP_OUT, times: [0, 0.1, 0.85, 1] } } }}
        >
          <svg
            className="absolute left-0 top-0 -translate-y-1/2 overflow-visible"
            width={SWEEP_HAND}
            height={30}
            viewBox={`0 -15 ${SWEEP_HAND} 30`}
            style={{ filter: 'drop-shadow(0 0 6px var(--p5-cyan, #2ee9ff))' }}
          >
            <polygon
              points={`0,-8 ${SWEEP_HAND - 38},-4 ${SWEEP_HAND - 38},-11 ${SWEEP_HAND},0 ${SWEEP_HAND - 38},11 ${SWEEP_HAND - 38},4 0,8`}
              fill="#ffffff"
              stroke="var(--p5-ink, #0b0b0b)"
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <polygon
              points={`${SWEEP_HAND - 33},-6 ${SWEEP_HAND - 9},0 ${SWEEP_HAND - 33},6`}
              fill="var(--p5-red, #D92323)"
            />
          </svg>
        </motion.div>
      )}
    </nav>
    </>
  );
}

/** A small outlined keycap for the controls hint. */
function HintKey({ children }: { children: React.ReactNode }) {
  return (
    <kbd
      className="inline-grid place-items-center"
      style={{ minWidth: '1.5em', height: '1.35em', padding: '0 0.33em', border: '1px solid rgba(255, 255, 255, 0.45)', color: 'rgba(255, 255, 255, 0.8)', fontFamily: "'Archivo Black', Impact, sans-serif", fontSize: '0.75em', lineHeight: 1, letterSpacing: '0.04em' }}
    >
      {children}
    </kbd>
  );
}

function point(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY - r * Math.sin(rad) };
}

// Point relative to the clock center (used inside the rotating dial).
function local(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: r * Math.cos(rad), y: -r * Math.sin(rad) };
}

// A tapered hour marker pointing toward the center.
function wedge(angleDeg: number, outer: number, inner: number, halfWidthDeg: number) {
  const a = local(angleDeg - halfWidthDeg, outer);
  const b = local(angleDeg + halfWidthDeg, outer);
  const c = local(angleDeg, inner);
  return `${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}`;
}
