// Google OAuth 2.0 Web Client ID.
//
// An OAuth *client ID* is public — it ships in the browser by design — so it is
// safe to commit. The *client secret* is NOT used here (this is a browser-only
// implicit/token flow), so there is no secret to leak.
//
// To make real sign-in work you must, in Google Cloud Console → Credentials →
// your OAuth 2.0 Web client:
//   • Add the deployed origin to "Authorized JavaScript origins":
//       https://csilvasantin.github.io
//   • (for local dev) http://localhost:5173
//
// The value can be overridden at build time with VITE_GOOGLE_CLIENT_ID.
export const GOOGLE_CLIENT_ID: string =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ??
  'REPLACE_WITH_YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

// Duration of the faux "connection" progress bar before the login button appears.
export const CONNECT_SECONDS = 4.5;

// CRT scanline overlay on/off.
export const SCANLINES = true;
