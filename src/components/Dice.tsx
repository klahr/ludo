import { useState, useRef, useCallback, useEffect } from 'react';
import { useGameStore } from '../state/gameState';
import './Dice.css';

const DOT_LAYOUTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 75], [75, 25]],
  3: [[25, 75], [50, 50], [75, 25]],
  4: [[25, 25], [25, 75], [75, 25], [75, 75]],
  5: [[25, 25], [25, 75], [50, 50], [75, 25], [75, 75]],
  6: [[25, 25], [25, 75], [50, 25], [50, 75], [75, 25], [75, 75]],
};

export function Dice() {
  const dice = useGameStore((s) => s.dice);
  const phase = useGameStore((s) => s.phase);
  const rollDice = useGameStore((s) => s.rollDice);
  const [isDragging, setIsDragging] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [spinFace, setSpinFace] = useState<number | null>(null); // random face shown during tumble

  const diceEl = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  const dragPos = useRef({ x: 0, y: 0 });
  const lastPos = useRef({ x: 0, y: 0, t: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rafId = useRef(0);

  const canRoll = phase === 'playing' && !dice.hasThrown && !dice.isRolling && !isRolling;

  // Apply transform directly to DOM for smooth animation
  function applyTransform(x: number, y: number, rot: number, scale = 1) {
    if (diceEl.current) {
      diceEl.current.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;
    }
  }

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!canRoll) return;
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      setIsDragging(true);
      startPos.current = { x: e.clientX, y: e.clientY };
      lastPos.current = { x: e.clientX, y: e.clientY, t: Date.now() };
      velocityRef.current = { x: 0, y: 0 };
      dragPos.current = { x: 0, y: 0 };
    },
    [canRoll],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const now = Date.now();
      const dt = Math.max(now - lastPos.current.t, 1);
      velocityRef.current = {
        x: (e.clientX - lastPos.current.x) / dt,
        y: (e.clientY - lastPos.current.y) / dt,
      };
      lastPos.current = { x: e.clientX, y: e.clientY, t: now };
      dragPos.current = {
        x: e.clientX - startPos.current.x,
        y: e.clientY - startPos.current.y,
      };
      applyTransform(dragPos.current.x, dragPos.current.y, 0, 1.15);
    },
    [isDragging],
  );

  const handlePointerUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);

    const dx = dragPos.current.x;
    const dy = dragPos.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 30) {
      applyTransform(0, 0, 0);
      return;
    }

    // Calculate throw
    const vx = velocityRef.current.x;
    const vy = velocityRef.current.y;
    const speed = Math.sqrt(vx * vx + vy * vy);
    const travelDist = Math.min(Math.max(speed * 150, 50), 140);

    let dirX = speed > 0.05 ? vx : dx;
    let dirY = speed > 0.05 ? vy : dy;
    const dirLen = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
    dirX /= dirLen;
    dirY /= dirLen;

    const endX = dx + dirX * travelDist + (Math.random() - 0.5) * 40;
    const endY = dy + dirY * travelDist + (Math.random() - 0.5) * 40;
    const totalRot = (3 + Math.random() * 4) * 360 * (Math.random() > 0.5 ? 1 : -1);

    setIsRolling(true);
    setSpinFace(Math.floor(Math.random() * 6) + 1);

    // Flicker the face during tumble
    const flickerInterval = setInterval(() => {
      setSpinFace(Math.floor(Math.random() * 6) + 1);
    }, 80);

    const startTime = performance.now();
    const tumbleDuration = 700;
    const fromX = dx;
    const fromY = dy;

    function easeOut(t: number) {
      return 1 - Math.pow(1 - t, 3);
    }

    function animateTumble(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / tumbleDuration, 1);
      const ease = easeOut(progress);

      const x = fromX + (endX - fromX) * ease;
      const y = fromY + (endY - fromY) * ease;
      const rot = totalRot * ease;

      applyTransform(x, y, rot, 1 - 0.05 * Math.sin(progress * Math.PI));

      if (progress < 1) {
        rafId.current = requestAnimationFrame(animateTumble);
      } else {
        clearInterval(flickerInterval);
        // Show the real result at landing position
        rollDice();
        setSpinFace(null);
        settleBack(endX, endY, totalRot);
      }
    }

    function settleBack(fromX: number, fromY: number, fromRot: number) {
      const settleStart = performance.now();
      const settleDuration = 350;

      function animateSettle(now: number) {
        const elapsed = now - settleStart;
        const progress = Math.min(elapsed / settleDuration, 1);
        const ease = easeOut(progress);

        const x = fromX * (1 - ease);
        const y = fromY * (1 - ease);
        const rot = fromRot * (1 - ease);

        applyTransform(x, y, rot);

        if (progress < 1) {
          rafId.current = requestAnimationFrame(animateSettle);
        } else {
          applyTransform(0, 0, 0);
          setIsRolling(false);
        }
      }

      rafId.current = requestAnimationFrame(animateSettle);
    }

    rafId.current = requestAnimationFrame(animateTumble);
  }, [isDragging, rollDice]);

  // Cleanup on unmount
  useEffect(() => {
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  const displayValue = spinFace ?? dice.value ?? 1;
  const dots = DOT_LAYOUTS[displayValue];

  return (
    <div className="dice-area">
      <div
        ref={diceEl}
        className={[
          'dice',
          isDragging ? 'dice--dragging' : '',
          isRolling ? 'dice--rolling' : '',
          canRoll ? 'dice--ready' : '',
          dice.hasThrown && !isRolling ? 'dice--thrown' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="dice-face">
          {dots.map(([top, left], i) => (
            <div
              key={i}
              className="dice-dot"
              style={{ top: `${top}%`, left: `${left}%` }}
            />
          ))}
        </div>
      </div>

    </div>
  );
}
