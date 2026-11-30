import { StyleSheet, View } from 'react-native';

import { ThemedInput } from '@/components/themed/themed-input';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedSwitchRow } from '@/components/themed/themed-switch';
import { ThemedText } from '@/components/themed/themed-text';
import { DISPLAY_TEMPLATE_MAX, EXERCISE_TYPE_NAME_MAX, EXERCISE_TYPE_NAME_MIN } from '@/core/actions';
import type { ExerciseTypeFieldErrors, ExerciseTypeFormValues } from '@/hooks';

export type ExerciseTypeFormProps = {
  /** Modo del formulario: alta o edición. */
  mode: 'create' | 'edit';
  /** Valores actuales del formulario. */
  values: ExerciseTypeFormValues;
  /** Callback con los valores actualizados del formulario. */
  onChange: (values: ExerciseTypeFormValues) => void;
  /** Errores por campo que devuelve la capa de acciones. */
  fieldErrors?: ExerciseTypeFieldErrors;
  /** Error general del formulario (no ligado a un campo). */
  error?: string | null;
  /** true mientras se guarda. */
  submitting: boolean;
  /** Callback al enviar el formulario. */
  onSubmit: () => void;
  /** Callback al cancelar (cerrar el formulario). */
  onCancel: () => void;
};

/**
 * Formulario de alta/edición de un tipo de ejercicio.
 *
 * Es presentacional: no sabe nada de la base de datos. No hay validación en
 * cliente a propósito: las reglas viven en la capa de acciones y llegan como
 * `fieldErrors`.
 */
export const ExerciseTypeForm = ({
  mode,
  values,
  onChange,
  fieldErrors = {},
  error,
  submitting,
  onSubmit,
  onCancel,
}: ExerciseTypeFormProps) => {
  const isEdit = mode === 'edit';

  return (
    <View style={styles.form}>
      <ThemedText type="subtitle">
        {isEdit ? 'Editar tipo de ejercicio' : 'Nuevo tipo de ejercicio'}
      </ThemedText>

      <ThemedInput
        label="Nombre"
        value={values.name}
        onChangeText={(name) => onChange({ ...values, name })}
        placeholder="Calentamiento"
        autoCapitalize="sentences"
        helperText={`Entre ${EXERCISE_TYPE_NAME_MIN} y ${EXERCISE_TYPE_NAME_MAX} caracteres`}
        error={fieldErrors.name}
        editable={!submitting}
        autoFocus={!isEdit}
      />

      <ThemedSwitchRow
        title="Incluye descanso"
        description="El tipo cuenta con descanso después de cada serie"
        value={values.hasBreak}
        onValueChange={(hasBreak) => onChange({ ...values, hasBreak })}
        disabled={submitting}
      />

      <ThemedInput
        label="Plantilla de presentación (opcional)"
        value={values.displayTemplate}
        onChangeText={(displayTemplate) => onChange({ ...values, displayTemplate })}
        placeholder="{work} x {sets}"
        autoCapitalize="none"
        autoCorrect={false}
        helperText={`Máximo ${DISPLAY_TEMPLATE_MAX} caracteres. Usa marcadores como {work} o {pace}`}
        error={fieldErrors.displayTemplate}
        editable={!submitting}
      />

      {error ? (
        <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
          {error}
        </ThemedText>
      ) : null}

      <View style={styles.actions}>
        <ThemedPress
          onPress={onCancel}
          disabled={submitting}
          accessibilityLabel="Cancelar"
          className="flex-1">
          <ThemedText type="semiBold">Cancelar</ThemedText>
        </ThemedPress>

        <ThemedPress
          type="primary"
          onPress={onSubmit}
          disabled={submitting}
          accessibilityLabel={isEdit ? 'Guardar cambios' : 'Crear tipo de ejercicio'}
          accessibilityState={{ disabled: submitting, busy: submitting }}
          className="flex-1">
          <ThemedText type="semiBold">
            {submitting ? 'Guardando…' : isEdit ? 'Guardar' : 'Crear'}
          </ThemedText>
        </ThemedPress>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
