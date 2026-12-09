import './styles/main.css';
import { App } from './app.js';

const root = document.querySelector('#app');

function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    const swUrl = new URL('sw.js', document.baseURI);
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Offline support is a progressive enhancement; the game still runs.
    });
  });
}

async function bootstrap() {
  if (!root) return;
  const app = new App(root);
  await app.init();
  registerServiceWorker();
  window.__DUPLOSTIM_APP__ = app;
}

bootstrap().catch((error) => {
  console.error('DuploStim! failed to start', error);
  if (root) {
    root.innerHTML = `<div class="fatal-error">
      <img src="./favicon.svg" alt="" width="72" height="72" />
      <h1>DuploStim!</h1>
      <p>No se pudo iniciar el juego. Recarga la página e inténtalo de nuevo.<br />The game could not start. Reload the page and try again.</p>
      <button type="button" class="button button-primary" onclick="location.reload()">Reintentar / Retry</button>
    </div>`;
  }
});
