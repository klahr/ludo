import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GameState,
  GameActions,
  Player,
  Piece,
  PlayerColor,
  AIDifficulty,
  GameSettings,
  HighscoreEntry,
} from '../types/game';
import { PIECES_PER_PLAYER, MAX_CONSECUTIVE_SIXES, getBoardConfig } from '../constants/board';
import { getLegalMoves } from './moves';

// ── Helpers ──

const MAX_HIGHSCORES = 10;

function addHighscore(existing: HighscoreEntry[], entry: HighscoreEntry): HighscoreEntry[] {
  return [...existing, entry]
    .sort((a, b) => a.moves - b.moves)
    .slice(0, MAX_HIGHSCORES);
}

function createPieces(color: PlayerColor, count: number): Piece[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${color}-${i}`,
    color,
    status: 'home' as const,
    position: null,
    homeStretchPos: null,
  }));
}

function createPlayer(
  color: PlayerColor,
  name: string,
  isAI = false,
  aiDifficulty: AIDifficulty | null = null,
  piecesPerPlayer = PIECES_PER_PLAYER,
): Player {
  return {
    color,
    name,
    pieces: createPieces(color, piecesPerPlayer),
    piecesPerPlayer,
    finishedCount: 0,
    isAI,
    aiDifficulty,
  };
}

const defaultSettings: GameSettings = {
  theme: 'classic',
  language: 'en',
  soundEnabled: true,
  animationsEnabled: true,
};

const initialState: GameState = {
  phase: 'setup',
  players: [],
  currentPlayerIndex: 0,
  dice: { value: null, isRolling: false, hasThrown: false },
  winner: null,
  turnCount: 0,
  gameMode: 'classic',
  consecutiveSixes: 0,
  settings: defaultSettings,
  lastCapture: null,
  highscores: { classic: [], duel: [] },
  lastSetup: null,
};

// ── Store ──

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (playerConfigs, piecesPerPlayer = PIECES_PER_PLAYER, gameMode = 'classic', quickStart = false) => {
        // Sort players in clockwise board order: red → green → yellow → blue
        const clockwiseOrder: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
        const sorted = [...playerConfigs].sort(
          (a, b) => clockwiseOrder.indexOf(a.color) - clockwiseOrder.indexOf(b.color),
        );
        const bc = getBoardConfig(gameMode);
        const players = sorted.map((p) => {
          const player = createPlayer(p.color, p.name, p.isAI ?? false, p.aiDifficulty ?? null, piecesPerPlayer);
          if (quickStart && player.pieces.length > 0) {
            const config = bc.colorConfig[p.color];
            if (config) {
              player.pieces[0] = {
                ...player.pieces[0],
                status: 'active',
                position: config.startPos,
              };
            }
          }
          return player;
        });
        set({
          phase: 'playing',
          players,
          gameMode,
          currentPlayerIndex: 0,
          dice: { value: null, isRolling: false, hasThrown: false },
          winner: null,
          turnCount: 1,
          consecutiveSixes: 0,
        });
      },

      rollDice: () => {
        const arr = new Uint32Array(1);
        crypto.getRandomValues(arr);
        const value = (arr[0] % 6) + 1;
        const state = get();
        const consecutiveSixes =
          value === 6 ? state.consecutiveSixes + 1 : 0;

        set({
          dice: { value, isRolling: false, hasThrown: true },
          consecutiveSixes,
        });

        // Penalty: 3 consecutive sixes = lose turn
        if (consecutiveSixes >= MAX_CONSECUTIVE_SIXES) {
          setTimeout(() => {
            get().nextTurn();
          }, 1500);
          return;
        }

        // Auto-skip if no legal moves
        const currentState = get();
        const player = currentState.players[currentState.currentPlayerIndex];
        const bc = getBoardConfig(get().gameMode);
        const moves = getLegalMoves(player, value, currentState.players, bc);
        if (moves.length === 0) {
          setTimeout(() => {
            get().skipTurn();
          }, 800);
        }
      },

      movePiece: (pieceId) => {
        const STEP_MS = 120; // must match Piece.tsx STEP_DURATION
        const state = get();
        const { dice, players, currentPlayerIndex } = state;
        if (!dice.hasThrown || dice.value === null) return;

        const player = players[currentPlayerIndex];
        const pieceIndex = player.pieces.findIndex((p) => p.id === pieceId);
        if (pieceIndex === -1) return;

        const bc = getBoardConfig(state.gameMode);
        const legalMoves = getLegalMoves(player, dice.value, players, bc);
        const move = legalMoves.find((m) => m.pieceId === pieceId);
        if (!move) return;

        const hasCapture = !!move.capturesPieceId;
        const animSteps = dice.value; // number of animation steps

        // Phase 1: Move attacker only (don't capture yet)
        const movedPlayers = players.map((p, pi) => {
          if (pi !== currentPlayerIndex) return p;

          const newPieces = p.pieces.map((piece, i) => {
            if (i !== pieceIndex) return piece;
            return {
              ...piece,
              status: move.newStatus,
              position: move.newPosition,
              homeStretchPos: move.newHomeStretchPos,
            };
          });

          const finishedCount = newPieces.filter(
            (piece) => piece.status === 'finished',
          ).length;

          return { ...p, pieces: newPieces, finishedCount };
        });

        const currentPlayer = movedPlayers[currentPlayerIndex];
        const isWinner = currentPlayer.finishedCount === currentPlayer.piecesPerPlayer;

        const currentHighscores = get().highscores;
        const mode = state.gameMode;
        const newHighscores = isWinner
          ? {
              ...currentHighscores,
              [mode]: addHighscore(currentHighscores[mode] || [], {
                playerName: currentPlayer.name,
                playerColor: currentPlayer.color,
                moves: state.turnCount,
                date: new Date().toISOString(),
              }),
            }
          : currentHighscores;

        set({
          players: movedPlayers,
          dice: { ...dice, hasThrown: false },
          winner: isWinner ? currentPlayer.color : null,
          phase: isWinner ? 'finished' : 'playing',
          highscores: newHighscores,
        });

        // Phase 2: After attacker's animation completes, apply capture
        if (hasCapture) {
          const captureDelay = animSteps * STEP_MS + 50; // +50ms buffer
          setTimeout(() => {
            const captureEvent = move.newPosition !== null
              ? {
                  attackerColor: player.color,
                  victimColor: move.capturesPieceId!.split('-')[0] as PlayerColor,
                  boardPosition: move.newPosition,
                  timestamp: Date.now(),
                }
              : null;

            set((s) => {
              const updatedPlayers = s.players.map((p) => {
                if (p.color === player.color) return p;
                const newPieces = p.pieces.map((piece) =>
                  piece.id === move.capturesPieceId
                    ? { ...piece, status: 'home' as const, position: null, homeStretchPos: null }
                    : piece,
                );
                return { ...p, pieces: newPieces };
              });
              return { players: updatedPlayers, lastCapture: captureEvent };
            });
          }, captureDelay);
        }

        // After moving: same player goes again if rolled a 6, captured, or finished a piece
        const justFinished = move.newStatus === 'finished';
        const bonusRoll = dice.value === 6 || hasCapture || justFinished;
        if (!isWinner && !bonusRoll) {
          setTimeout(() => get().nextTurn(), 600);
        }
      },

      skipTurn: () => {
        set((s) => ({
          dice: { ...s.dice, hasThrown: false },
        }));
        setTimeout(() => get().nextTurn(), 300);
      },

      nextTurn: () => {
        set((state) => ({
          currentPlayerIndex:
            (state.currentPlayerIndex + 1) % state.players.length,
          dice: { value: null, isRolling: false, hasThrown: false },
          turnCount: state.turnCount + 1,
          consecutiveSixes: 0,
        }));
      },

      resetGame: () => {
        const { settings, highscores, lastSetup } = get();
        set({ ...initialState, settings, highscores, lastSetup });
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      cheatWin: (playerIndex) => {
        const { players } = get();
        const player = players[playerIndex];
        if (!player) return;
        const newPlayers = players.map((p, i) => {
          if (i !== playerIndex) return p;
          const newPieces = p.pieces.map((piece) => ({
            ...piece,
            status: 'finished' as const,
            position: null,
            homeStretchPos: null,
          }));
          return { ...p, pieces: newPieces, finishedCount: p.piecesPerPlayer };
        });
        set({
          players: newPlayers,
          winner: player.color,
          phase: 'finished',
        });
      },

      saveSetup: (setup) => {
        set({ lastSetup: setup });
      },

      toggleAutoplay: (playerIndex) => {
        set((state) => {
          const newPlayers = state.players.map((p, i) => {
            if (i !== playerIndex) return p;
            if (p.autoplay) {
              // Turn off autoplay — revert to human
              return { ...p, isAI: false, aiDifficulty: null, autoplay: false };
            }
            // Turn on autoplay — set as average AI
            return { ...p, isAI: true, aiDifficulty: 'average' as const, autoplay: true };
          });
          return { players: newPlayers };
        });
      },
    }),
    {
      name: 'ludo-game-state',
    },
  ),
);
