import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GameState,
  GameActions,
  Player,
  Piece,
  PlayerColor,
  GameSettings,
  HighscoreEntry,
} from '../types/game';
import { PIECES_PER_PLAYER, MAX_CONSECUTIVE_SIXES } from '../constants/board';
import { getLegalMoves } from './moves';

// ── Helpers ──

const MAX_HIGHSCORES = 10;

function addHighscore(existing: HighscoreEntry[], entry: HighscoreEntry): HighscoreEntry[] {
  return [...existing, entry]
    .sort((a, b) => a.moves - b.moves)
    .slice(0, MAX_HIGHSCORES);
}

function createPieces(color: PlayerColor): [Piece, Piece, Piece, Piece] {
  return Array.from({ length: PIECES_PER_PLAYER }, (_, i) => ({
    id: `${color}-${i}`,
    color,
    status: 'home' as const,
    position: null,
    homeStretchPos: null,
  })) as [Piece, Piece, Piece, Piece];
}

function createPlayer(color: PlayerColor, name: string): Player {
  return {
    color,
    name,
    pieces: createPieces(color),
    finishedCount: 0,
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
  consecutiveSixes: 0,
  settings: defaultSettings,
  lastCapture: null,
  highscores: [],
};

// ── Store ──

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (playerConfigs) => {
        // Sort players in clockwise board order: red → green → yellow → blue
        const clockwiseOrder: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
        const sorted = [...playerConfigs].sort(
          (a, b) => clockwiseOrder.indexOf(a.color) - clockwiseOrder.indexOf(b.color),
        );
        const players = sorted.map((p) => createPlayer(p.color, p.name));
        set({
          phase: 'playing',
          players,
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
        const moves = getLegalMoves(player, value, currentState.players);
        if (moves.length === 0) {
          setTimeout(() => {
            get().skipTurn();
          }, 800);
        }
      },

      movePiece: (pieceId) => {
        const state = get();
        const { dice, players, currentPlayerIndex } = state;
        if (!dice.hasThrown || dice.value === null) return;

        const player = players[currentPlayerIndex];
        const pieceIndex = player.pieces.findIndex((p) => p.id === pieceId);
        if (pieceIndex === -1) return;

        const legalMoves = getLegalMoves(player, dice.value, players);
        const move = legalMoves.find((m) => m.pieceId === pieceId);
        if (!move) return;

        // Apply move
        const newPlayers = players.map((p, pi) => {
          if (pi !== currentPlayerIndex) {
            // Check if any of this player's pieces got captured
            if (move.capturesPieceId) {
              const newPieces = p.pieces.map((piece) =>
                piece.id === move.capturesPieceId
                  ? { ...piece, status: 'home' as const, position: null, homeStretchPos: null }
                  : piece,
              );
              return { ...p, pieces: newPieces as [Piece, Piece, Piece, Piece] };
            }
            return p;
          }

          const newPieces = p.pieces.map((piece, i) => {
            if (i !== pieceIndex) return piece;
            return {
              ...piece,
              status: move.newStatus,
              position: move.newPosition,
              homeStretchPos: move.newHomeStretchPos,
            };
          }) as [Piece, Piece, Piece, Piece];

          const finishedCount = newPieces.filter(
            (piece) => piece.status === 'finished',
          ).length;

          return { ...p, pieces: newPieces, finishedCount };
        });

        // Check for winner
        const currentPlayer = newPlayers[currentPlayerIndex];
        const isWinner = currentPlayer.finishedCount === PIECES_PER_PLAYER;

        // Build capture event if applicable
        const captureEvent = move.capturesPieceId && move.newPosition !== null
          ? {
              attackerColor: player.color,
              victimColor: move.capturesPieceId.split('-')[0] as PlayerColor,
              boardPosition: move.newPosition,
              timestamp: Date.now(),
            }
          : null;

        // Record highscore if winner
        const newHighscores = isWinner
          ? addHighscore(get().highscores, {
              playerName: currentPlayer.name,
              playerColor: currentPlayer.color,
              moves: state.turnCount,
              date: new Date().toISOString(),
            })
          : get().highscores;

        set({
          players: newPlayers,
          dice: { ...dice, hasThrown: false },
          winner: isWinner ? currentPlayer.color : null,
          phase: isWinner ? 'finished' : 'playing',
          lastCapture: captureEvent,
          highscores: newHighscores,
        });

        // After moving: if rolled a 6 (and no penalty), same player goes again
        if (!isWinner && dice.value !== 6) {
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
        const { settings, highscores } = get();
        set({ ...initialState, settings, highscores });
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
          })) as [Piece, Piece, Piece, Piece];
          return { ...p, pieces: newPieces, finishedCount: 4 };
        });
        set({
          players: newPlayers,
          winner: player.color,
          phase: 'finished',
        });
      },
    }),
    {
      name: 'ludo-game-state',
    },
  ),
);
