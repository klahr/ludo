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
  const isRollingRef = useRef(false);
  const [spinFace, setSpinFace] = useState<number | null>(null);
  const lockedValue = useRef<number | null>(null);
  const lastValue = useRef(1);

  const diceEl = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  const dragPos = useRef({ x: 0, y: 0 });
  const lastPos = useRef({ x: 0, y: 0, t: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rafId = useRef(0);

  const currentColor = players[currentPlayerIndex]?.color || 'red';
  const isAITurn = players[currentPlayerIndex]?.isAI ?? false;
  const canRoll = phase === 'playing' && !dice.hasThrown && !dice.isRolling && !isRolling && !isAITurn;

  // Border highlight: re-enable on new turn or re-roll (6), after pawn animation
  const [highlightOn, setHighlightOn] = useState(false);
  const needsRoll = phase === 'playing' && !dice.hasThrown && !isRolling;
  useEffect(() => {
    if (!needsRoll) return;
    // Delay so highlight appears after pawn animation completes
    const showTimer = setTimeout(() => {
      setHighlightOn(true);
    }, 800);
    if (isAITurn) {
      const hideTimer = setTimeout(() => setHighlightOn(false), 1100);
      return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
    }
    return () => clearTimeout(showTimer);
  }, [needsRoll, isAITurn]);

  // Turn off highlight when dragging starts
  useEffect(() => {
    if (isDragging) setHighlightOn(false);
  }, [isDragging]);

  function applyTransform(x: number, y: number, rot: number, scale = 1, blur = 0) {
    if (diceEl.current) {
      diceEl.current.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;
      diceEl.current.style.filter = blur > 0.01 ? `blur(${blur}px)` : 'none';
    }
  }

  /** Rubber-band roll: goes out and snaps back in one smooth motion */
  const doTumbleAnimation = useCallback(
    (fromX: number, fromY: number) => {
      const angle = Math.random() * Math.PI * 2;
      const maxDist = 50 + Math.random() * 70;
      const peakX = Math.cos(angle) * maxDist;
      const peakY = Math.sin(angle) * maxDist;
      const totalRot = (3 + Math.floor(Math.random() * 4)) * 360 * (Math.random() > 0.5 ? 1 : -1);

      setIsRolling(true); isRollingRef.current = true;
      setSpinFace(Math.floor(Math.random() * 6) + 1);

      const flickerInterval = setInterval(() => {
        setSpinFace(Math.floor(Math.random() * 6) + 1);
      }, 80);

      let revealed = false;
      const startTime = performance.now();
      const duration = 800;

      function animate(now: number) {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);

        const decay = (1 - t) * (1 - t);
        const wobble = Math.sin(t * Math.PI * 1.5) * decay;
        const x = fromX * decay + peakX * wobble;
        const y = fromY * decay + peakY * wobble;
        const rot = totalRot * (1 - decay);
        const movement = Math.abs(wobble) + decay;

        applyTransform(x, y, rot, 1 - 0.04 * wobble, revealed ? 0 : 4);

        if (t >= 0.33 && !revealed) {
          revealed = true;
          clearInterval(flickerInterval);
          rollDice();
          lockedValue.current = useGameStore.getState().dice.value;
          setSpinFace(null);
        }

        if (movement < 0.01 || t >= 1) {
          applyTransform(0, 0, 0, 1, 0);
          lockedValue.current = null;
          setIsRolling(false); isRollingRef.current = false;
        } else {
          rafId.current = requestAnimationFrame(animate);
        }
      }

      rafId.current = requestAnimationFrame(animate);
    },
    [rollDice],
  );

  // Listen for AI roll events
  useEffect(() => {
    function handleAIRoll() {
      if (isRollingRef.current) return;
      doTumbleAnimation(0, 0);
    }
    window.addEventListener('ai-roll-dice', handleAIRoll);
    return () => window.removeEventListener('ai-roll-dice', handleAIRoll);
  }, [doTumbleAnimation]);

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

    // Use drag direction for the rubber-band throw
    const vx = velocityRef.current.x;
    const vy = velocityRef.current.y;
    const speed = Math.sqrt(vx * vx + vy * vy);
    const maxDist = Math.min(Math.max(speed * 100, 50), 120);

    let dirX = speed > 0.05 ? vx : dx;
    let dirY = speed > 0.05 ? vy : dy;
    const dirLen = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
    dirX /= dirLen;
    dirY /= dirLen;

    const peakX = dirX * maxDist + (Math.random() - 0.5) * 30;
    const peakY = dirY * maxDist + (Math.random() - 0.5) * 30;
    const totalRot = (3 + Math.floor(Math.random() * 4)) * 360 * (Math.random() > 0.5 ? 1 : -1);

    setIsRolling(true); isRollingRef.current = true;
    setSpinFace(Math.floor(Math.random() * 6) + 1);

    const flickerInterval = setInterval(() => {
      setSpinFace(Math.floor(Math.random() * 6) + 1);
    }, 80);

    let revealed = false;
    const startTime = performance.now();
    const duration = 800;

    function animate(now: number) {
      const t = Math.min((now - startTime) / duration, 1);
      // Single smooth arc: drop position → overshoot → settle at center
      // Use a damped spring-like curve: (1-t)^2 for decay, sin for overshoot
      const decay = (1 - t) * (1 - t);
      const wobble = Math.sin(t * Math.PI * 1.5) * decay;
      const x = dx * decay + peakX * wobble;
      const y = dy * decay + peakY * wobble;
      const movement = Math.abs(wobble) + decay;
      const rot = totalRot * (1 - decay); // rotation settles as movement settles
      applyTransform(x, y, rot, 1 - 0.04 * wobble, revealed ? 0 : 4);

      if (t >= 0.33 && !revealed) {
        revealed = true;
        clearInterval(flickerInterval);
        rollDice();
        lockedValue.current = useGameStore.getState().dice.value;
        setSpinFace(null);
      }

      // End when movement is negligible
      if (movement < 0.01 || t >= 1) {
        applyTransform(0, 0, 0, 1, 0);
        lockedValue.current = null;
        setIsRolling(false); isRollingRef.current = false;
      } else {
        rafId.current = requestAnimationFrame(animate);
      }
    }

    rafId.current = requestAnimationFrame(animate);
  }, [isDragging, rollDice]);

  useEffect(() => {
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  const resolvedValue = spinFace ?? lockedValue.current ?? dice.value ?? lastValue.current;
  if (dice.value !== null) lastValue.current = dice.value;
  const displayValue = resolvedValue;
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
          highlightOn ? 'dice--highlight-on' : 'dice--highlight-off',
          dice.hasThrown && !isRolling ? 'dice--thrown' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ '--dice-player-color': `var(--color-${currentColor})` } as React.CSSProperties}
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
