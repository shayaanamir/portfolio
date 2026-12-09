'use client';

import { JSX, useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { CSS3DRenderer, CSS3DObject } from 'three-stdlib';
import { Object3D, Vector3, Quaternion, Euler, Box3, Mesh } from 'three';
import { createRoot } from 'react-dom/client';
import { HomeContent } from '../Billboards/HomeContent';
import { AboutContent } from '../Billboards/AboutContent';
import { ProjectsContent } from '../Billboards/ProjectsContent';
import { ExperienceContent } from '../Billboards/ExperienceContent';
import { ContactContent } from '../Billboards/ContactContent';
import { BillboardLogo } from '../Billboards/BillboardLogo';
import { cameraTravel } from './cameraTravel';

type BillboardContentProps = {
    sceneModel: Object3D;
    activeSection: string;
};

// A glitch-in waits (pending) until the camera is about to arrive.
type GlitchAnimation = { startTime: number; type: 'in' | 'out'; pending: boolean };

type BillboardData = {
    cssObject: CSS3DObject;
    element: HTMLDivElement;
    contentLayer: HTMLDivElement;
    logoLayer: HTMLDivElement;
    glitchLayer: HTMLDivElement;
    section: string;
    root: { unmount: () => void };
};

export function BillboardContent({ sceneModel, activeSection }: BillboardContentProps) {
    const { gl, scene, size } = useThree();
    const css3DRendererRef = useRef<CSS3DRenderer | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const billboardsRef = useRef<Map<string, BillboardData>>(new Map());
    const glitchAnimationsRef = useRef<Map<string, GlitchAnimation>>(new Map());
    const previousSectionRef = useRef<string>(''); // Track previous section
    const lastGlitchStepRef = useRef<Map<string, number>>(new Map());

    useEffect(() => {
        const container = document.createElement('div');
        container.id = 'css3d-container';
        container.style.position = 'fixed';
        container.style.top = '0';
        container.style.left = '0';
        container.style.width = '100%';
        container.style.height = '100%';
        container.style.pointerEvents = 'none';
        container.style.zIndex = '10';
        document.body.appendChild(container);
        containerRef.current = container;

        const cssRenderer = new CSS3DRenderer();
        cssRenderer.setSize(size.width, size.height);
        cssRenderer.domElement.style.position = 'absolute';
        cssRenderer.domElement.style.top = '0';
        cssRenderer.domElement.style.left = '0';
        cssRenderer.domElement.style.pointerEvents = 'none';
        container.appendChild(cssRenderer.domElement);
        css3DRendererRef.current = cssRenderer;

        console.log('✅ CSS3D renderer created and appended to body');

        billboardsRef.current.forEach(({ cssObject, root }) => {
            scene.remove(cssObject);
            root.unmount();
        });
        billboardsRef.current.clear();

        const sections = ['Home', 'About', 'Projects', 'Experience', 'Contact'];

        sections.forEach((section) => {
            const billboardName = `Billboard_${section}`;
            let billboard: Object3D | undefined;

            sceneModel.traverse((child) => {
                if (child.name === billboardName) {
                    billboard = child;
                }
            });

            if (billboard) {
                const worldPos = new Vector3();
                const worldQuat = new Quaternion();

                billboard.updateWorldMatrix(true, true);
                const boundingBox = new Box3().setFromObject(billboard);
                boundingBox.getCenter(worldPos);
                billboard.getWorldQuaternion(worldQuat);

                const billboardSize = getBillboardSize(billboard);

                const baseWidth = 1600;
                const baseHeight = 1200;
                const billboardAspect = billboardSize.x / billboardSize.y;

                let htmlWidth = baseWidth;
                let htmlHeight = baseHeight;

                if (billboardAspect > htmlWidth / htmlHeight) {
                    htmlHeight = htmlWidth / billboardAspect;
                } else {
                    htmlWidth = htmlHeight * billboardAspect;
                }

                const element = document.createElement('div');
                element.className = `billboard-${section.toLowerCase()}`;
                element.style.width = `${htmlWidth}px`;
                element.style.height = `${htmlHeight}px`;
                element.style.color = 'white';
                // Components own their padding/fonts/layout
                // No backdropFilter — breaks Firefox preserve-3d compositing
                // No overflow:auto — Firefox CSS3D doesn't handle scroll inside preserve-3d.
                // No overflow:hidden (or clip) either: Chrome then never hit-tests this 3D-transformed
                // element, so nothing on the billboard can be clicked. The layers below clip instead.
                element.style.overflow = 'visible';
                element.style.pointerEvents = 'auto';
                element.style.boxSizing = 'border-box';
                element.style.cursor = 'default';
                element.style.position = 'relative';

                // Two stacked layers: the section content, and the idle logo shown while out of focus.
                const contentLayer = createLayer();
                const logoLayer = createLayer();
                element.appendChild(contentLayer);
                element.appendChild(logoLayer);
                // Top layer for the transition's noise bars and scanlines
                const glitchLayer = createLayer();
                glitchLayer.style.pointerEvents = 'none';
                glitchLayer.style.zIndex = '3';
                glitchLayer.style.display = 'none';
                element.appendChild(glitchLayer);

                const contentRoot = createRoot(contentLayer);
                contentRoot.render(getReactContentForSection(section));
                const logoRoot = createRoot(logoLayer);
                logoRoot.render(<BillboardLogo />);
                const root = {
                    unmount: () => {
                        contentRoot.unmount();
                        logoRoot.unmount();
                    },
                };

                const isInitialActive = section.toLowerCase() === activeSection.toLowerCase();
                showLayer(contentLayer, logoLayer, isInitialActive);
                element.style.pointerEvents = isInitialActive ? 'auto' : 'none';

                const cssObject = new CSS3DObject(element);
                cssObject.position.copy(worldPos);

                const correctionQuat = new Quaternion().setFromEuler(new Euler(0, Math.PI / 2, 0));
                cssObject.quaternion.copy(worldQuat).multiply(correctionQuat);

                const scaleX = billboardSize.x / htmlWidth;
                const scaleY = billboardSize.y / htmlHeight;
                const scale = Math.max(scaleX, scaleY);

                cssObject.scale.set(scale, scale, scale);

                scene.add(cssObject);
                billboardsRef.current.set(section.toLowerCase(), {
                    cssObject,
                    element,
                    contentLayer,
                    logoLayer,
                    glitchLayer,
                    section: section.toLowerCase(),
                    root
                });

                console.log(`✅ Added CSS3D content for ${billboardName}`);
            }
        });

        // Ensure current active section billboard is visible immediately
        const activeBillboard = billboardsRef.current.get(activeSection.toLowerCase());
        if (activeBillboard) {
            showLayer(activeBillboard.contentLayer, activeBillboard.logoLayer, true);
            activeBillboard.element.style.pointerEvents = 'auto';
        }

        const billboards = billboardsRef.current;
        return () => {
            billboards.forEach(({ cssObject, root }) => {
                scene.remove(cssObject);
                root.unmount();
            });
            billboards.clear();

            if (containerRef.current && containerRef.current.parentElement) {
                containerRef.current.parentElement.removeChild(containerRef.current);
            }

            css3DRendererRef.current = null;
            containerRef.current = null;
        };
        // Built once per model. activeSection and size are only read for the first frame:
        // later changes are handled by the effects below, without rebuilding every billboard.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sceneModel, gl, scene]);

    // Update billboard visibility with glitch trigger
    useEffect(() => {
        const currentSection = activeSection.toLowerCase();
        const previousSection = previousSectionRef.current;

        console.log(`👁️ Active section changed from "${previousSection}" to "${currentSection}"`);

        // Trigger glitch-out for previous section
        if (previousSection && previousSection !== currentSection) {
            const prevBillboard = billboardsRef.current.get(previousSection);
            const prevAnimation = glitchAnimationsRef.current.get(previousSection);
            const prevShowingLogo = prevBillboard?.contentLayer.style.visibility === 'hidden';
            if (prevBillboard && prevAnimation?.pending && prevShowingLogo) {
                // Left before its glitch-in started: it is still showing the logo, nothing to undo.
                glitchAnimationsRef.current.delete(previousSection);
                prevBillboard.element.style.pointerEvents = 'none';
            } else if (prevBillboard) {
                lastGlitchStepRef.current.delete(previousSection);
                glitchAnimationsRef.current.set(previousSection, {
                    startTime: performance.now(),
                    type: 'out',
                    pending: false,
                });
                prevBillboard.element.style.pointerEvents = 'none';
                console.log(`❌ Triggering glitch-out for ${previousSection}`);
            }
        }

        // Trigger glitch-in for current section
        const currentBillboard = billboardsRef.current.get(currentSection);
        const alreadyShowingContent = !!currentBillboard
            && !glitchAnimationsRef.current.has(currentSection)
            && currentBillboard.contentLayer.style.visibility === 'visible';
        if (currentBillboard && alreadyShowingContent) {
            // e.g. the initially active billboard: nothing to glitch in
            currentBillboard.element.style.pointerEvents = 'auto';
        } else if (currentBillboard) {
            lastGlitchStepRef.current.delete(currentSection);
            glitchAnimationsRef.current.set(currentSection, {
                startTime: performance.now(),
                type: 'in',
                pending: true,
            });
            currentBillboard.element.style.pointerEvents = 'auto';
            console.log(`✅ Triggering glitch-in for ${currentSection}`);
        }

        // Update previous section
        previousSectionRef.current = currentSection;
    }, [activeSection]);

    // Render loop with glitch animation
    useFrame(({ camera }) => {
        if (css3DRendererRef.current && containerRef.current) {
            const now = performance.now();

            // Process glitch animations
            glitchAnimationsRef.current.forEach((animation, section) => {
                const billboard = billboardsRef.current.get(section);
                if (!billboard) return;

                if (animation.pending) {
                    // Hold the logo until the camera is nearly there, so the glitch plays on arrival.
                    if (cameraTravel.remaining > GLITCH_LEAD_TIME) return;
                    animation.pending = false;
                    animation.startTime = now;
                }

                const elapsed = (now - animation.startTime) / 1000; // Convert to seconds
                const duration = GLITCH_DURATION;

                if (elapsed >= duration) {
                    // Animation complete
                    finishGlitch(billboard, animation.type === 'in');
                    glitchAnimationsRef.current.delete(section);
                } else {
                    // Animate glitch at a stepped ~20fps. Glitches read better choppy anyway,
                    // and it avoids re-rasterising large billboards on every frame.
                    const step = Math.floor(elapsed * GLITCH_FPS);
                    if (step !== lastGlitchStepRef.current.get(section)) {
                        lastGlitchStepRef.current.set(section, step);
                        applyGlitchEffect(billboard, elapsed / duration, animation.type);
                    }
                }
            });

            css3DRendererRef.current.render(scene, camera);
        }
    });

    // Handle resize
    useEffect(() => {
        const handleResize = () => {
            if (css3DRendererRef.current) {
                css3DRendererRef.current.setSize(window.innerWidth, window.innerHeight);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return null;
}

const GLITCH_FPS = 24;
const GLITCH_DURATION = 0.6; // seconds
// Seconds before the camera arrives that a glitch-in starts (the glitch lasts GLITCH_DURATION).
const GLITCH_LEAD_TIME = 0.4;

function createLayer(): HTMLDivElement {
    const layer = document.createElement('div');
    layer.style.position = 'absolute';
    layer.style.inset = '0';
    layer.style.overflow = 'hidden';
    return layer;
}

// Hidden layers are skipped by the browser's paint/composite entirely
function showLayer(contentLayer: HTMLDivElement, logoLayer: HTMLDivElement, showContent: boolean) {
    contentLayer.style.visibility = showContent ? 'visible' : 'hidden';
    logoLayer.style.visibility = showContent ? 'hidden' : 'visible';
}

const GLITCH_ROWS = 16;
const GLITCH_MAX_HUE = 180; // degrees of hue shift at the peak of the glitch
const GLITCH_BAR_COLORS = ['#D92323', '#FFFFFF', '#0D0D0D', '#732424'];
const SCANLINES = 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 5px)';

// Stable per-row order so bands tear in progressively rather than as pure noise
const ROW_ORDER = Array.from({ length: GLITCH_ROWS }, (_, i) => ((i * 7 + 3) % GLITCH_ROWS) / GLITCH_ROWS);

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** clip-path polygon showing only the given horizontal bands (each [top%, bottom%]). */
function bandsToPolygon(bands: [number, number][]): string {
    const pts: string[] = [];
    for (const [y0, y1] of bands) {
        pts.push(`0% ${y0}%`, `100% ${y0}%`, `100% ${y1}%`, `0% ${y1}%`);
    }
    return `polygon(${pts.join(', ')})`;
}

function setOffset(layer: HTMLDivElement, px: number) {
    // left/right instead of transform: 2D transforms inside CSS3D's preserve-3d misbehave in Firefox
    layer.style.left = `${px}px`;
    layer.style.right = `${-px}px`;
}

/**
 * Torn-signal transition: the incoming screen tears in as horizontal bands over the outgoing
 * one, both layers jitter sideways, and red/white/black noise bars plus scanlines flash on top.
 * The noise peaks mid-transition and settles as the new screen locks in.
 */
function applyGlitchEffect(billboard: BillboardData, progress: number, type: 'in' | 'out') {
    const { element, contentLayer, logoLayer, glitchLayer } = billboard;
    const incoming = type === 'in' ? contentLayer : logoLayer;
    const outgoing = type === 'in' ? logoLayer : contentLayer;

    incoming.style.visibility = 'visible';
    outgoing.style.visibility = 'visible';
    incoming.style.zIndex = '2';
    outgoing.style.zIndex = '1';

    const intensity = Math.sin(progress * Math.PI); // 0 → 1 → 0

    // Reveal: which bands of the incoming screen are showing
    const reveal = easeInOutQuad(Math.min(1, Math.max(0, (progress - 0.1) / 0.75)));
    const bands: [number, number][] = [];
    for (let i = 0; i < GLITCH_ROWS; i++) {
        const threshold = ROW_ORDER[i] * 0.9 + Math.random() * 0.1;
        if (reveal > threshold) bands.push([(i / GLITCH_ROWS) * 100, ((i + 1) / GLITCH_ROWS) * 100]);
    }
    incoming.style.clipPath = bands.length === GLITCH_ROWS ? 'none' : bands.length ? bandsToPolygon(bands) : 'inset(100% 0 0 0)';

    // Sideways signal jitter
    setOffset(incoming, Math.random() > 0.5 ? (Math.random() - 0.5) * 60 * intensity : 0);
    setOffset(outgoing, Math.random() > 0.5 ? (Math.random() - 0.5) * 40 * intensity : 0);

    // Hue shift: sweeps through the colour wheel and back, with occasional hard random jumps
    const hue = Math.random() > 0.7
        ? (Math.random() - 0.5) * 2 * GLITCH_MAX_HUE * intensity
        : Math.sin(progress * Math.PI * 3) * GLITCH_MAX_HUE * intensity;
    element.style.filter = `hue-rotate(${hue.toFixed(0)}deg) saturate(${(1 + 0.8 * intensity).toFixed(2)})`;

    // Noise bars + scanlines
    glitchLayer.style.display = 'block';
    glitchLayer.style.backgroundImage = SCANLINES;
    glitchLayer.style.opacity = `${0.4 + 0.6 * intensity}`;
    const barCount = Math.round(1 + Math.random() * 6 * intensity);
    let bars = '';
    for (let i = 0; i < barCount; i++) {
        const top = Math.random() * 100;
        const height = 2 + Math.random() * (Math.random() > 0.8 ? 60 : 14);
        const left = Math.random() > 0.6 ? Math.random() * 50 : 0;
        const width = 100 - left - (Math.random() > 0.6 ? Math.random() * 40 : 0);
        const color = GLITCH_BAR_COLORS[Math.floor(Math.random() * GLITCH_BAR_COLORS.length)];
        bars += `<div style="position:absolute;top:${top}%;left:${left}%;width:${width}%;height:${height}px;background:${color};opacity:${0.6 + Math.random() * 0.4}"></div>`;
    }
    glitchLayer.innerHTML = bars;
}

/** Settle on the final screen and clear every transition style. */
function finishGlitch(billboard: BillboardData, showContent: boolean) {
    const { element, contentLayer, logoLayer, glitchLayer } = billboard;
    for (const layer of [contentLayer, logoLayer]) {
        layer.style.clipPath = '';
        layer.style.zIndex = '';
        setOffset(layer, 0);
    }
    glitchLayer.style.display = 'none';
    glitchLayer.innerHTML = '';
    element.style.opacity = '1';
    element.style.filter = 'none';
    showLayer(contentLayer, logoLayer, showContent);
}

// Helper function to calculate billboard size
function getBillboardSize(billboard: Object3D): Vector3 {
    let localSize = new Vector3();
    const worldScale = new Vector3();
    billboard.getWorldScale(worldScale);

    billboard.traverse((child) => {
        if ((child as Mesh).isMesh) {
            const mesh = child as Mesh;

            if (mesh.geometry) {
                mesh.geometry.computeBoundingBox();
                if (mesh.geometry.boundingBox) {
                    const size = new Vector3();
                    mesh.geometry.boundingBox.getSize(size);

                    if (size.length() > localSize.length()) {
                        localSize = size;
                    }
                }
            }
        }
    });

    const actualWidth = localSize.z * Math.abs(worldScale.z);
    const actualHeight = localSize.y * Math.abs(worldScale.y);
    const thickness = localSize.x * Math.abs(worldScale.x);

    if (actualWidth < 0.1 || actualHeight < 0.1) {
        return new Vector3(10, 6, 1);
    }

    return new Vector3(actualWidth, actualHeight, thickness);
}

// Helper function to get React component for each section
function getReactContentForSection(section: string): JSX.Element {
    switch (section) {
        case 'Home':
            return <HomeContent />;
        case 'About':
            return <AboutContent />;
        case 'Projects':
            return <ProjectsContent />;
        case 'Experience':
            return <ExperienceContent />;
        case 'Contact':
            return <ContactContent />;
        default:
            return <div>Content not found</div>;
    }
}