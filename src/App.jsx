import React, { useEffect, useRef } from 'react';
import { WorldStage } from './components/world/WorldStage.jsx';
import { TopHud } from './components/hud/TopHud.jsx';
import { UnifiedDock } from './components/hud/UnifiedDock.jsx';
import { TouchControls } from './components/hud/TouchControls.jsx';
import { StatusOverlays } from './components/hud/StatusOverlays.jsx';
import { MenuPanel } from './components/panels/MenuPanel.jsx';
import { GithubPanel } from './components/panels/GithubPanel.jsx';
import { AudioPanel } from './components/panels/AudioPanel.jsx';
import { BreathPanel } from './components/panels/BreathPanel.jsx';
import { StoryPanel } from './components/panels/StoryPanel.jsx';
import { MoodPanel } from './components/panels/MoodPanel.jsx';
import { ReleasePanel } from './components/panels/ReleasePanel.jsx';
import { SupportPanel } from './components/panels/SupportPanel.jsx';
import { BiomePanel } from './components/panels/BiomePanel.jsx';
import { WeatherPanel } from './components/panels/WeatherPanel.jsx';
import { startGameLoop } from './engine/gameLoop.js';

export function App() {
  const canvasRef = useRef(null);
  const bubblesLayerRef = useRef(null);
  const effectsLayerRef = useRef(null);

  useEffect(() => {
    const cleanup = startGameLoop({
      canvas: canvasRef.current,
      bubblesLayer: bubblesLayerRef.current,
      effectsLayer: effectsLayerRef.current,
    });
    return cleanup;
  }, []);

  return (
    <div className="game-root" id="game-root">
      <WorldStage
        canvasRef={canvasRef}
        bubblesLayerRef={bubblesLayerRef}
        effectsLayerRef={effectsLayerRef}
      />

      <TopHud />

      <MenuPanel />
      <GithubPanel />
      <AudioPanel />
      <BreathPanel />
      <StoryPanel />
      <MoodPanel />
      <ReleasePanel />
      <SupportPanel />

      <StatusOverlays />
      <UnifiedDock />

      <BiomePanel />
      <WeatherPanel />

      <TouchControls />
    </div>
  );
}

export default App;
