// Real Google OAuth via Google Identity Services (GIS).
//
// This replaces the simulated `login()` from the design handoff. We use the
// OAuth2 *token* flow (`google.accounts.oauth2.initTokenClient`) because the
// design uses a fully custom button: GIS's own rendered button is not used, we
// just trigger the popup from our button's onClick. On success we exchange the
// access token for the user's profile via the userinfo endpoint.
//
// README → "State Management → Wiring del OAuth real".

import { GOOGLE_CLIENT_ID } from '../config';

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string;
  given_name?: string;
  picture?: string;
}

// Minimal typings for the slice of GIS we use (loaded via index.html script tag).
interface TokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}
interface TokenClient {
  requestAccessToken: (overrides?: { prompt?: string }) => void;
}
interface GoogleOAuth2 {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (resp: TokenResponse) => void;
    error_callback?: (err: { type?: string; message?: string }) => void;
  }) => TokenClient;
}
declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleOAuth2 } };
  }
}

export function isClientIdConfigured(): boolean {
  return (
    !!GOOGLE_CLIENT_ID &&
    !GOOGLE_CLIENT_ID.startsWith('REPLACE_WITH_YOUR_GOOGLE_CLIENT_ID')
  );
}

function waitForGis(timeoutMs = 8000): Promise<GoogleOAuth2> {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const tick = () => {
      const oauth2 = window.google?.accounts?.oauth2;
      if (oauth2) return resolve(oauth2);
      if (performance.now() - start > timeoutMs) {
        return reject(new Error('Google Identity Services no se ha cargado.'));
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}

// Opens the Google sign-in popup and resolves with the authenticated profile.
// Rejects on user cancel / config error / network error so the UI can show the
// `error` phase.
export async function signInWithGoogle(): Promise<GoogleProfile> {
  if (!isClientIdConfigured()) {
    throw new Error(
      'Falta el Client ID de Google. Configúralo en src/config.ts o VITE_GOOGLE_CLIENT_ID.',
    );
  }
  const oauth2 = await waitForGis();

  const accessToken = await new Promise<string>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid email profile',
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(new Error(resp.error_description || resp.error || 'Acceso denegado'));
        } else {
          resolve(resp.access_token);
        }
      },
      error_callback: (err) => {
        reject(new Error(err.message || err.type || 'Ventana de acceso cerrada'));
      },
    });
    client.requestAccessToken({ prompt: '' });
  });

  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('No se pudo obtener el perfil de Google.');
  return (await res.json()) as GoogleProfile;
}
