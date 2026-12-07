import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1C1915',
    background: '#F3EEE6',
    backgroundElement: '#FFFCF8',
    backgroundSelected: '#F6E4D8',
    textSecondary: '#6E675F',
    accent: '#C4522A',
    accentMuted: '#F8E6DE',
    onAccent: '#FFF8F4',
    line: '#E6DDD2',
    price: '#1E4A38',
    danger: '#9B2C2C',
  },
  dark: {
    text: '#F6F1E8',
    background: '#12110F',
    backgroundElement: '#1C1A17',
    backgroundSelected: '#3A2A24',
    textSecondary: '#B7AFA4',
    accent: '#E38A68',
    accentMuted: '#3A2A24',
    onAccent: '#1C1915',
    line: '#2E2A25',
    price: '#8FCBB0',
    danger: '#F0A8A8',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const MaxContentWidth = 520;
