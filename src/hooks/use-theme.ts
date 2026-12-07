/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useResolvedScheme } from '@/features/theme/theme-preference';

export function useTheme() {
  return Colors[useResolvedScheme()];
}
