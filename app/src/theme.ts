import { useColorScheme } from 'react-native';

// White surfaces on a soft neutral background, pink as the only accent.
const light = {
  bg: '#F5F5F7',
  surface: '#FFFFFF',
  ink: '#1B1B1F',
  muted: '#6E6E78',
  line: '#E7E7EC',
  accent: '#E5407A',
  onAccent: '#FFFFFF',
  soft: '#FDECF2', // pink tint behind icons and selected rows
  chip: '#F0F0F3', // neutral fill for inputs, unselected chips, segmented controls
  noBg: '#F0F0F3',
  noFg: '#4A4A52', // "Не знаю"
  danger: '#D33A2C',
  dangerBg: '#FDEEEC',
  ok: '#1E9A57', // correct answers and "Знаю": always green, never pink
  okBg: '#E7F6ED',
};
export type Colors = typeof light;
const dark: Colors = {
  bg: '#0E0E11',
  surface: '#1A1A1F',
  ink: '#F5F5F7',
  muted: '#9D9DA8',
  line: '#2B2B32',
  accent: '#FF5A92',
  onAccent: '#FFFFFF',
  soft: '#3A1A28',
  chip: '#26262C',
  noBg: '#26262C',
  noFg: '#D8D8DE',
  danger: '#FF7A6E',
  dangerBg: '#3A1D1B',
  ok: '#4CCB85',
  okBg: '#173322',
};

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const shadow = {
  shadowColor: '#14141E',
  shadowOpacity: 0.06,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

export const radius = { card: 18, control: 14, pill: 999 };
