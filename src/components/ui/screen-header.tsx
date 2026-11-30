import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type ScreenHeaderProps = {
  /** Título principal de la pantalla. */
  title: string;
  /** Texto secundario opcional, bajo el título. */
  subtitle?: string;
  /**
   * Acción del icono de flecha (volver).
   *
   * Opcional: si no se pasa, la cabecera se pinta sin flecha. Las pantallas
   * que viven en pestañas (y no en una pila) no tienen a dónde volver.
   */
  onBack?: () => void;
  /** Etiqueta de accesibilidad del icono de volver. */
  backLabel?: string;
  /** Elemento a la derecha del título (botón de acción, por ejemplo). */
  action?: ReactNode;
};

/**
 * Cabecera de las pantallas que se abren fuera de las pestañas: título con un
 * icono de flecha a la izquierda para volver a la pantalla anterior.
 *
 * El componente es presentacional: quién vuelve y a dónde lo decide la
 * pantalla que lo usa.
 */
export const ScreenHeader = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Volver',
  action,
}: ScreenHeaderProps) => {
  const color = useThemeColor(undefined, 'text');

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        {onBack ? (
          <ThemedPress
            onPress={onBack}
            accessibilityLabel={backLabel}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back-outline" size={22} color={color} />
          </ThemedPress>
        ) : null}

        <ThemedText type="subtitle" style={styles.title}>
          {title}
        </ThemedText>

        {action ? <View style={styles.action}>{action}</View> : null}
      </View>

      {subtitle ? (
        <ThemedText type="small" style={styles.subtitle}>
          {subtitle}
        </ThemedText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 2,
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
  },
  action: {
    marginLeft: 'auto',
  },
  backButton: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  subtitle: {
    opacity: 0.8,
  },
});
