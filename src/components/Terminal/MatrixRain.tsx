'use client';

import { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾅﾆﾇﾈﾉ0123456789<>/{}$#';
const DURATION_MS = 4000;

/** Short digital-rain easter egg. Stops on any key press or after ~4s. */
export default function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const styles = getComputedStyle(canvas);
    const green = styles.getPropertyValue('--tm-c10').trim() || '#6fd3c0';
    const head = styles.getPropertyValue('--tm-c15').trim() || '#ffffff';
    const background = styles.getPropertyValue('--tm-bg').trim() || '#0d131a';

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    const size = 14;
    const columns = Math.ceil(width / size);
    const drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -20));
    context.font = `${size}px ${styles.fontFamily}`;

    let frame = 0;
    let last = 0;
    const started = performance.now();
    const stop = () => setDone(true);

    const draw = (time: number) => {
      if (time - started > DURATION_MS) { stop(); return; }
      if (time - last > 45) {
        last = time;
        context.fillStyle = `${background}33`;
        context.fillRect(0, 0, width, height);
        drops.forEach((drop, i) => {
          const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          context.fillStyle = green;
          context.fillText(glyph, i * size, (drop - 1) * size);
          context.fillStyle = head;
          context.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], i * size, drop * size);
          drops[i] = drop * size > height && Math.random() > 0.96 ? 0 : drop + 1;
        });
      }
      frame = requestAnimationFrame(draw);
    };

    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    if (reduced) {
      for (let i = 0; i < 160; i += 1) {
        context.fillStyle = i % 9 === 0 ? head : green;
        context.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], Math.random() * width, Math.random() * height);
      }
      const timer = window.setTimeout(stop, 1500);
      window.addEventListener('keydown', stop, { once: true });
      return () => { window.clearTimeout(timer); window.removeEventListener('keydown', stop); };
    }

    frame = requestAnimationFrame(draw);
    window.addEventListener('keydown', stop, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', stop);
    };
  }, []);

  if (done) return <div className="tm-row tm-t-dim">Wake up, Neo… (matrix stopped)</div>;
  return <canvas ref={canvasRef} className="tm-matrix" aria-hidden="true" />;
}
