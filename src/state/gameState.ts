import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GameState,
  GameActions,
  Player,
  Piece,
  PlayerColor,
  GameSettings,
} from '../types/game';
import { PIECES_PER_PLAYER, MAX_CONSECUTIVE_SIXES } from '../constants/board';
import { getLegalMoves } from './moves';

// ── Helpers ──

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
};

// ── Store ──

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (playerConfigs) => {
        const players = playerConfigs.map((p) => createPlayer(p.color, p.name));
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
        const value = Math.floor(Math.random() * 6) + 1;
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

        set({
          players: newPlayers,
          dice: { ...dice, hasThrown: false },
          winner: isWinner ? currentPlayer.color : null,
          phase: isWinner ? 'finished' : 'playing',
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
        const { settings } = get();
        set({ ...initialState, settings });
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },
    }),
    {
      name: 'ludo-game-state',
    },
  ),
);
