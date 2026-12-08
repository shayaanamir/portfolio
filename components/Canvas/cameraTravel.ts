/**
 * Shared, per-frame camera travel state. Written by CameraRig, read by BillboardContent
 * so a billboard can time its glitch-in to the camera's arrival.
 * A plain mutable object (not React state) so reading it in useFrame costs nothing.
 */
export const cameraTravel = {
    /** Seconds until the camera reaches its current destination; 0 when it is not moving. */
    remaining: 0,
    /** Section the camera has come to rest at; null while it is travelling or before the intro ends. */
    arrivedAt: null as string | null,
};
