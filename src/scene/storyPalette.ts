import type { Theme } from '@/hooks/useTheme';

export interface StoryPalette {
  background: string;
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
  highlight: string;
  warm: string;
  cardFace: string;
  cardTrim: string;
  particlePrimary: string;
  particleSecondary: string;
  particleHighlight: string;
  ambientLight: string;
  keyLight: string;
  fillLight: string;
}

export const STORY_PALETTES: Record<Theme, StoryPalette> = {
  light: {
    background: '#fafbff',
    tileValid: '#ffffff',
    tileAlt: '#d8e2ff',
    tileBad: '#c7361a',
    gateGlass: '#1f4fe0',
    gateFrame: '#12141c',
    shelf: '#4a4f5e',
    boxBody: '#ffffff',
    boxAccent: '#1f4fe0',
    barBase: '#c8d6ff',
    barAccent: '#1f4fe0',
    accent: '#1f4fe0',
    highlight: '#c7361a',
    warm: '#f5b700',
    cardFace: '#ffffff',
    cardTrim: '#f5b700',
    particlePrimary: '#1f4fe0',
    particleSecondary: '#f5b700',
    particleHighlight: '#c7361a',
    ambientLight: '#ffffff',
    keyLight: '#ffffff',
    fillLight: '#dce6ff',
  },
  dark: {
    background: '#0a0b10',
    tileValid: '#202433',
    tileAlt: '#2d3b66',
    tileBad: '#ff7a55',
    gateGlass: '#7aa5ff',
    gateFrame: '#eceef4',
    shelf: '#a9afbf',
    boxBody: '#1e2230',
    boxAccent: '#7aa5ff',
    barBase: '#2d3b66',
    barAccent: '#7aa5ff',
    accent: '#7aa5ff',
    highlight: '#ff7a55',
    warm: '#ffd23f',
    cardFace: '#14161f',
    cardTrim: '#ffd23f',
    particlePrimary: '#7aa5ff',
    particleSecondary: '#ffd23f',
    particleHighlight: '#ff7a55',
    ambientLight: '#68718a',
    keyLight: '#ffffff',
    fillLight: '#5a78bd',
  },
};
