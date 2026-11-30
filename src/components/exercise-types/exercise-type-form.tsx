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

import { ThemedInput } from '@/components/themed/themed-input';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedSwitchRow } from '@/components/themed/themed-switch';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import {
  DISPLAY_TEMPLATE_MAX,
  EXERCISE_TYPE_NAME_MAX,
  EXERCISE_TYPE_NAME_MIN,
} from '@/core/actions';
import type { ExerciseTypeFieldErrors, ExerciseTypeFormValues } from '@/hooks';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type ExerciseTypeFormProps = {
  /** true cuando el formulario está abierto. */
  visible: boolean;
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
 * Se presenta como una hoja modal (modal inferior) igual que el selector del
 * plan, sobre un fondo oscurecido y con el teclado desplazado para no tapar
 * los campos.
 *
 * Es presentacional: no sabe nada de la base de datos. No hay validación en
 * cliente a propósito: las reglas viven en la capa de acciones y llegan como
 * `fieldErrors`.
 */
export const ExerciseTypeForm = ({
  visible,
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
              {isEdit ? 'Editar tipo de ejercicio' : 'Nuevo tipo de ejercicio'}
            </ThemedText>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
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
            </ScrollView>

            <View style={styles.actions}>
              <ThemedPress
                type="primary"
                onPress={onSubmit}
                disabled={submitting}
                accessibilityLabel={isEdit ? 'Guardar cambios' : 'Crear tipo de ejercicio'}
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  close: {
    minHeight: 44,
  },
});
