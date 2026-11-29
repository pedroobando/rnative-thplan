import { useContext } from 'react';
import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { ThemedPressColorContext } from '@/components/themed/themed-press-context';
import { Fonts, type ThemeColorToken } from '@/constants/theme';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type ThemedTextType =
  | 'default'
  | 'semiBold'
  | 'title'
  | 'small'
  | 'smallBold'
  | 'subtitle'
  | 'link'
  | 'linkPrimary'
  | 'code';

export type ThemedTextProps = TextProps & {
  type?: ThemedTextType;
  /**
   * Token de color del tema activo (light, dark, ocean, emerald, orange).
   * Por defecto: 'text' ('primary' cuando `type="linkPrimary"`).
   */
  themeColor?: ThemeColorToken;
};

export const ThemedText = ({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) => {
  const token = themeColor ?? (type === 'linkPrimary' ? 'primary' : 'text');
  const themedColor = useThemeColor(undefined, token);

  // Si el texto está dentro de un botón con fondo de color, manda el color que
  // contrasta con ese fondo (el token `text` no se lee sobre `primary`).
  const pressColor = useContext(ThemedPressColorContext);
  const color = themeColor ? themedColor : (pressColor ?? themedColor);

  return <Text style={[{ color }, styles[type], style]} {...rest} />;
};

const styles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  semiBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
