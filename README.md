# admira-prehome

Pantalla de **prehome / login** de [admira.live](https://www.admira.live) con
estética pixel-art VGA (*Indiana Jones and the Fate of Atlantis*). Recreada a
partir del design handoff (`design_handoff_admira_prehome/`) siguiendo el patrón
de los proyectos hermanos: **React 19 + TypeScript + Vite**.

## Qué hace

Un emblema dorado gira en un `<canvas>` mientras la app "conecta" (barra de
progreso pixelada). Al 100% aparece **"ENTRAR CON GOOGLE"**, que dispara el
**OAuth real de Google** (Google Identity Services). Tras autenticar, muestra
`◆ ACCESO CONCEDIDO ◆` y entra a la home autenticada con el perfil real.

Fases: `connecting → ready → auth → welcome` (+ `error`).

## Arquitectura

- `src/components/Prehome.tsx` — pantalla de entrada (gate) con las 4 fases.
- `src/components/Emblem.tsx` — emblema canvas portado del handoff (`draw()` /
  `cloud()`), rotación cuantizada a 24 pasos, ×2.2 en fase `auth`.
- `src/lib/googleAuth.ts` — OAuth real vía GIS (`initTokenClient`) + userinfo.
- `src/App.tsx` — gate: muestra `Prehome` hasta autenticar, luego la home.
- `src/config.ts` — Client ID, `connectSeconds`, `scanlines`.

## Configurar el OAuth de Google

El **Client ID es público** (viaja en el navegador por diseño), por eso se
versiona en `src/config.ts`. En Google Cloud Console → Credenciales → cliente
OAuth 2.0 de tipo *Web*, añade a **Orígenes de JavaScript autorizados**:

- `https://www.carlossilva.info` (dominio custom que sirve Pages)
- `https://csilvasantin.github.io` (dominio Pages por defecto)
- `http://localhost:5173` (dev)

Google exige HTTPS para dominios reales (http solo vale para localhost).
Override opcional en build: `VITE_GOOGLE_CLIENT_ID`.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build → dist/
```

## Deploy

GitHub Pages sirviendo la rama `gh-pages` (build de `dist/`). Para re-desplegar:

```bash
npm run build
cd dist && touch .nojekyll && cp index.html 404.html
git init -q && git checkout -b gh-pages && git add -A && git commit -m "Deploy"
git push --force https://github.com/csilvasantin/admira-prehome.git gh-pages
```

URL: https://www.carlossilva.info/admira-prehome/
(también https://csilvasantin.github.io/admira-prehome/)
