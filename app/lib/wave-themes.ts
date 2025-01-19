import { WaveTheme, WaveThemeName } from './types'

export const waveThemes: Record<WaveThemeName, WaveTheme> = {
  classic: {
    name: 'Classic',
    positive: 'rgba(34, 197, 94, 0.6)',
    negative: 'rgba(239, 68, 68, 0.6)',
  },
  'purple-dream': {
    name: 'Dream',
    positive: 'rgba(147, 51, 234, 0.5)',
    negative: 'rgba(59, 130, 246, 0.5)',
  },
  sunset: {
    name: 'Sunset',
    positive: 'rgba(251, 146, 60, 0.5)',
    negative: 'rgba(45, 212, 191, 0.5)',
  },
  ocean: {
    name: 'Ocean',
    positive: 'rgba(56, 189, 248, 0.5)',
    negative: 'rgba(236, 72, 153, 0.5)',
  },
  forest: {
    name: 'Forest',
    positive: 'rgba(34, 197, 94, 0.5)',
    negative: 'rgba(234, 179, 8, 0.5)',
  },
  midnight: {
    name: 'Midnight',
    positive: 'rgba(129, 140, 248, 0.5)',
    negative: 'rgba(236, 72, 153, 0.5)',
  },
  aurora: {
    name: 'Aurora',
    positive: 'rgba(52, 211, 153, 0.5)',
    negative: 'rgba(167, 139, 250, 0.5)',
  },
  candy: {
    name: 'Candy',
    positive: 'rgba(244, 114, 182, 0.5)',
    negative: 'rgba(168, 85, 247, 0.5)',
  },
  unicorn: {
    name: 'Unicorn',
    positive: 'rgba(255, 182, 255, 0.5)',
    negative: 'rgba(130, 220, 255, 0.5)',
  },
  bubblegum: {
    name: 'Bubblegum',
    positive: 'rgba(255, 145, 175, 0.5)',
    negative: 'rgba(130, 255, 215, 0.5)',
  },
  galaxy: {
    name: 'Galaxy',
    positive: 'rgba(111, 66, 193, 0.5)',
    negative: 'rgba(255, 99, 132, 0.5)',
  },
  neon: {
    name: 'Neon',
    positive: 'rgba(0, 255, 149, 0.5)',
    negative: 'rgba(255, 0, 230, 0.5)',
  },
  'cotton-candy': {
    name: 'Cotton',
    positive: 'rgba(255, 183, 197, 0.5)',
    negative: 'rgba(189, 178, 255, 0.5)',
  },
  lemonade: {
    name: 'Lemonade',
    positive: 'rgba(255, 236, 66, 0.5)',
    negative: 'rgba(255, 145, 66, 0.5)',
  },
  'disco-fever': {
    name: 'Disco',
    positive: 'rgba(255, 0, 128, 0.5)',
    negative: 'rgba(0, 255, 255, 0.5)',
  },
}
