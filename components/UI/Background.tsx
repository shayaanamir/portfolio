"use client";

import Scene from "@/components/Canvas/Scene";

interface BackgroundProps {
    activeSection: string;
    onIntroComplete?: () => void;
    onLoaded?: () => void;
}

export default function Background({ activeSection, onIntroComplete, onLoaded }: BackgroundProps) {
    return (
        <Scene activeSection={activeSection} onIntroComplete={onIntroComplete} onLoaded={onLoaded} />
    );
}
