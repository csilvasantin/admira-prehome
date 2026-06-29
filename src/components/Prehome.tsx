import { useEffect, useRef, useState, useCallback } from 'react';
import { Emblem } from './Emblem';
import { signInWithGoogle, type GoogleProfile } from '../lib/googleAuth';
import { CONNECT_SECONDS, SCANLINES } from '../config';

type Phase = 'connecting' | 'ready' | 'auth' | 'welcome' | 'error';

const KICKER = 'A LIVE ADVENTURE';

// Prehome / login screen. Auto-"connects" (progress bar fills), reveals the
// Google sign-in button, then runs REAL Google OAuth in place of the handoff's
// simulated login. On success it shows the "ACCESO CONCEDIDO" welcome and hands
// the authenticated profile up to the app.
export function Prehome({
  onAuthenticated,
}: {
  onAuthenticated: (profile: GoogleProfile) => void;
}) {
  const [phase, setPhase] = useState<Phase>('connecting');
  const [pctNum, setPctNum] = useState(0);
  const [statusText, setStatusText] = useState('CONECTANDO');
  const [errorText, setErrorText] = useState('');

  // The emblem reads its spin multiplier from a ref so we can accelerate it
  // (×2.2 during auth) without restarting its animation loop.
  const spinRef = useRef(1);
  spinRef.current = phase === 'auth' ? 2.2 : 1;

  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;

  // Auto-connection: fill the progress bar over CONNECT_SECONDS, then → ready.
  useEffect(() => {
    const start = performance.now();
    const fill = CONNECT_SECONDS * 1000;
    let raf = 0;
    const loop = () => {
      if (phaseRef.current !== 'connecting') return;
      const t = performance.now() - start;
      const p = Math.min(100, (t / fill) * 100);
      const dots = '.'.repeat(Math.floor(t / 350) % 4);
      if (p >= 100) {
        setPctNum(100);
        setStatusText('CONECTADO');
        setPhase('ready');
        return;
      }
      setPctNum(Math.floor(p));
      setStatusText('CONECTANDO' + dots);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Animated "AUTENTICANDO..." dots while the OAuth promise resolves.
  useEffect(() => {
    if (phase !== 'auth') return;
    let n = 0;
    const id = setInterval(() => {
      n = (n + 1) % 4;
      setStatusText('AUTENTICANDO' + '.'.repeat(n));
    }, 350);
    return () => clearInterval(id);
  }, [phase]);

  const handleLogin = useCallback(async () => {
    if (phase !== 'ready' && phase !== 'error') return;
    setPhase('auth');
    setStatusText('AUTENTICANDO');
    try {
      const profile = await signInWithGoogle();
      setPhase('welcome');
      // Brief "ACCESO CONCEDIDO" beat, then into the authenticated app.
      window.setTimeout(() => onAuthenticated(profile), 1800);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message.toUpperCase() : 'ACCESO DENEGADO');
      setPhase('error');
    }
  }, [phase, onAuthenticated]);

  return (
    <div className="prehome-stage">
      <div className="prehome-frame">
        <div className="overlay overlay-wash" />

        <span className="corner tl">◆</span>
        <span className="corner tr">◆</span>
        <span className="corner bl">◆</span>
        <span className="corner br">◆</span>

        <div className="prehome-content">
          {/* header */}
          <div className="prehome-header">
            <div className="kicker">◆&nbsp;&nbsp;{KICKER}&nbsp;&nbsp;◆</div>
            <h1 className="title">
              ADMIRA<span className="dot">.</span>LIVE
            </h1>
            <div className="rule">
              <div className="rule-line left" />
              <span className="rule-diamond">◆</span>
              <div className="rule-line right" />
            </div>
          </div>

          {/* emblem */}
          <div className="emblem-wrap">
            <Emblem spinRef={spinRef} />
          </div>

          {/* footer: phase-driven */}
          <div className="prehome-footer">
            {phase === 'connecting' && (
              <>
                <div className="status">{statusText}</div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pctNum}%` }} />
                  <div className="progress-cells" />
                  <div className="progress-shine" />
                </div>
                <div className="pct-label">{String(pctNum).padStart(3, '0')}%</div>
              </>
            )}

            {phase === 'ready' && (
              <div className="ready-group">
                <button className="google-btn" onClick={handleLogin}>
                  <span className="google-g">G</span>
                  <span>ENTRAR CON GOOGLE</span>
                </button>
                <div className="prompt">▸ INICIA SESIÓN PARA CONTINUAR</div>
              </div>
            )}

            {phase === 'auth' && (
              <>
                <div className="status">{statusText}</div>
                <div className="auth-sub">VERIFICANDO CREDENCIALES</div>
              </>
            )}

            {phase === 'error' && (
              <div className="ready-group">
                <div className="error-msg">✖ {errorText || 'ACCESO DENEGADO'}</div>
                <button className="retry-btn" onClick={handleLogin}>
                  ▸ REINTENTAR
                </button>
              </div>
            )}

            {phase === 'welcome' && (
              <div className="welcome-group">
                <div className="welcome-granted">◆ ACCESO CONCEDIDO ◆</div>
                <div className="welcome-sub">BIENVENIDO A LA EXPEDICIÓN</div>
              </div>
            )}
          </div>
        </div>

        {SCANLINES && (
          <>
            <div className="overlay overlay-scanlines" />
            <div className="overlay overlay-flicker" />
          </>
        )}
        <div className="overlay overlay-vignette" />
      </div>
    </div>
  );
}
