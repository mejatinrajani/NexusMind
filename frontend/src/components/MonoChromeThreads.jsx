import React from 'react';
import WebThreads from './WebThreads';
export default function MonochromeThreads({ className = "absolute inset-0 z-0 opacity-80 pointer-events-none mix-blend-screen" }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', position: 'absolute' }}>
      <WebThreads
        color1="#FFFFFF" // Pure White
        color2="#000000" // Light Silver (Zinc-300)
        color3="#000000" // Deep Gray (Zinc-600)
        speed={0.2}
        threadCount={6}
        frequency={5}
        spread={0.18}
        taper={1}
        position={0.5}
        fanMode="center"
        glow={0.06}      // Slightly increased glow so the white pops against black
        falloff={0.6}
        thickness={1.1}
        brightness={0.8} // Boosted brightness for a metallic sheen
        opacity={1}
        mirror={true}
        shimmer={true}   // Turned ON: Adds a beautiful shimmering liquid metal effect
        grain={true}
        grainIntensity={0.05}
        mouseInteraction={true}
        mouseStrength={0.3}
      />
    </div>
  );
}