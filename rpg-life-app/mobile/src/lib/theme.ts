import { DarkTheme } from '@react-navigation/native';

export const colors = {
  bg: '#0B1020',
  card: '#141A2E',
  cardElev: '#1B2340',
  border: '#1F2A4A',
  text: '#E6ECF5',
  subtext: '#8C97B5',
  accent: '#5EE3FF',
  xp: '#F4C430',
  good: '#5DB840',
  bad: '#E5484D',
  stat: {
    HEALTH: '#5DB840',
    INTELLIGENCE: '#5EE3FF',
    DISCIPLINE: '#F4C430',
    SOCIAL: '#C77DFF',
  },
} as const;

export const theme = {
  colors,
  navigation: {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  },
};

export const spacing = (n: number) => n * 4;
