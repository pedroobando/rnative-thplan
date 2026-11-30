import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type PlanTabPlaceholderProps = {
  /** Texto de la pestaña: de qué entidad es y qué operaciones van a vivir ahí. */
  description: string;
  /** Qué falta para poder usar la pestaña. */
  hint: string;
};

/**
 * Estado provisional de una pestaña de la gestión del plan que todavía no
 * tiene su contenido (días y bloques).
 *
 * Es presentacional: solo pinta el texto y el icono.
 */
export const PlanTabPlaceholder = ({ description, hint }: PlanTabPlaceholderProps) => {
  const primary = useThemeColor(undefined, 'primary');

  return (
    <ThemedView style={styles.container}>
      <Ionicons
        name="construct-outline"
        size={44}
        color={primary}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <ThemedText type="semiBold" style={styles.title}>
        {description}
      </ThemedText>
      <ThemedText type="small" style={styles.hint}>
        {hint}
      </ThemedText>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  title: {
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
    opacity: 0.8,
  },
});
