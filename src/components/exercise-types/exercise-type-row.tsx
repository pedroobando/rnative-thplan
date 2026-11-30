import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

import type { ExerciseType } from '@/core/actions';

export type ExerciseTypeRowProps = {
  /** Tipo de ejercicio del catálogo. */
  item: ExerciseType;
  /** Callback al pulsar "Editar". */
  onEdit: (item: ExerciseType) => void;
  /** Callback al pulsar "Eliminar". */
  onDelete: (item: ExerciseType) => void;
  /** Desactiva los botones (p. ej. mientras se guarda otra operación). */
  disabled?: boolean;
};

/**
 * Fila del catálogo de tipos de ejercicio: nombre, si incluye descanso y la
 * plantilla de presentación (si la tiene).
 *
 * Los botones son iconos con etiqueta oculta: en móvil se leen mejor que
 * dos botones de texto en una fila estrecha.
 */
export const ExerciseTypeRow = ({
  item,
  onEdit,
  onDelete,
  disabled = false,
}: ExerciseTypeRowProps) => {
  const border = useThemeColor(undefined, 'border');
  const text = useThemeColor(undefined, 'text');
  const danger = useThemeColor(undefined, 'danger');

  return (
    <ThemedView style={[styles.card, { borderColor: border }]}>
      <View style={styles.info}>
        <ThemedText type="semiBold">{item.name}</ThemedText>

        {item.hasBreak ? (
          <View style={styles.badges}>
            <ThemedView style={[styles.badge, { borderColor: border }]}>
              <Ionicons
                name="pause-outline"
                size={12}
                color={text}
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <ThemedText type="small">Incluye descanso</ThemedText>
            </ThemedView>
          </View>
        ) : null}

        {item.displayTemplate ? (
          <ThemedText type="small" style={styles.template}>
            {item.displayTemplate}
          </ThemedText>
        ) : null}
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onEdit(item)}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${item.name}`}
          hitSlop={8}
          className={disabled ? 'opacity-40' : 'opacity-100'}>
          <Ionicons name="create-outline" size={20} color={text} />
        </Pressable>

        <Pressable
          onPress={() => onDelete(item)}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Eliminar ${item.name}`}
          hitSlop={8}
          className={disabled ? 'opacity-40' : 'opacity-100'}>
          <Ionicons name="trash-outline" size={20} color={danger} />
        </Pressable>
      </View>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  template: {
    opacity: 0.7,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
});
