import { useEffect, useRef } from 'react';

// Golden rotating emblem, ported almost verbatim from the design handoff
// (`Admira Prehome.dc.html` → `draw()` / `cloud()`). Pixel-art VGA aesthetic:
// 96×96 logical canvas, image-rendering:pixelated, rotation quantized to 24
// steps for a low-framerate retro feel.
//
// `spinRef` lets the parent accelerate the spin (×2.2 during the `auth` phase)
// without restarting the animation loop.

export function Emblem({ spinRef }: { spinRef: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let raf = 0;

    const cloud = (fill: string, s: number) => {
      ctx.save();
      ctx.translate(48, 47);
      ctx.scale(s, s);
      ctx.fillStyle = fill;
      const arc = (x: number, y: number, r: number) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      };
      arc(0, -5, 7);
      arc(-8, -1, 6);
      arc(8, -1, 6);
      arc(-3, -3, 5.5);
      arc(4, -3, 5.5);
      ctx.fillRect(-9, -1, 18, 7);
      ctx.restore();
    };

    const draw = (time: number) => {
      const S = 96,
        c = 48;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, S, S);

      ctx.fillStyle = '#120c04';
      ctx.beginPath();
      ctx.arc(c, c, 46, 0, 7);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#3a2a14';
      ctx.beginPath();
      ctx.arc(c, c, 45, 0, 7);
      ctx.stroke();

      const steps = 24;
      const snap = (a: number) =>
        Math.round(a / ((2 * Math.PI) / steps)) * ((2 * Math.PI) / steps);
      const spin = spinRef.current;
      const a1 = snap(time * 0.55 * spin);
      const a2 = snap(-time * 0.85 * spin);

      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(a1);
      const teeth = 16;
      for (let i = 0; i < teeth; i++) {
        ctx.rotate((2 * Math.PI) / teeth);
        ctx.fillStyle = i % 2 ? '#b5651d' : '#8f4f17';
        ctx.fillRect(-3, -44, 6, 9);
      }
      ctx.restore();

      ctx.lineWidth = 4;
      ctx.strokeStyle = '#3a2a14';
      ctx.beginPath();
      ctx.arc(c, c, 37, 0, 7);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d89a3a';
      ctx.beginPath();
      ctx.arc(c, c, 33, 0, 7);
      ctx.stroke();

      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(a2);
      const spokes = 8;
      for (let i = 0; i < spokes; i++) {
        ctx.rotate((2 * Math.PI) / spokes);
        ctx.fillStyle = '#e8c25a';
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.lineTo(5, -14);
        ctx.lineTo(-5, -14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#8f4f17';
      ctx.beginPath();
      ctx.arc(c, c, 16, 0, 7);
      ctx.stroke();

      const pulse = 1 + 0.08 * Math.sin(time * 3);
      cloud('#2a1d0e', 1.04 * pulse);
      cloud('#e8c25a', 0.86 * pulse);
      ctx.save();
      ctx.translate(c, c);
      ctx.scale(0.86 * pulse, 0.86 * pulse);
      ctx.fillStyle = '#f6e6b6';
      ctx.beginPath();
      ctx.arc(-2, -6, 2.4, 0, 7);
      ctx.fill();
      ctx.restore();
    };

    const loop = () => {
      draw(performance.now() / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(raf);
  }, [spinRef]);

  return (
    <canvas
      ref={canvasRef}
      width={96}
      height={96}
      className="emblem-canvas"
      aria-hidden="true"
    />
  );
}
