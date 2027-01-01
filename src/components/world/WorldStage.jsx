import React from 'react';
import { useGameStore } from '../../store/useGameStore.js';
import { cn } from '../../lib/utils.js';

export function WorldStage({ canvasRef, bubblesLayerRef, effectsLayerRef }) {
  const signBannerText = useGameStore((s) => s.signBannerText);
  const signBannerVisible = useGameStore((s) => s.signBannerVisible);
  const releaseOrbs = useGameStore((s) => s.releaseOrbs);
  const breathRunning = useGameStore((s) => s.breathRunning);
  const breathPhaseKey = useGameStore((s) => s.breathPhaseKey);
  const breathPhaseSecs = useGameStore((s) => s.breathPhaseSecs);

  const auraScale = breathRunning && breathPhaseKey !== 'breathExhale' ? 1.0 : 0.92;
  const auraOpacity = breathRunning
    ? breathPhaseKey === 'breathInhale'
      ? 0.55
      : breathPhaseKey === 'breathHold'
        ? 0.42
        : 0.16
    : 0;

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

      {/* Subtle Ambient Breath Aura Overlay (visible above canvas during guided breathing) */}
      <div
        className={cn('breath-screen-aura', breathRunning && 'is-active')}
        style={{
          opacity: auraOpacity,
          transform: `scale(${auraScale})`,
          transitionDuration: `${Math.max(0.6, breathPhaseSecs || 4)}s`,
        }}
        aria-hidden="true"
      />

      {/* Subtle Cinema Vignette & Top HUD Ambient Occlusion */}
      <div className="vignette-layer" aria-hidden="true" />
      <div className="hud-top-ao" aria-hidden="true" />

      {/* Gentle Biome Crossfade Mist Veil */}
      <div className="biome-veil" id="biome-veil" aria-hidden="true" />

      {/* Warm Eye-Comfort Overlay */}
      <div className="soft-overlay" aria-hidden="true" />

      {/* Burst & Release Light Effects (legacy non-canvas fallback) */}
      <div
        ref={effectsLayerRef}
        className="effects-layer"
        id="effects-layer"
        aria-hidden="true"
      />

      {/* Canvas-Visible Floating Release Thought Orbs */}
      {releaseOrbs.length > 0 && (
        <div className="release-orbs-layer" aria-hidden="true">
          {releaseOrbs.map((orb) => (
            <div key={orb.id} className="release-orb">
              {orb.text}
            </div>
          ))}
        </div>
      )}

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
