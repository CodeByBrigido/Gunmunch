import './styles/main.css';
import { GameApp } from './app/GameApp';
import { readUrlOptions } from './app/config';

function boot(): void {
  const canvas = document.getElementById('game-canvas');
  const uiRoot = document.getElementById('ui-root');
  if (!(canvas instanceof HTMLCanvasElement) || !uiRoot) {
    throw new Error('Gunmunch: missing #game-canvas or #ui-root in index.html');
  }
  const app = new GameApp(canvas, uiRoot, readUrlOptions(window.location.search));
  app.start();
}

boot();
