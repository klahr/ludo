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
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const [isDragging, setIsDragging] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [spinFace, setSpinFace] = useState<number | null>(null);

  const diceEl = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  const dragPos = useRef({ x: 0, y: 0 });
  const lastPos = useRef({ x: 0, y: 0, t: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rafId = useRef(0);

  const isAITurn = players[currentPlayerIndex]?.isAI ?? false;
  const canRoll = phase === 'playing' && !dice.hasThrown && !dice.isRolling && !isRolling && !isAITurn;

  function applyTransform(x: number, y: number, rot: number, scale = 1) {
    if (diceEl.current) {
      diceEl.current.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;
    }
  }

  function easeOut(t: number) {
    return 1 - Math.pow(1 - t, 3);
  }

  /** Run the tumble + settle animation, then call rollDice at the end */
  const doTumbleAnimation = useCallback(
    (fromX: number, fromY: number) => {
      // Random direction
      const angle = Math.random() * Math.PI * 2;
      const travelDist = 50 + Math.random() * 90;
      const endX = fromX + Math.cos(angle) * travelDist;
      const endY = fromY + Math.sin(angle) * travelDist;
      const totalRot = (3 + Math.random() * 4) * 360 * (Math.random() > 0.5 ? 1 : -1);

      setIsRolling(true);
      setSpinFace(Math.floor(Math.random() * 6) + 1);

      const flickerInterval = setInterval(() => {
        setSpinFace(Math.floor(Math.random() * 6) + 1);
      }, 80);

      const startTime = performance.now();
      const tumbleDuration = 700;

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
          rollDice();
          setSpinFace(null);
          settleBack(endX, endY, totalRot);
        }
      }

      function settleBack(fx: number, fy: number, fr: number) {
        const settleStart = performance.now();
        const settleDuration = 350;

        function animateSettle(now: number) {
          const elapsed = now - settleStart;
          const progress = Math.min(elapsed / settleDuration, 1);
          const ease = easeOut(progress);

          applyTransform(fx * (1 - ease), fy * (1 - ease), fr * (1 - ease));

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
    },
    [rollDice],
  );

  // Listen for AI roll events
  useEffect(() => {
    function handleAIRoll() {
      if (isRolling) return;
      doTumbleAnimation(0, 0);
    }
    window.addEventListener('ai-roll-dice', handleAIRoll);
    return () => window.removeEventListener('ai-roll-dice', handleAIRoll);
  }, [doTumbleAnimation, isRolling]);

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

    // Calculate throw direction from velocity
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

    const flickerInterval = setInterval(() => {
      setSpinFace(Math.floor(Math.random() * 6) + 1);
    }, 80);

    const tumbleStart = performance.now();
    const tumbleDuration = 700;

    function animateTumble(now: number) {
      const elapsed = now - tumbleStart;
      const progress = Math.min(elapsed / tumbleDuration, 1);
      const ease = easeOut(progress);

      const x = dx + (endX - dx) * ease;
      const y = dy + (endY - dy) * ease;
      const rot = totalRot * ease;

      applyTransform(x, y, rot, 1 - 0.05 * Math.sin(progress * Math.PI));

      if (progress < 1) {
        rafId.current = requestAnimationFrame(animateTumble);
      } else {
        clearInterval(flickerInterval);
        rollDice();
        setSpinFace(null);

        const settleStart = performance.now();
        const settleDuration = 350;

        function animateSettle(now2: number) {
          const elapsed2 = now2 - settleStart;
          const progress2 = Math.min(elapsed2 / settleDuration, 1);
          const ease2 = easeOut(progress2);

          applyTransform(endX * (1 - ease2), endY * (1 - ease2), totalRot * (1 - ease2));

          if (progress2 < 1) {
            rafId.current = requestAnimationFrame(animateSettle);
          } else {
            applyTransform(0, 0, 0);
            setIsRolling(false);
          }
        }

        rafId.current = requestAnimationFrame(animateSettle);
      }
    }

    rafId.current = requestAnimationFrame(animateTumble);
  }, [isDragging, rollDice]);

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
