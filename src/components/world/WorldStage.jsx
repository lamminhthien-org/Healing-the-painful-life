import React from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';

export function WorldStage({ canvasRef, bubblesLayerRef, effectsLayerRef }) {
  const signBannerText = useGameStore((s) => s.signBannerText);
  const signBannerVisible = useGameStore((s) => s.signBannerVisible);

  return (
    <main
      className="world-stage relative w-full h-full overflow-hidden select-none"
      id="world-stage"
      aria-label="Peaceful Walk 2D World"
    >
      {/* Single-Layer Hardware-Accelerated Canvas 2D World */}
      <canvas
        ref={canvasRef}
        id="world-canvas"
        className="world-canvas"
        aria-hidden="true"
      />

      {/* Subtle Cinema Vignette & Top HUD Ambient Occlusion */}
      <div className="vignette-layer" aria-hidden="true" />
      <div className="hud-top-ao" aria-hidden="true" />

      {/* Gentle Biome Crossfade Mist Veil */}
      <div className="biome-veil" id="biome-veil" aria-hidden="true" />

      {/* Warm Eye-Comfort Overlay */}
      <div className="soft-overlay" aria-hidden="true" />

      {/* Burst & Release Light Effects */}
      <div
        ref={effectsLayerRef}
        className="effects-layer"
        id="effects-layer"
        aria-hidden="true"
      />

      {/* In-World Contextual Speech Bubbles */}
      <div
        ref={bubblesLayerRef}
        className="world-layer world-bubbles"
        id="bubbles-layer"
        aria-live="polite"
        aria-atomic="false"
      />

      {/* Signpost Message Banner (subtle fallback / screen reader status) */}
      <div
        className={cn('sign-banner', signBannerVisible && 'is-visible')}
        id="sign-banner"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        hidden={!signBannerVisible}
      >
        <span className="sign-banner-dot" aria-hidden="true" />
        <p className="sign-banner-text" id="sign-banner-text">
          {signBannerText}
        </p>
      </div>
    </main>
  );
}
