'use client';

import { MostPlayedGame, Stats } from '@/stats/types';
import { getMonthName } from '@/utils/getMonthName';
import { drawImageFromDataUrl } from '@/utils/drawImageFromDataUrl';
import { loadFont } from '@/utils/loadFont';
import { CropMode, CropSettings } from '@/components/CropSelector';

const CANVAS_WIDTH = 1600;
const PADDING = 100;
const BOX_ART_SIZE = 267;
const GAMES_PER_ROW = 5;
const MAX_ROW_WIDTH = CANVAS_WIDTH - 2 * PADDING;
const GAME_SPACING_X =
  (MAX_ROW_WIDTH - GAMES_PER_ROW * BOX_ART_SIZE) / (GAMES_PER_ROW - 1);
const GRID_START_Y = 910;
const GRID_SPACING_Y = 60;
const GAME_SPACING_Y = BOX_ART_SIZE + GRID_SPACING_Y;

interface GenerateImageParams {
  stats: Stats;
  username: string;
  year: string;
  month?: string;
  sortBy: string;
  cropSettings?: CropSettings;
  gamesToShow: number;
  showHours: boolean;
  showPlayers: boolean;
}

export const generateImage = async ({
  stats,
  username,
  year,
  month,
  sortBy,
  cropSettings = {},
  gamesToShow,
  showHours,
  showPlayers,
}: GenerateImageParams) => {
  const canvas = document.createElement('canvas');

  const numGames = Math.min(stats.mostPlayedGames.length, gamesToShow);

  const rows = Math.ceil(numGames / GAMES_PER_ROW);
  const fullRows = Math.max(0, Math.floor(numGames / GAMES_PER_ROW) - 1);

  const remainingGameCount = numGames - fullRows * GAMES_PER_ROW;
  const penultimateRowCount =
    remainingGameCount === GAMES_PER_ROW
      ? 0
      : Math.ceil(remainingGameCount / 2);
  const finalRowCount = remainingGameCount - penultimateRowCount;

  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_WIDTH + (rows - 2) * GAME_SPACING_Y + GRID_SPACING_Y;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Failed to get canvas context');
    return '';
  }

  await loadFont();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, '#e7504b');
  gradient.addColorStop(0.2, '#ed9456');
  gradient.addColorStop(0.4, '#e4c15c');
  gradient.addColorStop(0.6, '#6bb58b');
  gradient.addColorStop(0.8, '#6897df');
  gradient.addColorStop(1, '#8b73ed');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'black';
  ctx.globalAlpha = 0.5;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'white';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  ctx.font = '80px Atkinson Hyperlegible';
  ctx.fillText(`${username}'s`, 100, 100);

  if (!!month) {
    ctx.font = '80px Atkinson Hyperlegible';
    ctx.fillText('Month in board games', 100, 240);
    ctx.fillText(`${getMonthName(month)} ${year}`, 100, 340);
  } else {
    ctx.font = '120px Atkinson Hyperlegible';
    ctx.fillText('Year in board', 100, 190);
    ctx.fillText(`games ${year}`, 100, 310);
  }

  ctx.textAlign = 'center';

  const playsText = stats.plays === 1 ? 'play' : 'plays';

  ctx.font = '320px Atkinson Hyperlegible';
  const { width: countWidth } = ctx.measureText(stats.plays.toString());
  ctx.font = '65px Atkinson Hyperlegible';
  const { width: textWidth } = ctx.measureText(playsText);

  const midpoint = canvas.width - 100 - Math.max(textWidth, countWidth) / 2;

  ctx.font = '320px Atkinson Hyperlegible';
  ctx.fillText(stats.plays.toString(), midpoint, 65);
  ctx.font = '65px Atkinson Hyperlegible';
  ctx.fillText(playsText, midpoint, 350);

  drawStats(ctx, stats, showHours, showPlayers);

  ctx.font = '50px Atkinson Hyperlegible';
  ctx.fillText('Most played games', canvas.width / 2, 830);

  ctx.font = '36px Atkinson Hyperlegible';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const showPlays = sortBy === 'plays';

  for (let i = 0; i < fullRows; i++) {
    const games = stats.mostPlayedGames.slice(
      i * GAMES_PER_ROW,
      (i + 1) * GAMES_PER_ROW,
    );

    await drawRow(ctx, games, i, showPlays, cropSettings);
  }
  if (penultimateRowCount > 0) {
    const penultimateRowGames = stats.mostPlayedGames.slice(
      numGames - remainingGameCount,
      numGames - remainingGameCount + penultimateRowCount,
    );
    await drawRow(ctx, penultimateRowGames, fullRows, showPlays, cropSettings);
  }

  const finalRowGames = stats.mostPlayedGames.slice(
    numGames - finalRowCount,
    numGames,
  );
  await drawRow(ctx, finalRowGames, rows - 1, showPlays, cropSettings);

  ctx.font = '28px Atkinson Hyperlegible';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = 'white';
  ctx.globalAlpha = 0.4;
  ctx.fillText(
    'Generated using yibg.boardgametools.app',
    10,
    canvas.height - 10,
  );
  ctx.globalAlpha = 1;

  const imageData = canvas.toDataURL('image/png');
  return imageData;
};

const drawStats = (
  ctx: CanvasRenderingContext2D,
  stats: Stats,
  showHours: boolean,
  showPlayers: boolean,
) => {
  const hours = Math.round(stats.minutesSpent / 60);

  const gamesName = stats.gamesPlayed === 1 ? 'game' : 'games';
  const newGamesName = stats.newGames === 1 ? 'new game' : 'new games';
  const daysName = stats.daysPlayed === 1 ? 'day played' : 'days played';
  const hoursName = hours === 1 ? 'hour' : 'hours';
  const playersName = stats.players === 1 ? 'other player' : 'other players';

  const statsToShow = {
    [gamesName]: stats.gamesPlayed,
    [newGamesName]: stats.newGames,
    [daysName]: stats.daysPlayed,
    [hoursName]: showHours ? hours : undefined,
    [playersName]: showPlayers ? stats.players : undefined,
  };
  const statsCount = Object.values(statsToShow).filter(
    (stat) => stat !== undefined,
  ).length;

  const width = statsCount * BOX_ART_SIZE + (statsCount - 1) * GAME_SPACING_X;
  const startX = 100 + (MAX_ROW_WIDTH - width) / 2;

  ctx.textAlign = 'center';
  ctx.fillStyle = 'white';

  Object.entries(statsToShow)
    .filter(([, value]) => value !== undefined)
    .forEach(([name, value], i) => {
      const x = startX + i * BOX_ART_SIZE + i * GAME_SPACING_X;

      ctx.globalAlpha = 0.2;
      ctx.fillRect(x, 475, BOX_ART_SIZE, BOX_ART_SIZE);
      ctx.globalAlpha = 1;

      const textX = x + BOX_ART_SIZE / 2;

      ctx.font = '140px Atkinson Hyperlegible';
      ctx.fillText(value?.toString() || '', textX, 518);

      ctx.font = '40px Atkinson Hyperlegible';
      ctx.fillText(name, textX, 658);
    });
};

const drawRow = async (
  ctx: CanvasRenderingContext2D,
  games: MostPlayedGame[],
  rowIndex: number,
  showPlays: boolean,
  cropSettings: CropSettings,
) => {
  const count = games.length;
  const width = count * BOX_ART_SIZE + Math.max(0, count - 1) * GAME_SPACING_X;
  const startX = 100 + (MAX_ROW_WIDTH - width) / 2;

  for (let i = 0; i < count; i++) {
    const game = games[i];
    const cropMode = cropSettings[game.id];
    const x = startX + i * BOX_ART_SIZE + i * GAME_SPACING_X;
    const y = GRID_START_Y + rowIndex * GAME_SPACING_Y;
    await drawMostPlayed(ctx, game, x, y, showPlays, cropMode);
  }
};

const drawMostPlayed = async (
  ctx: CanvasRenderingContext2D,
  game: MostPlayedGame,
  x: number,
  y: number,
  showPlays: boolean,
  cropMode: CropMode,
) => {
  ctx.font = '36px Atkinson Hyperlegible';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  ctx.fillStyle = 'white';
  ctx.globalAlpha = 0.2;
  ctx.fillRect(x, y, BOX_ART_SIZE, BOX_ART_SIZE);
  ctx.globalAlpha = 1;

  if (game.image) {
    await drawImageFromDataUrl(ctx, game.image, x, y, BOX_ART_SIZE, cropMode);
  }

  const hours = Math.round(game.minutesPlayed / 60);
  const amount = showPlays
    ? `${game.plays} ${game.plays === 1 ? 'play' : 'plays'}`
    : `${hours} ${hours === 1 ? 'hour' : 'hours'}`;

  const textOffset = game.isNew ? 40 : 0;

  const textX = x - textOffset + BOX_ART_SIZE / 2;
  const { width: textWidth } = ctx.measureText(amount);

  const textBackgroundX = textX - textWidth / 2 - 16;
  const textBackgroundWidth = textWidth + 32;

  const newBackgroundX = textBackgroundX + textBackgroundWidth + 10;

  ctx.fillStyle = '#eeeeee';
  ctx.shadowColor = 'black';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.roundRect(
    textBackgroundX,
    y + BOX_ART_SIZE - 32,
    textBackgroundWidth,
    58,
    10,
  );
  ctx.fill();

  if (game.isNew) {
    ctx.beginPath();
    ctx.roundRect(newBackgroundX, y + BOX_ART_SIZE - 32, 60, 58, 10);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'black';
  ctx.fillText(amount, textX, y + BOX_ART_SIZE);

  if (game.isNew) {
    ctx.font = '24px Atkinson Hyperlegible';
    ctx.fillText('NEW', newBackgroundX + 30, y + BOX_ART_SIZE);
  }
};
