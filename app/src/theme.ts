import { useColorScheme } from 'react-native';

// Same raspberry palette as the web app, light and dark.
const light = {
  bg: '#fff0f5',
  surface: '#ffffff',
  ink: '#3a1d2b',
  muted: '#8a6272',
  line: '#f3d3df',
  accent: '#e0457b',
  noBg: '#f9d2df',
  noFg: '#7a2848',
  chip: '#fbe1ea',
  onAccent: '#ffffff',
};
export type Colors = typeof light;
const dark: Colors = {
  bg: '#22141b',
  surface: '#2e1b25',
  ink: '#fbe9f0',
  muted: '#c79aac',
  line: '#4a2c3a',
  accent: '#ff6fa0',
  noBg: '#4a2a39',
  noFg: '#ffd3e2',
  chip: '#3a2330',
  onAccent: '#ffffff',
};

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const shadow = {
  shadowColor: '#781e46',
  shadowOpacity: 0.12,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};
