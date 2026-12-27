import type { Theme } from '@/hooks/useTheme';

export interface StoryPalette {
  background: string;
  fog: string;
  tileValid: string;
  tileAlt: string;
  tileBad: string;
  gateGlass: string;
  gateFrame: string;
  shelf: string;
  boxBody: string;
  boxAccent: string;
  barBase: string;
  barAccent: string;
  accent: string;
  warm: string;
  cardFace: string;
  cardTrim: string;
  particle: string;
  ambientLight: string;
  keyLight: string;
  fillLight: string;
}

export const STORY_PALETTES: Record<Theme, StoryPalette> = {
  light: {
    background: '#e6ebf2',
    fog: '#e6ebf2',
    tileValid: '#f3f6fb',
    tileAlt: '#d4dceb',
    tileBad: '#8a95a8',
    gateGlass: '#dce8ff',
    gateFrame: '#5f7390',
    shelf: '#cbd5e4',
    boxBody: '#eef2f7',
    boxAccent: '#b8c9e5',
    barBase: '#c7d2e4',
    barAccent: '#2457e6',
    accent: '#2457e6',
    warm: '#f2a31b',
    cardFace: '#f5f8fc',
    cardTrim: '#2457e6',
    particle: '#647996',
    ambientLight: '#e8eef7',
    keyLight: '#fff8ec',
    fillLight: '#c8d8f5',
  },
  dark: {
    background: '#0f1a2e',
    fog: '#0f1a2e',
    tileValid: '#1e3050',
    tileAlt: '#263b61',
    tileBad: '#46546c',
    gateGlass: '#7ea2ff',
    gateFrame: '#587199',
    shelf: '#182844',
    boxBody: '#1e3152',
    boxAccent: '#2e4774',
    barBase: '#273c63',
    barAccent: '#7ea2ff',
    accent: '#7ea2ff',
    warm: '#ffb93d',
    cardFace: '#162540',
    cardTrim: '#7ea2ff',
    particle: '#7d94b8',
    ambientLight: '#3c527a',
    keyLight: '#eaf0ff',
    fillLight: '#4e6fa8',
  },
};
