import './styles/main.css';
import './styles/hub.css';
import { GameApp } from './app/GameApp';
import { readUrlOptions } from './app/config';

function boot(): void {
  const canvas = document.getElementById('game-canvas');
  const surface = document.getElementById('game-root');
  const uiRoot = document.getElementById('ui-root');
  if (!(canvas instanceof HTMLCanvasElement) || !surface || !uiRoot) {
    throw new Error('Gunmunch: missing #game-canvas, #game-root or #ui-root in index.html');
  }
  const app = new GameApp(canvas, surface, uiRoot, readUrlOptions(window.location.search));
  app.start();
  // The store pictures stage their screens through this (tools/mural).
  if (import.meta.env.DEV) Object.assign(window, { app });
}

boot();
