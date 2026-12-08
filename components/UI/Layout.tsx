'use client';

import { ReactNode } from 'react';

const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <main className="relative w-full h-screen overflow-hidden bg-halftone text-white">
            {/* Static film-grain noise, generated inline so there is no image to request */}
            <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: NOISE }}></div>

            {/* Content Wrapper */}
            <div className="relative z-10 w-full h-full">
                {children}
            </div>
        </main>
    );
}
