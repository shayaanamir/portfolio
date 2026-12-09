'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef, useEffect, useMemo, useState } from 'react';
import { Vector3, Object3D, Material, MeshStandardMaterial, Mesh, Points } from 'three';
import { PerspectiveCamera, useGLTF } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { BillboardContent } from './BillboardContent';
import { cameraTravel } from './cameraTravel';

// The model is Draco-compressed; its decoder is served from public/draco rather than a CDN
const MODEL_URL = '/models/scene.glb';
const DRACO_PATH = '/draco/';
// Start downloading the model as soon as this module loads, not when the Canvas first renders
useGLTF.preload(MODEL_URL, DRACO_PATH);

// Zone type definition
type Zone = {
    position: Vector3;
    camPos: Vector3;
    camLookAt: Vector3;
    color: string;
    label: string;
};

type ZonesConfig = {
    [key: string]: Zone;
};

// Default zones as fallback if GLB doesn't load
const DEFAULT_ZONES: ZonesConfig = {
    home: {
        position: new Vector3(0, 0, 0),
        camPos: new Vector3(0, 0, 10),
        camLookAt: new Vector3(0, 0, 0),
        color: "#D91C2B",
        label: "HOME"
    },
    about: {
        position: new Vector3(-10, 5, -10),
        camPos: new Vector3(-18, 5, 5),
        camLookAt: new Vector3(-10, 5, -10),
        color: "#ffe600",
        label: "ABOUT"
    },
    projects: {
        position: new Vector3(12, -5, -8),
        camPos: new Vector3(18, -2, 5),
        camLookAt: new Vector3(12, -5, -8),
        color: "#00ccff",
        label: "PROJECTS"
    },
    experience: {
        position: new Vector3(-8, -5, -8),
        camPos: new Vector3(-12, -2, 5),
        camLookAt: new Vector3(-8, -5, -8),
        color: "#ff4d00",
        label: "EXPERIENCE"
    },
    contact: {
        position: new Vector3(0, 10, -15),
        camPos: new Vector3(0, 0, -5),
        camLookAt: new Vector3(0, 10, -15),
        color: "#ff00ff",
        label: "CONTACT"
    }
};

// Camera travel tuning
const CAMERA_SPEED = 1000;      // average units/second along the path
const MIN_TRAVEL_TIME = 0.6;    // seconds
const MAX_TRAVEL_TIME = 2.2;    // seconds
const SWAY_AMOUNT = 0.1;
const SWAY_SPEED = 0.5;

// Smooth start and smooth stop for menu navigation
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
// Accelerating curve used only for the intro fly-in
const easeInCubic = (t: number) => t * t * t;

type Tween = {
    fromPos: Vector3;
    toPos: Vector3;
    fromLook: Vector3;
    toLook: Vector3;
    elapsed: number;
    duration: number;
    ease: (t: number) => number;
    active: boolean;
    isIntro: boolean;
    /** Section this tween ends at, reported through cameraTravel.arrivedAt. */
    section: string | null;
};

function CameraRig({
    activeSection,
    zones,
    onIntroComplete,
    started,
}: {
    activeSection: string;
    zones: ZonesConfig;
    onIntroComplete?: () => void;
    started: boolean;
}) {
    const { camera } = useThree();
    const hasInitialized = useRef(false);
    const flyInScheduled = useRef(false);
    const flownIn = useRef(false);
    const introNotifiedRef = useRef(false);
    const [introFinished, setIntroFinished] = useState(false);
    // A model without a start position skips the fly-in: the camera starts at home, ready to travel
    const skipsIntro = zones !== DEFAULT_ZONES && !zones.start && !!zones.home;
    const introReady = introFinished || skipsIntro;

    // Base (sway-free) camera position and look target. Sway is layered on top each frame.
    const basePos = useRef(new Vector3().copy(zones.home.camPos));
    const currentLook = useRef(new Vector3().copy(zones.home.camLookAt));

    // All per-frame math reuses these objects: no allocations inside useFrame.
    const tween = useRef<Tween>({
        fromPos: new Vector3(),
        toPos: new Vector3().copy(zones.home.camPos),
        fromLook: new Vector3(),
        toLook: new Vector3().copy(zones.home.camLookAt),
        elapsed: 0,
        duration: 1,
        ease: easeInOutSine,
        active: false,
        isIntro: false,
        section: null,
    });

    const onIntroCompleteRef = useRef(onIntroComplete);
    useEffect(() => {
        onIntroCompleteRef.current = onIntroComplete;
    }, [onIntroComplete]);

    const notifyIntroComplete = () => {
        if (!introNotifiedRef.current) {
            introNotifiedRef.current = true;
            onIntroCompleteRef.current?.();
        }
    };

    const startTween = (toPos: Vector3, toLook: Vector3, isIntro = false, section: string | null = null) => {
        const t = tween.current;
        // Ignore re-requests for the destination we're already heading to.
        if (t.toPos.equals(toPos) && t.toLook.equals(toLook) && (t.active || basePos.current.equals(toPos))) {
            return;
        }
        // Start from wherever the camera currently is (works mid-flight too).
        t.fromPos.copy(basePos.current);
        t.fromLook.copy(currentLook.current);
        t.toPos.copy(toPos);
        t.toLook.copy(toLook);
        const dist = Math.max(t.fromPos.distanceTo(t.toPos), t.fromLook.distanceTo(t.toLook));
        t.duration = Math.min(MAX_TRAVEL_TIME, Math.max(MIN_TRAVEL_TIME, dist / CAMERA_SPEED));
        t.elapsed = 0;
        t.ease = isIntro ? easeInCubic : easeInOutSine;
        t.isIntro = isIntro;
        t.section = section;
        t.active = true;
        cameraTravel.remaining = t.duration;
        cameraTravel.arrivedAt = null;
    };

    useEffect(() => {
        if (introReady && zones[activeSection]) {
            startTween(zones[activeSection].camPos, zones[activeSection].camLookAt, false, activeSection);
        }
    }, [activeSection, zones, introReady]);

    // Initialize camera position on first load
    useEffect(() => {
        console.log("params check:", {
            isDefault: zones === DEFAULT_ZONES,
            hasStart: !!zones.start,
            hasHome: !!zones.home,
            hasInit: hasInitialized.current
        });

        if (zones === DEFAULT_ZONES) return;

        if (!hasInitialized.current) {
            console.log("🎬 Initialization Triggered");

            // Priority 1: Start position from GLB
            if (zones.start) {
                console.log("🎬 Start Zone Found. Beginning Seq.");
                camera.position.copy(zones.start.camPos);
                camera.lookAt(zones.start.camLookAt);

                // Hold at the start position
                basePos.current.copy(zones.start.camPos);
                currentLook.current.copy(zones.start.camLookAt);
                tween.current.toPos.copy(zones.start.camPos);
                tween.current.toLook.copy(zones.start.camLookAt);

                hasInitialized.current = true;
            }
            // Priority 2: Fallback to Home position (no animation)
            else if (zones.home) {
                console.log("ℹ️ No Start Zone. Snapping Home & Unlocking.");
                camera.position.copy(zones.home.camPos);
                camera.lookAt(zones.home.camLookAt);

                basePos.current.copy(zones.home.camPos);
                currentLook.current.copy(zones.home.camLookAt);
                tween.current.toPos.copy(zones.home.camPos);
                tween.current.toLook.copy(zones.home.camLookAt);

                hasInitialized.current = true;
                cameraTravel.arrivedAt = 'home';
                notifyIntroComplete();
            }
        }
    }, [camera, zones]);

    // The fly-in waits at the start position until the visitor has entered
    useEffect(() => {
        if (!started || !zones.start || !hasInitialized.current || flyInScheduled.current) return;
        flyInScheduled.current = true;
        // A short hold while the loading screen fades, then fly in to home
        const timer = setTimeout(() => {
            // Stays set, so the cleanup below never lets the fly-in run twice
            flyInScheduled.current = true;
            flownIn.current = true;
            console.log("🎬 Time complete. Moving Home & Unlocking.");
            if (zones.home) {
                startTween(zones.home.camPos, zones.home.camLookAt, true, 'home');
            } else {
                notifyIntroComplete();
            }
            setIntroFinished(true);
        }, 1000);
        return () => {
            clearTimeout(timer);
            if (!flownIn.current) flyInScheduled.current = false;
        };
    }, [started, zones]);

    useFrame((state, delta) => {
        const t = tween.current;

        if (t.active) {
            // Clamp delta so a single long frame (tab switch, GC, shader compile)
            // doesn't make the camera teleport.
            t.elapsed += Math.min(delta, 1 / 30);
            const progress = Math.min(1, t.elapsed / t.duration);
            const e = t.ease(progress);

            basePos.current.lerpVectors(t.fromPos, t.toPos, e);
            currentLook.current.lerpVectors(t.fromLook, t.toLook, e);

            cameraTravel.remaining = Math.max(0, t.duration - t.elapsed);

            if (progress >= 1) {
                t.active = false;
                cameraTravel.remaining = 0;
                cameraTravel.arrivedAt = t.section;
                if (t.isIntro) {
                    t.isIntro = false;
                    notifyIntroComplete();
                }
            }
        }

        // Subtle idle sway, layered continuously so there's no jump when travel ends.
        const time = state.clock.elapsedTime;
        state.camera.position.set(
            basePos.current.x + Math.sin(time * SWAY_SPEED) * SWAY_AMOUNT,
            basePos.current.y + Math.cos(time * SWAY_SPEED * 0.7) * SWAY_AMOUNT,
            basePos.current.z
        );
        state.camera.lookAt(currentLook.current);
    });

    return null;
}

function SceneAnimations({ scene }: { scene: Object3D }) {
    const windowMaterialsRef = useRef<MeshStandardMaterial[]>([]);
    const beaconMeshesRef = useRef<Mesh[]>([]);
    const redLightMaterialRef = useRef<MeshStandardMaterial | null>(null);
    const redLightOffMaterialRef = useRef<Material | null>(null);
    const beaconStateRef = useRef(false); // false = off, true = on
    const lastBeaconToggleRef = useRef(0);
    const flickerTimersRef = useRef<number[]>([]);

    // Find materials and meshes on mount
    useEffect(() => {
        const windowMaterials: MeshStandardMaterial[] = [];
        const beaconMeshes: Mesh[] = [];
        let redLight: MeshStandardMaterial | null = null;
        let redLightOff: Material | null = null;

        scene.traverse((child) => {
            if ((child as Mesh).isMesh) {
                const mesh = child as Mesh;
                const material = mesh.material as Material;

                // Find Windows_Flicker material
                if (material && material.name === 'Windows_Flicker') {
                    windowMaterials.push(material as MeshStandardMaterial);
                    console.log('✓ Found Windows_Flicker material');
                }

                // Find beacon meshes with red_light material
                if (material && material.name === 'red_light') {
                    beaconMeshes.push(mesh);
                    if (!redLight) redLight = material as MeshStandardMaterial;
                    console.log('✓ Found beacon with red_light material');
                }

                // Find red_light_off material
                if (material && material.name === 'red_light_off') {
                    if (!redLightOff) redLightOff = material;
                    console.log('✓ Found red_light_off material');
                }
            }
        });

        windowMaterialsRef.current = windowMaterials;
        beaconMeshesRef.current = beaconMeshes;
        redLightMaterialRef.current = redLight;
        redLightOffMaterialRef.current = redLightOff;

        console.log(`Found ${windowMaterials.length} window materials and ${beaconMeshes.length} beacons`);

        // Initialize random flicker timers and states for each window material
        flickerTimersRef.current = windowMaterials.map(() => Math.random() * 3);
    }, [scene]);

    // Track flicker state for each window: 0 = normal, 1 = first blink, 2 = second blink
    const flickerStatesRef = useRef<number[]>([]);

    // Animate materials
    useFrame((state, delta) => {
        const time = state.clock.elapsedTime;

        // Window flicker animation - blink blink normal pattern
        windowMaterialsRef.current.forEach((material, index) => {
            if (material && material.emissive) {
                // Initialize state if needed
                if (!flickerStatesRef.current[index]) {
                    flickerStatesRef.current[index] = 0;
                }

                // Decrement timer
                flickerTimersRef.current[index] -= delta;

                // When timer expires, advance to next state
                if (flickerTimersRef.current[index] <= 0) {
                    const state = flickerStatesRef.current[index];

                    if (state === 0) {
                        // First blink - go dim
                        material.emissiveIntensity = 0.5;
                        flickerStatesRef.current[index] = 1;
                        flickerTimersRef.current[index] = 0.1; // Short delay
                    } else if (state === 1) {
                        // Back to normal briefly
                        material.emissiveIntensity = 10.0;
                        flickerStatesRef.current[index] = 2;
                        flickerTimersRef.current[index] = 0.1; // Short delay
                    } else if (state === 2) {
                        // Second blink - go dim again
                        material.emissiveIntensity = 0.5;
                        flickerStatesRef.current[index] = 3;
                        flickerTimersRef.current[index] = 0.1; // Short delay
                    } else {
                        // Return to normal and wait
                        material.emissiveIntensity = 10;
                        flickerStatesRef.current[index] = 0;
                        flickerTimersRef.current[index] = 2 + Math.random() * 8; // Wait 2-6 seconds
                    }
                }
            }
        });

        // Beacon light alternation (every 1 seconds)
        if (time - lastBeaconToggleRef.current > 1) {
            beaconStateRef.current = !beaconStateRef.current;
            lastBeaconToggleRef.current = time;

            // Toggle intensity between 10.0 and 0.5
            const intensity = beaconStateRef.current ? 10.0 : 0.5;

            if (redLightMaterialRef.current) {
                redLightMaterialRef.current.emissiveIntensity = intensity;
            }
        }
    });

    return null;
}

function SceneModel({ onZonesExtracted, activeSection, onLoaded }: { onZonesExtracted: (zones: ZonesConfig) => void; activeSection: string; onLoaded?: () => void }) {
    const { scene } = useGLTF(MODEL_URL, DRACO_PATH);

    const zones = useMemo(() => {
        const extractedZones: ZonesConfig = {};
        const sections = ['home', 'about', 'projects', 'experience', 'contact', 'start'];
        const colors = ['#D91C2B', '#ffe600', '#00ccff', '#ff4d00', '#ff00ff', '#ffffff'];

        sections.forEach((section, index) => {
            const capitalizedSection = section.charAt(0).toUpperCase() + section.slice(1);
            const posName = `CamPos_${capitalizedSection}`;
            const targetName = `CamTarget_${capitalizedSection}`;

            let camPosObj: Object3D | undefined;
            let camTargetObj: Object3D | undefined;

            // Find the empties in the scene
            scene.traverse((child) => {
                if (child.name === posName) {
                    camPosObj = child;
                }
                if (child.name === targetName) {
                    camTargetObj = child;
                }
            });

            if (camPosObj && camTargetObj) {
                // Get world positions
                const camPos = new Vector3();
                const camTarget = new Vector3();
                camPosObj.getWorldPosition(camPos);
                camTargetObj.getWorldPosition(camTarget);

                extractedZones[section] = {
                    position: camTarget.clone(), // Use target as the zone position
                    camPos: camPos,
                    camLookAt: camTarget,
                    color: colors[index],
                    label: section.toUpperCase()
                };

                console.log(`✓ Extracted ${section}: CamPos(${camPos.x.toFixed(2)}, ${camPos.y.toFixed(2)}, ${camPos.z.toFixed(2)}), Target(${camTarget.x.toFixed(2)}, ${camTarget.y.toFixed(2)}, ${camTarget.z.toFixed(2)})`);
            } else {
                console.warn(`⚠ Missing empties for ${section}: ${posName} or ${targetName} not found`);
            }
        });

        // Use default zones if extraction failed
        const finalZones = Object.keys(extractedZones).length === sections.length
            ? extractedZones
            : DEFAULT_ZONES;

        if (Object.keys(extractedZones).length !== sections.length) {
            console.warn('⚠ Using default zones as fallback');
        }

        return finalZones;
    }, [scene]);

    useEffect(() => {
        onZonesExtracted(zones);
    }, [zones, onZonesExtracted]);

    // The model has resolved (useGLTF suspends until then), so the scene is ready to show.
    const onLoadedRef = useRef(onLoaded);
    useEffect(() => {
        onLoadedRef.current = onLoaded;
    }, [onLoaded]);
    useEffect(() => {
        onLoadedRef.current?.();
    }, []);

    return (
        <>
            <primitive object={scene} />
            <SceneAnimations scene={scene} />
            <BillboardContent sceneModel={scene} activeSection={activeSection} /> {/* Add this prop */}
            <EffectComposer multisampling={0}>
                <Bloom
                    intensity={0.6}
                    luminanceThreshold={0.8}
                    luminanceSmoothing={0.5}
                    mipmapBlur
                />
            </EffectComposer>
        </>
    );
}

/** Random star positions, made once per mount (a state initializer, so re-renders keep them). */
function makeStarPositions() {
    const starCount = 2000;
    const pos = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
        pos[i] = (Math.random() - 0.5) * 2000;     // x
        pos[i + 1] = Math.random() * 1000;         // y
        pos[i + 2] = (Math.random() - 0.5) * 2000; // z
    }

    return pos;
}

function StarrySky() {
    const pointsRef = useRef<Points>(null);
    const [positions] = useState(makeStarPositions);

    // Animate stars slowly
    useFrame((state, delta) => {
        if (pointsRef.current) {
            pointsRef.current.rotation.y += delta * 0.01; // Very slow rotation
            pointsRef.current.rotation.x += delta * 0.005; // Even slower on X axis
        }
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={positions.length / 3}
                    array={positions}
                    itemSize={3}
                    args={[positions, 3]}
                />
            </bufferGeometry>
            <pointsMaterial size={1} color={0xffffff} />
        </points>
    );
}

/**
 * Widens the vertical field of view on portrait screens so the scene keeps
 * roughly the horizontal framing it has on a square screen, instead of
 * cropping the billboards' sides off on phones. Landscape screens keep the camera's own FOV.
 */
function ResponsiveFov({ maxFov = 100, portraitWiden = 1.2 }: { maxFov?: number; portraitWiden?: number }) {
    const size = useThree((s) => s.size);
    const get = useThree((s) => s.get);
    const baseFov = useRef<number | null>(null);
    useEffect(() => {
        const camera = get().camera;
        if (!('fov' in camera)) return;
        if (baseFov.current === null) baseFov.current = camera.fov;
        const base = baseFov.current;
        const aspect = size.width / size.height;
        let fov = base;
        if (aspect < 1) {
            const half = (base * Math.PI) / 360;
            fov = Math.min(maxFov, (Math.atan((Math.tan(half) * portraitWiden) / aspect) * 360) / Math.PI);
        }
        camera.fov = fov;
        camera.updateProjectionMatrix();
    }, [get, size.width, size.height, maxFov, portraitWiden]);
    return null;
}

export default function Scene({
    activeSection,
    onIntroComplete,
    onLoaded,
    paused = false,
    started = true,
}: {
    activeSection: string;
    onIntroComplete?: () => void;
    onLoaded?: () => void;
    /** Hold the camera at the start until this turns true, then fly in. */
    started?: boolean;
    /** Stop rendering, e.g. while a full-screen overlay covers the scene. */
    paused?: boolean;
}) {
    const [zones, setZones] = useState<ZonesConfig>(DEFAULT_ZONES);

    const handleZonesExtracted = (newZones: ZonesConfig) => {
        setZones(newZones);
    };

    return (
        <div className="fixed inset-0 z-0 bg-neutral-900">
            <Canvas dpr={[1, 2]} frameloop={paused ? 'never' : 'always'}>
                <PerspectiveCamera makeDefault position={[0, 0, 10]} />
                <ResponsiveFov />
                <fog attach="fog" args={['#1a1a1a', 50, 800]} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />
                <pointLight position={[-10, -10, -5]} intensity={0.5} color="blue" />

                <CameraRig activeSection={activeSection} zones={zones} onIntroComplete={onIntroComplete} started={started} />

                <SceneModel onZonesExtracted={handleZonesExtracted} activeSection={activeSection} onLoaded={onLoaded} />
                <StarrySky />
            </Canvas>
        </div>
    );
}
