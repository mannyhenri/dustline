// The palette of the style guide. Three flat tones per surface, banded skies, printed-paper interface.

export const INK = '#2b1b12';
export const INK_SOFT = '#4a3324';
export const PAPER = '#f4e4c1';
export const PAPER_LIGHT = '#faeed3';
export const PAPER_DARK = '#e2cc9f';
export const PAPER_EDGE = '#c9ad7c';
/** Player attention only: objectives, things to use, the active button. */
export const TURQUOISE = '#2ba79c';
export const TURQUOISE_LIGHT = '#5fd0c2';
export const TURQUOISE_PALE = '#8fd9cd';
/** Danger only. */
export const RED = '#b23a26';
export const GOOD = '#6f9a55';
export const TELEGRAM = '#edd27a';

export interface SkyPalette {
  /** Sky bands from the top of the screen down. */
  sky: string[];
  cloudLit: string;
  cloudShade: string;
  /** Far to near depth bands for distant land. */
  distant: string[];
  rockLit: string;
  rockSide: string;
  rockShadow: string;
  rockStripe: string;
  ground: string;
  groundLit: string;
  groundShade: string;
  shadow: string;
  trail: string;
  water: string;
  waterLit: string;
  tree: string;
  treeLit: string;
}

export const EVENING: SkyPalette = {
  sky: ['#cc5335', '#dd6a32', '#ec8136', '#f5a13c', '#f9bd4c', '#fbd070'],
  cloudLit: '#fbe9c4',
  cloudShade: '#7d6184',
  distant: ['#9a96c9', '#7f78b4', '#6a5f97', '#5b4a78'],
  rockLit: '#f08a4e',
  rockSide: '#d9603c',
  rockShadow: '#9b4a4d',
  rockStripe: '#f6d7a8',
  ground: '#eeb23c',
  groundLit: '#f7cc58',
  groundShade: '#c98a2c',
  shadow: '#6e4d5c',
  trail: '#e39a5a',
  water: '#6f9cc4',
  waterLit: '#cfe3ea',
  tree: '#2f4638',
  treeLit: '#55744d',
};

export const NOON: SkyPalette = {
  ...EVENING,
  sky: ['#5fa3cf', '#79b6d8', '#97c8e0', '#b5d8e6', '#d0e6e8', '#e6efe2'],
  cloudLit: '#ffffff',
  cloudShade: '#b9c8dc',
  distant: ['#a9bcd6', '#8ea6c6', '#7b90b2', '#6b7c9c'],
  rockLit: '#e9a46a',
  rockSide: '#cc7a4c',
  rockShadow: '#8f5a4c',
  ground: '#e6c26a',
  groundLit: '#f3d98c',
  groundShade: '#c09a48',
  shadow: '#7a6a62',
  trail: '#dcae78',
};

export const NIGHT: SkyPalette = {
  sky: ['#141a3a', '#1a2450', '#213064', '#2a3f78', '#34508a', '#41609a'],
  cloudLit: '#5a6fa6',
  cloudShade: '#27335e',
  distant: ['#33477e', '#2a3a6c', '#222e5a', '#1b2448'],
  rockLit: '#3d4f86',
  rockSide: '#2c3a6a',
  rockShadow: '#1c2548',
  rockStripe: '#56689c',
  ground: '#27386a',
  groundLit: '#344880',
  groundShade: '#1c284e',
  shadow: '#121936',
  trail: '#3a4a7c',
  water: '#3a5a98',
  waterLit: '#8fb0d8',
  tree: '#121a34',
  treeLit: '#1e2a4c',
};

export const DAWN: SkyPalette = {
  ...EVENING,
  sky: ['#6f7fb8', '#9c8fc0', '#d49ab0', '#f2ae94', '#f8c98c', '#fbe0a8'],
  cloudLit: '#fde6cf',
  cloudShade: '#a58ab0',
};

export const DUSK: SkyPalette = {
  ...EVENING,
  sky: ['#3a2f66', '#5a3a78', '#8a4678', '#b8506a', '#dc6a52', '#f09048'],
  cloudLit: '#e88a6a',
  cloudShade: '#4a3668',
  ground: '#a8683c',
  groundLit: '#c8843e',
  groundShade: '#7a4a3c',
};

export const STORM: SkyPalette = {
  ...EVENING,
  sky: ['#2c3442', '#39424f', '#48525c', '#5a6468', '#6e7672', '#868a7c'],
  cloudLit: '#7a8288',
  cloudShade: '#2a303c',
  distant: ['#5c6670', '#4c5660', '#3e4852', '#323a44'],
  ground: '#8a7a4c',
  groundLit: '#a8965a',
  groundShade: '#5e5438',
  shadow: '#2e2c30',
  trail: '#7a6648',
};
