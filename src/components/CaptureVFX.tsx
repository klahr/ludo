import { useEffect, useState, useCallback } from 'react';
import { useGameStore } from '../state/gameState';
import { getBoardConfig } from '../constants/board';
import { CELL } from './GameBoard';
import type { CaptureEvent } from '../types/game';
import './CaptureVFX.css';

interface Particle {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  delay: number;
}

export function CaptureVFX() {
  const lastCapture = useGameStore((s) => s.lastCapture);
  const gameMode = useGameStore((s) => s.gameMode);
  const [activeVFX, setActiveVFX] = useState<{
    event: CaptureEvent;
    particles: Particle[];
    cx: number;
    cy: number;
  } | null>(null);

  const createParticles = useCallback((event: CaptureEvent) => {
    const bc = getBoardConfig(gameMode);
    const [col, row] = bc.boardPath[event.boardPosition];
    const cx = col * CELL + CELL / 2;
    const cy = row * CELL + CELL / 2;

    const particles: Particle[] = [];
    const colors = [
      `var(--color-${event.attackerColor})`,
      `var(--color-${event.victimColor})`,
      '#fff',
      '#ffd700',
    ];

    // Explosion particles
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.4;
      particles.push({
        id: i,
        x: 0,
        y: 0,
        angle,
        speed: 40 + Math.random() * 80,
        size: 3 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.1,
      });
    }

    // Spark particles (smaller, faster)
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      particles.push({
        id: 24 + i,
        x: 0,
        y: 0,
        angle,
        speed: 60 + Math.random() * 100,
        size: 1.5 + Math.random() * 3,
        color: '#fff',
        delay: Math.random() * 0.15,
      });
    }

    return { event, particles, cx, cy };
  }, [gameMode]);

  useEffect(() => {
    if (!lastCapture) return;

    const vfx = createParticles(lastCapture);
    setActiveVFX(vfx);

    const timer = setTimeout(() => {
      setActiveVFX(null);
    }, 1200);

    return () => clearTimeout(timer);
  }, [lastCapture, createParticles]);

  if (!activeVFX) return null;

  return (
    <g className="capture-vfx">
      {/* Shockwave rings */}
      <circle
        cx={activeVFX.cx}
        cy={activeVFX.cy}
        r="5"
        fill="none"
        stroke={`var(--color-${activeVFX.event.attackerColor})`}
        strokeWidth="3"
        opacity="0.8"
      >
        <animate attributeName="r" from="5" to="60" dur="0.6s" fill="freeze" />
        <animate attributeName="opacity" from="0.8" to="0" dur="0.6s" fill="freeze" />
        <animate attributeName="stroke-width" from="3" to="0.5" dur="0.6s" fill="freeze" />
      </circle>
      <circle
        cx={activeVFX.cx}
        cy={activeVFX.cy}
        r="5"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        opacity="0.6"
      >
        <animate attributeName="r" from="5" to="45" dur="0.5s" begin="0.1s" fill="freeze" />
        <animate attributeName="opacity" from="0.6" to="0" dur="0.5s" begin="0.1s" fill="freeze" />
        <animate attributeName="stroke-width" from="2" to="0.3" dur="0.5s" begin="0.1s" fill="freeze" />
      </circle>

      {/* Flash */}
      <circle
        cx={activeVFX.cx}
        cy={activeVFX.cy}
        r="20"
        fill="#fff"
        opacity="0"
      >
        <animate attributeName="opacity" values="0;0.9;0" dur="0.3s" fill="freeze" />
        <animate attributeName="r" from="10" to="30" dur="0.3s" fill="freeze" />
      </circle>

      {/* Particles */}
      {activeVFX.particles.map((p) => {
        const endX = activeVFX.cx + Math.cos(p.angle) * p.speed;
        const endY = activeVFX.cy + Math.sin(p.angle) * p.speed;
        return (
          <circle
            key={p.id}
            cx={activeVFX.cx}
            cy={activeVFX.cy}
            r={p.size}
            fill={p.color}
            opacity="0"
          >
            <animate
              attributeName="cx"
              from={activeVFX.cx}
              to={endX}
              dur="0.7s"
              begin={`${p.delay}s`}
              fill="freeze"
            />
            <animate
              attributeName="cy"
              from={activeVFX.cy}
              to={endY}
              dur="0.7s"
              begin={`${p.delay}s`}
              fill="freeze"
            />
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;0.1;0.5;1"
              dur="0.8s"
              begin={`${p.delay}s`}
              fill="freeze"
            />
            <animate
              attributeName="r"
              from={p.size}
              to={p.size * 0.2}
              dur="0.8s"
              begin={`${p.delay}s`}
              fill="freeze"
            />
          </circle>
        );
      })}

      {/* Impact star burst */}
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1={activeVFX.cx}
          y1={activeVFX.cy}
          x2={activeVFX.cx}
          y2={activeVFX.cy}
          stroke="#ffd700"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0"
          transform={`rotate(${deg} ${activeVFX.cx} ${activeVFX.cy})`}
        >
          <animate
            attributeName="y1"
            from={activeVFX.cy}
            to={activeVFX.cy - 35}
            dur="0.4s"
            fill="freeze"
          />
          <animate
            attributeName="y2"
            from={activeVFX.cy}
            to={activeVFX.cy - 15}
            dur="0.4s"
            fill="freeze"
          />
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="0.5s"
            fill="freeze"
          />
        </line>
      ))}
    </g>
  );
}
