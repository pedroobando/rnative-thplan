import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type ExerciseTypeListStateProps = {
  /** Motivo del estado: 'loading' | 'empty' | 'error'. */
  variant: 'loading' | 'empty' | 'error';
  /** Mensaje real del error (solo para el estado de error). */
  error?: string | null;
  /** Callback para reintentar la carga (solo para el estado de error). */
  onRetry?: () => void;
};

/**
 * Estados de la lista del catálogo: cargando, vacía o con error.
 *
 * Se delega en un componente para que la pantalla solo tenga que elegir el
 * estado con un ternario, igual que hace la pantalla de semanas.
 */
export const ExerciseTypeListState = ({
  variant,
  error,
  onRetry,
}: ExerciseTypeListStateProps) => {
  const primary = useThemeColor(undefined, 'primary');
  const danger = useThemeColor(undefined, 'danger');

  if (variant === 'loading') {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator color={primary} />
        <ThemedText type="small" style={styles.message}>
          Cargando catálogo…
        </ThemedText>
      </ThemedView>
    );
  }

  if (variant === 'error') {
    return (
      <ThemedView style={styles.container}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={danger}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <ThemedText type="semiBold" style={styles.title}>
          No se pudo cargar el catálogo
        </ThemedText>
        <ThemedText type="small" style={styles.message}>
          {error ?? 'Error desconocido.'}
        </ThemedText>
        {onRetry ? (
          <ThemedPress
            type="primary"
            onPress={onRetry}
            accessibilityLabel="Reintentar"
            style={styles.retry}>
            <ThemedText>Reintentar</ThemedText>
          </ThemedPress>
        ) : null}
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Ionicons
        name="barbell-outline"
        size={48}
        color={primary}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <ThemedText type="semiBold" style={styles.title}>
        Todavía no hay tipos de ejercicio
      </ThemedText>
      <ThemedText type="small" style={styles.message}>
        Crea el primero para poder construir tu plan de entrenamiento.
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
  title: { textAlign: 'center' },
  message: { textAlign: 'center', opacity: 0.8 },
  retry: { minHeight: 44, marginTop: 6, paddingHorizontal: 24 },
});
