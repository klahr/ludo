import type { Language } from '../types/game';

export interface TranslationStrings {
  // Setup screen
  gameTitle: string;
  selectPlayers: string;
  playerName: string;
  startGame: string;
  addPlayer: string;
  removePlayer: string;
  humanPlayer: string;
  pawnsPerPlayer: string;
  quickStart: string;
  modeClassic: string;
  modeDuel: string;

  // Game
  rollDice: string;
  dragDiceToRoll: string;
  yourTurn: string;
  skipTurn: string;
  noMoves: string;
  rollSixToStart: string;
  consecutiveSixesPenalty: string;
  playerWins: string;
  newGame: string;
  pieces: string;
  finished: string;

  // Menu
  menu: string;
  settings: string;
  about: string;
  resetGame: string;
  resetConfirm: string;
  language: string;
  theme: string;
  sound: string;
  animations: string;
  on: string;
  off: string;

  fullscreen: string;
  exitFullscreen: string;

  // Themes
  themeClassic: string;
  themeDark: string;
  themeNeon: string;
  themeSpace: string;
  themeUnicorn: string;

  bestWins: string;

  // About
  aboutTitle: string;
  aboutRules: string;

  // Colors
  red: string;
  blue: string;
  green: string;
  yellow: string;
}

const en: TranslationStrings = {
  gameTitle: 'Ludo',
  selectPlayers: 'Select Players',
  playerName: 'Player Name',
  startGame: 'Start Game',
  addPlayer: 'Add Player',
  removePlayer: 'Remove',
  humanPlayer: 'Human',
  pawnsPerPlayer: 'Pawns',
  quickStart: 'Quick Start',
  modeClassic: 'Classic',
  modeDuel: 'Duel',

  rollDice: 'Roll Dice',
  dragDiceToRoll: 'Drag & release dice to roll',
  yourTurn: "'s turn",
  skipTurn: 'Skip Turn',
  noMoves: 'No possible moves',
  rollSixToStart: 'Roll a 6 to move a piece out',
  consecutiveSixesPenalty: 'Three 6s in a row! Turn lost.',
  playerWins: 'wins!',
  newGame: 'New Game',
  pieces: 'Pieces',
  finished: 'Finished',

  menu: 'Menu',
  settings: 'Settings',
  about: 'About',
  resetGame: 'Main Menu',
  resetConfirm: 'Are you sure? All progress will be lost.',
  language: 'Language',
  theme: 'Theme',
  sound: 'Sound',
  animations: 'Animations',
  on: 'On',
  off: 'Off',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit Fullscreen',
  bestWins: 'Best Wins',

  themeClassic: 'Classic',
  themeDark: 'Dark',
  themeNeon: 'Neon',
  themeSpace: 'Space',
  themeUnicorn: 'Unicorn',

  aboutTitle: 'About Ludo',
  aboutRules:
    'Ludo is a strategy board game for 2-4 players. Roll a 6 to move a piece from home onto the board. Race your pieces around the board and into your home column. The first player to get all 4 pieces home wins!',

  red: 'Red',
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
};

const sv: TranslationStrings = {
  gameTitle: 'Fia',
  selectPlayers: 'Välj spelare',
  playerName: 'Spelarnamn',
  startGame: 'Starta spel',
  addPlayer: 'Lägg till spelare',
  removePlayer: 'Ta bort',
  humanPlayer: 'Människa',
  pawnsPerPlayer: 'Pjäser',
  quickStart: 'Snabbstart',
  modeClassic: 'Klassisk',
  modeDuel: 'Duell',

  rollDice: 'Slå tärning',
  dragDiceToRoll: 'Dra och släpp tärningen för att slå',
  yourTurn: 's tur',
  skipTurn: 'Hoppa över tur',
  noMoves: 'Inga möjliga drag',
  rollSixToStart: 'Slå en 6:a för att flytta ut en pjäs',
  consecutiveSixesPenalty: 'Tre 6:or i rad! Turen förlorad.',
  playerWins: 'vinner!',
  newGame: 'Nytt spel',
  pieces: 'Pjäser',
  finished: 'Klara',

  menu: 'Meny',
  settings: 'Inställningar',
  about: 'Om',
  resetGame: 'Huvudmeny',
  resetConfirm: 'Är du säker? All progress försvinner.',
  language: 'Språk',
  theme: 'Tema',
  sound: 'Ljud',
  animations: 'Animationer',
  on: 'På',
  off: 'Av',
  fullscreen: 'Helskärm',
  exitFullscreen: 'Stäng helskärm',
  bestWins: 'Topplista',

  themeClassic: 'Klassisk',
  themeDark: 'Mörk',
  themeNeon: 'Neon',
  themeSpace: 'Rymd',
  themeUnicorn: 'Enhörning',

  aboutTitle: 'Om Fia',
  aboutRules:
    'Fia (Ludo) är ett strategiskt brädspel för 2-4 spelare. Slå en 6:a för att flytta ut en pjäs från boet. Tävla med dina pjäser runt brädet och in i din hemkolumn. Den första spelaren som får alla 4 pjäser hem vinner!',

  red: 'Röd',
  blue: 'Blå',
  green: 'Grön',
  yellow: 'Gul',
};

const es: TranslationStrings = {
  gameTitle: 'Parchís',
  selectPlayers: 'Seleccionar jugadores',
  playerName: 'Nombre del jugador',
  startGame: 'Iniciar juego',
  addPlayer: 'Añadir jugador',
  removePlayer: 'Eliminar',
  humanPlayer: 'Humano',
  pawnsPerPlayer: 'Fichas',
  quickStart: 'Inicio rápido',
  modeClassic: 'Clásico',
  modeDuel: 'Duelo',

  rollDice: 'Lanzar dado',
  dragDiceToRoll: 'Arrastra y suelta el dado para lanzar',
  yourTurn: ' — tu turno',
  skipTurn: 'Saltar turno',
  noMoves: 'No hay movimientos posibles',
  rollSixToStart: 'Saca un 6 para mover una ficha',
  consecutiveSixesPenalty: '¡Tres 6 seguidos! Turno perdido.',
  playerWins: '¡gana!',
  newGame: 'Nuevo juego',
  pieces: 'Fichas',
  finished: 'Terminado',

  menu: 'Menú',
  settings: 'Ajustes',
  about: 'Acerca de',
  resetGame: 'Menú principal',
  resetConfirm: '¿Estás seguro? Se perderá todo el progreso.',
  language: 'Idioma',
  theme: 'Tema',
  sound: 'Sonido',
  animations: 'Animaciones',
  on: 'Sí',
  off: 'No',
  fullscreen: 'Pantalla completa',
  exitFullscreen: 'Salir de pantalla completa',
  bestWins: 'Mejores victorias',

  themeClassic: 'Clásico',
  themeDark: 'Oscuro',
  themeNeon: 'Neón',
  themeSpace: 'Espacio',
  themeUnicorn: 'Unicornio',

  aboutTitle: 'Sobre Parchís',
  aboutRules:
    'El Parchís es un juego de mesa para 2-4 jugadores. Saca un 6 para mover una ficha de casa al tablero. Lleva tus fichas alrededor del tablero hasta tu columna final. ¡El primer jugador en llevar las 4 fichas a casa gana!',

  red: 'Rojo',
  blue: 'Azul',
  green: 'Verde',
  yellow: 'Amarillo',
};

const de: TranslationStrings = {
  gameTitle: 'Mensch ärgere dich nicht',
  selectPlayers: 'Spieler auswählen',
  playerName: 'Spielername',
  startGame: 'Spiel starten',
  addPlayer: 'Spieler hinzufügen',
  removePlayer: 'Entfernen',
  humanPlayer: 'Mensch',
  pawnsPerPlayer: 'Figuren',
  quickStart: 'Schnellstart',
  modeClassic: 'Klassisch',
  modeDuel: 'Duell',

  rollDice: 'Würfeln',
  dragDiceToRoll: 'Würfel ziehen und loslassen',
  yourTurn: ' ist dran',
  skipTurn: 'Zug überspringen',
  noMoves: 'Keine möglichen Züge',
  rollSixToStart: 'Würfle eine 6, um eine Figur rauszubringen',
  consecutiveSixesPenalty: 'Drei 6er hintereinander! Zug verloren.',
  playerWins: 'gewinnt!',
  newGame: 'Neues Spiel',
  pieces: 'Figuren',
  finished: 'Fertig',

  menu: 'Menü',
  settings: 'Einstellungen',
  about: 'Über',
  resetGame: 'Hauptmenü',
  resetConfirm: 'Bist du sicher? Der gesamte Fortschritt geht verloren.',
  language: 'Sprache',
  theme: 'Design',
  sound: 'Ton',
  animations: 'Animationen',
  on: 'An',
  off: 'Aus',
  fullscreen: 'Vollbild',
  exitFullscreen: 'Vollbild beenden',
  bestWins: 'Beste Siege',

  themeClassic: 'Klassisch',
  themeDark: 'Dunkel',
  themeNeon: 'Neon',
  themeSpace: 'Weltraum',
  themeUnicorn: 'Einhorn',

  aboutTitle: 'Über das Spiel',
  aboutRules:
    'Mensch ärgere dich nicht ist ein Brettspiel für 2-4 Spieler. Würfle eine 6, um eine Figur ins Spiel zu bringen. Bewege deine Figuren um das Brett in deine Zielspalte. Der erste Spieler, der alle 4 Figuren ins Ziel bringt, gewinnt!',

  red: 'Rot',
  blue: 'Blau',
  green: 'Grün',
  yellow: 'Gelb',
};

const fr: TranslationStrings = {
  gameTitle: 'Petits Chevaux',
  selectPlayers: 'Choisir les joueurs',
  playerName: 'Nom du joueur',
  startGame: 'Commencer',
  addPlayer: 'Ajouter un joueur',
  removePlayer: 'Supprimer',
  humanPlayer: 'Humain',
  pawnsPerPlayer: 'Pions',
  quickStart: 'Départ rapide',
  modeClassic: 'Classique',
  modeDuel: 'Duel',

  rollDice: 'Lancer le dé',
  dragDiceToRoll: 'Glissez et relâchez le dé pour lancer',
  yourTurn: ' — à ton tour',
  skipTurn: 'Passer le tour',
  noMoves: 'Aucun mouvement possible',
  rollSixToStart: 'Faites un 6 pour sortir un pion',
  consecutiveSixesPenalty: 'Trois 6 de suite ! Tour perdu.',
  playerWins: 'gagne !',
  newGame: 'Nouvelle partie',
  pieces: 'Pions',
  finished: 'Terminé',

  menu: 'Menu',
  settings: 'Paramètres',
  about: 'À propos',
  resetGame: 'Menu principal',
  resetConfirm: 'Êtes-vous sûr ? Toute la progression sera perdue.',
  language: 'Langue',
  theme: 'Thème',
  sound: 'Son',
  animations: 'Animations',
  on: 'Oui',
  off: 'Non',
  fullscreen: 'Plein écran',
  exitFullscreen: 'Quitter le plein écran',
  bestWins: 'Meilleures victoires',

  themeClassic: 'Classique',
  themeDark: 'Sombre',
  themeNeon: 'Néon',
  themeSpace: 'Espace',
  themeUnicorn: 'Licorne',

  aboutTitle: 'À propos des Petits Chevaux',
  aboutRules:
    'Les Petits Chevaux est un jeu de plateau pour 2-4 joueurs. Faites un 6 pour sortir un pion. Faites le tour du plateau et entrez dans votre colonne finale. Le premier joueur à ramener ses 4 pions gagne !',

  red: 'Rouge',
  blue: 'Bleu',
  green: 'Vert',
  yellow: 'Jaune',
};

export const translations: Record<Language, TranslationStrings> = {
  en,
  sv,
  es,
  de,
  fr,
};

/** Flag emoji for each language */
export const languageFlags: Record<Language, string> = {
  en: '🇬🇧',
  sv: '🇸🇪',
  es: '🇪🇸',
  de: '🇩🇪',
  fr: '🇫🇷',
};

/** Display name in its own language */
export const languageNames: Record<Language, string> = {
  en: 'English',
  sv: 'Svenska',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
};
