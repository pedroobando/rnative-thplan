import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { useThemeColor } from '@/hooks/shared/use-theme-color';
import { formatFullDate, isoToLocalDate, toLocalIsoDate } from '@/utils/format';

export type DateFieldProps = {
  /** Etiqueta del campo, mostrada encima. */
  label: string;
  /** Fecha seleccionada en ISO corto ('2026-11-09'), o null si no hay ninguna. */
  value: string | null;
  /** Callback con la nueva fecha en ISO corto. */
  onChange: (value: string) => void;
  /** Mensaje de error (viene de la capa de acciones). */
  error?: string;
  /** Texto de ayuda cuando no hay error. */
  helperText?: string;
  /** Fecha mínima seleccionable, en ISO corto. */
  minimumDate?: string | null;
  /** Fecha máxima seleccionable, en ISO corto. */
  maximumDate?: string | null;
  /** Texto cuando no hay fecha elegida. */
  placeholder?: string;
  /** true si el campo está deshabilitado. */
  disabled?: boolean;
};

/**
 * Campo de fecha con el selector nativo del sistema.
 *
 * En iOS el calendario se muestra en línea (estilo `inline`) dentro del
 * propio formulario, con un botón "Listo" para cerrarlo. En Android el
 * componente abre el diálogo del sistema y se cierra solo al elegir o
 * cancelar.
 *
 * Es presentacional: no sabe nada del dominio, solo de fechas. La fecha se
 * maneja en ISO corto ('2026-11-09') para no líos de zona horaria.
 */
export const DateField = ({
  label,
  value,
  onChange,
  error,
  helperText,
  minimumDate,
  maximumDate,
  placeholder = 'Elige una fecha',
  disabled = false,
}: DateFieldProps) => {
  const [open, setOpen] = useState(false);

  const border = useThemeColor(undefined, 'border');
  const primary = useThemeColor(undefined, 'primary');
  const text = useThemeColor(undefined, 'text');

  const date = isoToLocalDate(value) ?? new Date();
  const minDate = isoToLocalDate(minimumDate) ?? undefined;
  const maxDate = isoToLocalDate(maximumDate) ?? undefined;

  const handleChange = (selected: Date) => {
    onChange(toLocalIsoDate(selected));
  };

  const handleAndroidChange = (selected: Date) => {
    handleChange(selected);
    setOpen(false);
  };

  const labelText = value ? formatFullDate(value) : placeholder;
  const hasError = Boolean(error);
  const hint = error ?? helperText;

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">{label}</ThemedText>

      <ThemedPress
        type="default"
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${value ? labelText : 'Sin fecha'}`}
        accessibilityHint="Abre el selector de fecha"
        accessibilityState={{ disabled, expanded: open }}
        className="rounded-lg"
        style={[styles.trigger, { borderColor: hasError ? primary : border }]}>
        <ThemedText type="default" style={value ? undefined : styles.placeholder}>
          {labelText}
        </ThemedText>

        <Ionicons
          name="calendar-outline"
          size={18}
          color={text}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      </ThemedPress>

      {hint ? (
        <ThemedText
          type="small"
          themeColor={hasError ? 'danger' : undefined}
          style={hasError ? undefined : styles.helper}>
          {hint}
        </ThemedText>
      ) : null}

      {open && Platform.OS === 'ios' ? (
        <View style={styles.pickerBox}>
          <DateTimePicker
            mode="date"
            display="inline"
            value={date}
            onValueChange={(_event, selected) => handleChange(selected)}
            minimumDate={minDate}
            maximumDate={maxDate}
          />

          <ThemedPress
            type="default"
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar el selector de fecha">
            <ThemedText type="smallBold" themeColor="primary">
              Listo
            </ThemedText>
          </ThemedPress>
        </View>
      ) : null}

      {open && Platform.OS === 'android' ? (
        <DateTimePicker
          mode="date"
          display="default"
          value={date}
          onValueChange={(_event, selected) => handleAndroidChange(selected)}
          onDismiss={() => setOpen(false)}
          minimumDate={minDate}
          maximumDate={maxDate}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  trigger: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
  },
  placeholder: {
    opacity: 0.6,
  },
  helper: {
    opacity: 0.75,
  },
  pickerBox: {
    gap: 8,
    alignItems: 'flex-end',
  },
});
