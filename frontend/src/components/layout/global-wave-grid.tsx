"use client";

import React, { useEffect, useState } from "react";
import { WaveGridBackground } from "@/components/ui/wave-grid-background";

/**
 * Single persistent WaveGridBackground mounted in RootLayout.
 * Uses a restrained Graphite / Forest Slate / Sage configuration and adapts
 * gridSize for mobile devices while remaining strictly behind interactive content.
 */
export function GlobalWaveGrid() {
  const [gridSize, setGridSize] = useState(34);

  useEffect(() => {
    const updateGridSize = () => {
      setGridSize(window.innerWidth < 768 ? 24 : 34);
    };
    updateGridSize();
    window.addEventListener("resize", updateGridSize);
    return () => window.removeEventListener("resize", updateGridSize);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#111A18]"
    >
      <WaveGridBackground
        colorBase="#26332E"
        colorHigh="#8BA99A"
        gridSize={gridSize}
        waveAmplitude={0.25}
        waveSpeed={4.0}
        waveFrequency={1.0}
        waveWidth={3.0}
        waveMaxHeight={0.3}
        waveJitter={0.08}
        autoAnimate={true}
        vignette={true}
      />
      {/* Subtle readability scrim so foreground typography and cards stay crisp */}
      <div className="pointer-events-none absolute inset-0 bg-[#111A18]/50" />
    </div>
  );
}
