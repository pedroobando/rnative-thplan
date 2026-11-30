import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useThemeColor } from '@/hooks/shared/use-theme-color';
import { formatFullDate } from '@/utils/format';

import type { Week } from '@/core/actions';

export type WeekListItemProps = {
  /** Semana a pintar (fila de la tabla `weeks`). */
  week: Week;
  /** Callback al editar la semana. Si no se pasa, no se pintan acciones. */
  onEdit?: (week: Week) => void;
  /** Callback al borrar la semana. Si no se pasa, no se pinta esa acción. */
  onDelete?: (week: Week) => void;
  /**
   * Callback al elegir la semana: es la semana cuyos días se editan en la
   * pestaña "Días". Si no se pasa, la tarjeta no es pulsable.
   */
  onSelect?: (week: Week) => void;
  /** true si la semana es la elegida para editar sus días. */
  selected?: boolean;
  /** true si las acciones están deshabilitadas (guardando o borrando). */
  disabled?: boolean;
};

/**
 * Tarjeta de una semana de la lista: el nombre arriba y, debajo, la fecha de
 * inicio y la de fin.
 *
 * Las acciones (editar y borrar) son opcionales: quien la usa decide si la
 * semana se puede modificar. Con `onSelect` y `selected` la tarjeta también
 * sirve para elegir la semana que se edita en la pestaña "Días".
 */
export const WeekListItem = ({
  week,
  onEdit,
  onDelete,
  onSelect,
  selected = false,
  disabled = false,
}: WeekListItemProps) => {
  const border = useThemeColor(undefined, 'border');
  const primary = useThemeColor(undefined, 'primary');
  const text = useThemeColor(undefined, 'text');

  const content = (
    <View style={styles.content}>
      <ThemedText type="semiBold">{week.name}</ThemedText>

      <View style={styles.dates}>
        <ThemedText type="small" style={styles.dateText}>
          {`Inicio: ${formatFullDate(week.startDate)}`}
        </ThemedText>
        <ThemedText type="small" style={styles.dateText}>
          {`Fin: ${formatFullDate(week.endDate)}`}
        </ThemedText>
      </View>
    </View>
  );

  return (
    <ThemedView style={[styles.card, { borderColor: selected ? primary : border }]}>
      {onSelect ? (
        <Pressable
          onPress={() => onSelect(week)}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Elegir la semana ${week.name}`}
          accessibilityHint="Es la semana cuyos días se editan en la pestaña de días"
          accessibilityState={{ selected, disabled }}
          style={styles.selectable}>
          {content}
        </Pressable>
      ) : (
        content
      )}

      {onEdit || onDelete ? (
        <View style={styles.actions}>
          {onEdit ? (
            <ThemedPress
              onPress={() => onEdit(week)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={`Editar la semana ${week.name}`}
              accessibilityHint="Abre el formulario de edición de la semana"
              accessibilityState={{ disabled }}
              hitSlop={8}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={20} color={text} />
            </ThemedPress>
          ) : null}

          {onDelete ? (
            <ThemedPress
              onPress={() => onDelete(week)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={`Eliminar la semana ${week.name}`}
              accessibilityHint="Elimina la semana y sus días"
              accessibilityState={{ disabled }}
              hitSlop={8}
              style={styles.actionButton}
            >
              <Ionicons name="trash-outline" size={20} color={text} />
            </ThemedPress>
          ) : null}
        </View>
      ) : null}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  content: {
    flex: 1,
    gap: 8,
  },
  selectable: {
    flex: 1,
  },
  dates: {
    gap: 2,
  },
  dateText: {
    opacity: 0.75,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionButton: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
});
