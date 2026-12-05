import { useEffect, useRef } from 'react';
import type { ParticleEffectType } from '../engine/types';

export interface ActiveParticleBurst {
  id: string;
  effect: Exclude<ParticleEffectType, 'none'>;
  endsAt: number;
}

interface ParticleOverlayProps {
  ambientEffect?: ParticleEffectType;
  bursts?: ActiveParticleBurst[];
  reducedMotion?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
  kind: Exclude<ParticleEffectType, 'none'>;
  burst: boolean;
}

const CONFETTI_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'];
const PETAL_COLORS = ['#fbcfe8', '#f9a8d4', '#fda4af', '#ffe4e6'];

function spawnParticle(
  w: number,
  h: number,
  kind: Exclude<ParticleEffectType, 'none'>,
  burst: boolean,
  randomY: boolean,
): Particle {
  if (kind === 'rain') {
    return {
      x: Math.random() * (w + 80) - 40,
      y: randomY ? Math.random() * h : -20,
      vx: -1.6 - Math.random() * 1.1,
      vy: 10 + Math.random() * 5,
      size: 12 + Math.random() * 8,
      rot: 0,
      vrot: 0,
      color: 'rgba(147, 197, 253, 0.72)',
      alpha: 0.72,
      kind,
      burst,
    };
  }
  if (kind === 'snow') {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.0 + Math.random() * 1.6,
      size: 2.5 + Math.random() * 3.5,
      rot: 0,
      vrot: 0,
      color: '#ffffff',
      alpha: 0.65 + Math.random() * 0.35,
      kind,
      burst,
    };
  }
  if (kind === 'petals') {
    return {
      x: Math.random() * (w + 60) - 30,
      y: randomY ? Math.random() * h : -14,
      vx: 0.6 + Math.random() * 1.1,
      vy: 1.2 + Math.random() * 1.4,
      size: 5 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.08,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      alpha: 0.85,
      kind,
      burst,
    };
  }
  if (kind === 'sparkles') {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h * (0.2 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 0.5,
      vy: -0.5 - Math.random() * 0.9,
      size: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vrot: 0.04,
      color: Math.random() > 0.4 ? '#fde047' : '#93c5fd',
      alpha: 0.9,
      kind,
      burst,
    };
  }
  // confetti
  return {
    x: burst ? w * (0.2 + Math.random() * 0.6) : Math.random() * w,
    y: burst ? h * 0.35 + (Math.random() - 0.5) * 40 : randomY ? Math.random() * h : -14,
    vx: burst ? (Math.random() - 0.5) * 9 : (Math.random() - 0.5) * 2,
    vy: burst ? -6 - Math.random() * 6 : 2.2 + Math.random() * 2.4,
    size: 5 + Math.random() * 5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.2,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    alpha: 0.95,
    kind,
    burst,
  };
}

export function ParticleOverlay({
  ambientEffect = 'none',
  bursts = [],
  reducedMotion = false,
}: ParticleOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ambientRef = useRef<ParticleEffectType>(ambientEffect);
  const burstsRef = useRef<ActiveParticleBurst[]>(bursts);
  const spawnedBurstIdsRef = useRef<Set<string>>(new Set());

  ambientRef.current = ambientEffect;
  burstsRef.current = bursts;

  const hasAny = !reducedMotion && (ambientEffect !== 'none' || bursts.length > 0);

  useEffect(() => {
    if (!hasAny || reducedMotion) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const particles: Particle[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = Math.max(300, parent.clientWidth);
      canvas.height = Math.max(200, parent.clientHeight);
    };
    resize();

    const targetAmbientCount = (kind: ParticleEffectType): number => {
      if (kind === 'none') return 0;
      if (kind === 'rain') return 68;
      if (kind === 'snow') return 48;
      if (kind === 'petals') return 28;
      if (kind === 'sparkles') return 30;
      return 40;
    };

    const initAmbient = () => {
      const amb = ambientRef.current;
      const needed = targetAmbientCount(amb);
      for (let i = 0; i < needed; i++) {
        if (amb !== 'none') {
          particles.push(spawnParticle(canvas.width, canvas.height, amb, false, true));
        }
      }
    };
    initAmbient();

    const tick = () => {
      const w = canvas.width;
      const h = canvas.height;
      const now = Date.now();
      const amb = ambientRef.current;

      // Spawn new burst particles once per burst id
      for (const b of burstsRef.current) {
        if (!spawnedBurstIdsRef.current.has(b.id) && b.endsAt > now) {
          spawnedBurstIdsRef.current.add(b.id);
          const count = b.effect === 'confetti' ? 65 : 42;
          for (let i = 0; i < count; i++) {
            particles.push(spawnParticle(w, h, b.effect, true, false));
          }
        }
      }

      // Maintain ambient population
      const desiredAmb = targetAmbientCount(amb);
      let currentAmb = 0;
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        if (!pt.burst) {
          if (amb === 'none' || pt.kind !== amb) {
            particles.splice(i, 1);
          } else {
            currentAmb += 1;
          }
        }
      }
      if (amb !== 'none' && currentAmb < desiredAmb) {
        for (let i = currentAmb; i < desiredAmb; i++) {
          particles.push(spawnParticle(w, h, amb, false, false));
        }
      }

      ctx.clearRect(0, 0, w, h);

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.rot += pt.vrot;

        if (pt.kind === 'confetti' && pt.burst) {
          pt.vy += 0.24;
          pt.vx *= 0.99;
        }
        if (pt.kind === 'snow' || pt.kind === 'petals') {
          pt.x += Math.sin(pt.y * 0.025 + i) * 0.4;
        }
        if (pt.burst) {
          pt.alpha = Math.max(0, pt.alpha - 0.008);
          if (pt.alpha <= 0.02 || pt.y > h + 40) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          if (pt.y > h + 24 || pt.y < -40 || pt.x < -60 || pt.x > w + 60) {
            particles[i] = spawnParticle(w, h, pt.kind, false, false);
            continue;
          }
        }

        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        if (pt.kind === 'rain') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-2.5, pt.size);
          ctx.stroke();
        } else if (pt.kind === 'snow') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.kind === 'petals') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.kind === 'sparkles') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, -pt.size);
          ctx.lineTo(pt.size * 0.35, -pt.size * 0.35);
          ctx.lineTo(pt.size, 0);
          ctx.lineTo(pt.size * 0.35, pt.size * 0.35);
          ctx.lineTo(0, pt.size);
          ctx.lineTo(-pt.size * 0.35, pt.size * 0.35);
          ctx.lineTo(-pt.size, 0);
          ctx.lineTo(-pt.size * 0.35, -pt.size * 0.35);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size / 2, -pt.size * 0.35, pt.size, pt.size * 0.7);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [hasAny]);

  if (!hasAny) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 w-full h-full"
    />
  );
}
