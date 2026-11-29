import { StyleSheet, View, type ViewProps } from 'react-native';

import { ThemedText } from '@/components/themed/themed-text';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type MenuSectionProps = ViewProps & {
  /** Título de la sección, p. ej. "Mi entrenamiento". */
  title: string;
  /** Texto explicativo bajo el título. Opcional. */
  subtitle?: string;
};

/**
 * Agrupa filas de `MenuItem` bajo un título y un subtítulo opcional.
 * Dibuja una línea separadora por encima para delimitar cada bloque.
 */
export const MenuSection = ({ title, subtitle, children, style, ...rest }: MenuSectionProps) => {
  const border = useThemeColor(undefined, 'border');

  return (
    <View style={[styles.section, { borderTopColor: border }, style]} {...rest}>
      <View style={styles.header}>
        <ThemedText type="semiBold">{title}</ThemedText>
        {subtitle ? (
          <ThemedText type="small" style={styles.subtitle}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      <View style={styles.items}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    gap: 12,
    paddingTop: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  header: {
    gap: 2,
  },
  subtitle: {
    opacity: 0.65,
  },
  items: {
    gap: 4,
  },
});
