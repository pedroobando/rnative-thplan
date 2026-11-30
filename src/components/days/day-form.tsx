import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DateField } from '@/components/ui/date-field';
import { OptionSelector } from '@/components/ui/option-selector';
import { ThemedInput } from '@/components/themed/themed-input';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { WORKOUT_TITLE_MAX } from '@/core/actions';
import type { DayFieldErrors, DayFormValues } from '@/hooks';
import { useThemeColor } from '@/hooks/shared/use-theme-color';
import { getDayTypeLabel } from '@/utils';
import { formatDayOfWeek } from '@/utils/format';

export type DayFormProps = {
  /** true cuando el formulario está abierto. */
  visible: boolean;
  /** Modo del formulario: alta o edición. */
  mode: 'create' | 'edit';
  /** Valores actuales del formulario. */
  values: DayFormValues;
  /** Callback con los valores actualizados del formulario. */
  onChange: (values: DayFormValues) => void;
  /** Errores por campo que devuelve la capa de acciones. */
  fieldErrors?: DayFieldErrors;
  /** Error general del formulario (no ligado a un campo). */
  error?: string | null;
  /** true mientras se guarda. */
  submitting: boolean;
  /** Callback al enviar el formulario. */
  onSubmit: () => void;
  /** Callback al cancelar (cerrar el formulario). */
  onCancel: () => void;
};

/** Días de la semana: de lunes a domingo. */
const dayOfWeekOptions = [1, 2, 3, 4, 5, 6, 7].map((day) => ({
  value: String(day),
  label: formatDayOfWeek(day),
}));

/** Tipos de día admitidos por `workout_days.day_type`. */
const dayTypeOptions = (['training', 'rest', 'race'] as const).map((dayType) => ({
  value: dayType,
  label: getDayTypeLabel(dayType),
}));

/**
 * Formulario de alta/edición de un día de entrenamiento.
 *
 * Se presenta como una hoja modal (modal inferior) igual que el formulario de
 * semanas, sobre un fondo oscurecido y con el teclado desplazado para no tapar
 * los campos.
 *
 * Es presentacional: no sabe nada de la base de datos. No hay validación en
 * cliente a propósito: las reglas viven en la capa de acciones y llegan como
 * `fieldErrors`.
 */
export const DayForm = ({
  visible,
  mode,
  values,
  onChange,
  fieldErrors = {},
  error,
  submitting,
  onSubmit,
  onCancel,
}: DayFormProps) => {
  const isEdit = mode === 'edit';
  const insets = useSafeAreaInsets();
  const border = useThemeColor(undefined, 'border');
  const text = useThemeColor(undefined, 'text');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        {/* Capa que cierra la hoja al tocarla (por fuera del formulario). */}
        <Pressable
          style={styles.backdropTouchable}
          onPress={submitting ? undefined : onCancel}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoiding}
        >
          <ThemedView
            style={[styles.sheet, { borderColor: border, paddingBottom: insets.bottom + 8 }]}
            accessibilityViewIsModal
          >
            {/* Asa visual: indica que la hoja se puede cerrar arrastrando. */}
            <View style={styles.handleArea} accessible={false}>
              <View style={[styles.handle, { backgroundColor: text }]} />
            </View>

            <ThemedText type="semiBold" style={styles.title}>
              {isEdit ? 'Editar día' : 'Nuevo día'}
            </ThemedText>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <OptionSelector
                label="Día de la semana"
                options={dayOfWeekOptions}
                value={String(values.dayOfWeek)}
                onChange={(value) => onChange({ ...values, dayOfWeek: Number(value) })}
                helperText="Una sesión por día de la semana"
                error={fieldErrors.dayOfWeek}
                disabled={submitting}
              />

              <OptionSelector
                label="Tipo de día"
                options={dayTypeOptions}
                value={values.dayType}
                onChange={(value) =>
                  onChange({ ...values, dayType: value as DayFormValues['dayType'] })
                }
                error={fieldErrors.dayType}
                disabled={submitting}
              />

              <View style={styles.dateField}>
                <DateField
                  label="Fecha (opcional)"
                  value={values.workoutDate}
                  onChange={(workoutDate) => onChange({ ...values, workoutDate })}
                  placeholder="Sin fecha"
                  helperText="El día concreto del entrenamiento"
                  error={fieldErrors.workoutDate}
                  disabled={submitting}
                />

                {values.workoutDate ? (
                  <ThemedPress
                    type="default"
                    onPress={() => onChange({ ...values, workoutDate: null })}
                    disabled={submitting}
                    accessibilityRole="button"
                    accessibilityLabel="Quitar la fecha del día"
                    className="self-start"
                  >
                    <ThemedText type="smallBold" themeColor="secondary">
                      Quitar fecha
                    </ThemedText>
                  </ThemedPress>
                ) : null}
              </View>

              <ThemedInput
                label="Título (opcional)"
                value={values.title}
                onChangeText={(title) => onChange({ ...values, title })}
                placeholder="Sesión de fuerza"
                autoCapitalize="sentences"
                helperText={`Máximo ${WORKOUT_TITLE_MAX} caracteres`}
                error={fieldErrors.title}
                editable={!submitting}
              />

              {error ? (
                <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
                  {error}
                </ThemedText>
              ) : null}
            </ScrollView>

            <View style={styles.actions}>
              <ThemedPress
                type="primary"
                onPress={onSubmit}
                disabled={submitting}
                accessibilityLabel={isEdit ? 'Guardar cambios' : 'Crear día'}
                accessibilityState={{ disabled: submitting, busy: submitting }}
                className="flex-1"
              >
                <ThemedText type="semiBold">
                  {submitting ? 'Guardando…' : isEdit ? 'Guardar' : 'Crear'}
                </ThemedText>
              </ThemedPress>
            </View>

            <ThemedPress
              type="default"
              onPress={onCancel}
              disabled={submitting}
              accessibilityLabel="Cerrar el formulario"
              accessibilityRole="button"
              style={styles.close}
            >
              <ThemedText type="smallBold" themeColor="secondary">
                Cerrar
              </ThemedText>
            </ThemedPress>
          </ThemedView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    // Negro con alfa 0.45: no existe un token de overlay en el tema.
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  keyboardAvoiding: {
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
    maxHeight: '90%',
  },
  handleArea: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    opacity: 0.4,
  },
  title: {
    marginBottom: 2,
  },
  scroll: {
    flexGrow: 0,
    // Sin `flexShrink` el contenido no se encoge y la hoja puede recortarse,
    // dejando los botones inalcanzables con muchos campos.
    flexShrink: 1,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 8,
  },
  dateField: {
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  close: {
    minHeight: 44,
  },
});
