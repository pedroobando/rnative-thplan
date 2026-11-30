import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { DayTypeBadge } from '@/components/weeks/day-type-badge';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useThemeColor } from '@/hooks/shared/use-theme-color';
import { formatDateShort, formatDayOfWeek } from '@/utils/format';

import type { PlanDay } from '@/core/actions';

export type DayListItemProps = {
  /** Día de entrenamiento a pintar. */
  day: PlanDay;
  /** Callback al editar el día. Si no se pasa, no se pintan acciones. */
  onEdit?: (day: PlanDay) => void;
  /** Callback al borrar el día. Si no se pasa, no se pinta esa acción. */
  onDelete?: (day: PlanDay) => void;
  /** true si las acciones están deshabilitadas (guardando o borrando). */
  disabled?: boolean;
};

/**
 * Tarjeta de un día de entrenamiento de la lista: el día de la semana y su
 * título arriba, y debajo la fecha, el tipo de día y el número de bloques.
 *
 * Las acciones (editar y borrar) son opcionales: quien la usa decide si el
 * día se puede modificar.
 */
export const DayListItem = ({ day, onEdit, onDelete, disabled = false }: DayListItemProps) => {
  const border = useThemeColor(undefined, 'border');
  const text = useThemeColor(undefined, 'text');

  const dayName = formatDayOfWeek(day.dayOfWeek);
  const dateLabel = day.workoutDate ? formatDateShort(day.workoutDate) : null;
  const blockCount = day.blocks.length;

  return (
    <ThemedView style={[styles.card, { borderColor: border }]}>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <ThemedText type="semiBold">{dayName}</ThemedText>
          {dateLabel ? (
            <ThemedText type="small" style={styles.date}>
              {dateLabel}
            </ThemedText>
          ) : null}
        </View>

        {day.title ? (
          <ThemedText type="small" style={styles.subtitle}>
            {day.title}
          </ThemedText>
        ) : null}

        <View style={styles.metaRow}>
          <DayTypeBadge dayType={day.dayType} />
          <ThemedText type="small" style={styles.count}>
            {`${blockCount} ${blockCount === 1 ? 'bloque' : 'bloques'}`}
          </ThemedText>
        </View>
      </View>

      {onEdit || onDelete ? (
        <View style={styles.actions}>
          {onEdit ? (
            <ThemedPress
              onPress={() => onEdit(day)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={`Editar el día ${dayName}`}
              accessibilityHint="Abre el formulario de edición del día"
              accessibilityState={{ disabled }}
              hitSlop={8}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={20} color={text} />
            </ThemedPress>
          ) : null}

          {onDelete ? (
            <ThemedPress
              onPress={() => onDelete(day)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={`Eliminar el día ${dayName}`}
              accessibilityHint="Elimina el día y sus bloques"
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
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  date: {
    opacity: 0.75,
  },
  subtitle: {
    opacity: 0.85,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  count: {
    opacity: 0.7,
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
