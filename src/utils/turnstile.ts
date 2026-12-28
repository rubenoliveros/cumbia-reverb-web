// src/utils/turnstile.ts
// Carga diferida del script de Cloudflare Turnstile (renderizado explícito).

const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: 'light' | 'dark' | 'auto';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

export interface TurnstileApi {
  render: (container: string | HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    cumbiaPlayer?: {
      playTrack: (trackId: string) => void;
      togglePlay: () => void;
      pause: () => void;
      play: () => void;
    };
  }
}

let turnstileScriptPromise: Promise<TurnstileApi> | null = null;

export function loadTurnstileApi(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile-api]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error('Turnstile no disponible.'));
      }, { once: true });
      existing.addEventListener('error', () => reject(new Error('No se pudo cargar Turnstile.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-turnstile-api', 'true');
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('Turnstile no disponible.'));
    };
    script.onerror = () => reject(new Error('No se pudo cargar Turnstile.'));
    document.head.appendChild(script);
  });

  turnstileScriptPromise.catch(() => {
    turnstileScriptPromise = null;
  });

  return turnstileScriptPromise;
}
