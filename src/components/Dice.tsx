import { useState, useRef, useCallback } from 'react';
import { useGameStore } from '../state/gameState';
import { useTranslation } from '../i18n/useTranslation';
import './Dice.css';

/** Dot positions for each dice face (row, col in 3x3 grid) */
const DOT_LAYOUTS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 2], [2, 0]],
  3: [[0, 2], [1, 1], [2, 0]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

export function Dice() {
  const t = useTranslation();
  const dice = useGameStore((s) => s.dice);
  const phase = useGameStore((s) => s.phase);
  const rollDice = useGameStore((s) => s.rollDice);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const players = useGameStore((s) => s.players);

  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isAnimating, setIsAnimating] = useState(false);
  const startPos = useRef({ x: 0, y: 0 });
  const diceRef = useRef<HTMLDivElement>(null);

  const canRoll = phase === 'playing' && !dice.hasThrown && !dice.isRolling && !isAnimating;

  const currentColor = players[currentPlayerIndex]?.color || 'red';

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!canRoll) return;
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      setIsDragging(true);
      startPos.current = { x: e.clientX, y: e.clientY };
      setDragOffset({ x: 0, y: 0 });
    },
    [canRoll],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      setDragOffset({
        x: e.clientX - startPos.current.x,
        y: e.clientY - startPos.current.y,
      });
    },
    [isDragging],
  );

  const handlePointerUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);

    const dist = Math.sqrt(dragOffset.x ** 2 + dragOffset.y ** 2);
    if (dist > 30) {
      // Sufficient drag distance — roll!
      setIsAnimating(true);
      setDragOffset({ x: 0, y: 0 });
      setTimeout(() => {
        rollDice();
        setIsAnimating(false);
      }, 600);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  }, [isDragging, dragOffset, rollDice]);

  const displayValue = dice.value ?? 1;
  const dots = DOT_LAYOUTS[displayValue];

  return (
    <div className="dice-area">
      <div
        ref={diceRef}
        className={[
          'dice',
          isDragging ? 'dice--dragging' : '',
          isAnimating ? 'dice--rolling' : '',
          canRoll ? 'dice--ready' : '',
          dice.hasThrown ? 'dice--thrown' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          transform: isDragging
            ? `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.15)`
            : undefined,
          borderColor: `var(--color-${currentColor})`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="dice-face">
          {dots.map(([row, col], i) => (
            <div
              key={i}
              className="dice-dot"
              style={{
                gridRow: row + 1,
                gridColumn: col + 1,
              }}
            />
          ))}
        </div>
      </div>

      {canRoll && (
        <div className="dice-hint">{t.dragDiceToRoll}</div>
      )}
    </div>
  );
}
