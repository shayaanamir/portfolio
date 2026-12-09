"use client";

import Scene from "@/components/Canvas/Scene";

interface BackgroundProps {
    activeSection: string;
    onIntroComplete?: () => void;
    onLoaded?: () => void;
    paused?: boolean;
    started?: boolean;
}

export default function Background({ activeSection, onIntroComplete, onLoaded, paused, started }: BackgroundProps) {
    return (
        <Scene activeSection={activeSection} onIntroComplete={onIntroComplete} onLoaded={onLoaded} paused={paused} started={started} />
    );
}
