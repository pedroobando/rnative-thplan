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
import { ThemedInput } from '@/components/themed/themed-input';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { WEEK_NAME_MAX, WEEK_NAME_MIN, WEEK_NOTE_MAX } from '@/core/actions';
import type { WeekFieldErrors, WeekFormValues } from '@/hooks';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type WeekFormProps = {
  /** true cuando el formulario está abierto. */
  visible: boolean;
  /** Modo del formulario: alta o edición. */
  mode: 'create' | 'edit';
  /** Valores actuales del formulario. */
  values: WeekFormValues;
  /** Callback con los valores actualizados del formulario. */
  onChange: (values: WeekFormValues) => void;
  /** Errores por campo que devuelve la capa de acciones. */
  fieldErrors?: WeekFieldErrors;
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
 * Formulario de alta/edición de una semana (microciclo).
 *
 * Se presenta como una hoja modal (modal inferior) igual que el formulario
 * de tipos de ejercicio, sobre un fondo oscurecido y con el teclado
 * desplazado para no tapar los campos.
 *
 * Es presentacional: no sabe nada de la base de datos. No hay validación en
 * cliente a propósito: las reglas viven en la capa de acciones y llegan como
 * `fieldErrors`.
 */
export const WeekForm = ({
  visible,
  mode,
  values,
  onChange,
  fieldErrors = {},
  error,
  submitting,
  onSubmit,
  onCancel,
}: WeekFormProps) => {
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
              {isEdit ? 'Editar semana' : 'Nueva semana'}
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
                placeholder="Semana 1 - Carga"
                autoCapitalize="sentences"
                helperText={`Entre ${WEEK_NAME_MIN} y ${WEEK_NAME_MAX} caracteres`}
                error={fieldErrors.name}
                editable={!submitting}
                autoFocus={!isEdit}
              />

              <DateField
                label="Fecha de inicio"
                value={values.startDate}
                onChange={(startDate) => onChange({ ...values, startDate })}
                maximumDate={values.endDate}
                helperText="El primer día de la semana"
                error={fieldErrors.startDate}
                disabled={submitting}
              />

              <DateField
                label="Fecha de fin"
                value={values.endDate}
                onChange={(endDate) => onChange({ ...values, endDate })}
                minimumDate={values.startDate}
                helperText="El último día de la semana"
                error={fieldErrors.endDate}
                disabled={submitting}
              />

              <ThemedInput
                label="Nota (opcional)"
                value={values.note}
                onChangeText={(note) => onChange({ ...values, note })}
                placeholder="Objetivo de la semana"
                autoCapitalize="sentences"
                multiline
                numberOfLines={3}
                style={styles.note}
                helperText={`Máximo ${WEEK_NOTE_MAX} caracteres`}
                error={fieldErrors.note}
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
                accessibilityLabel={isEdit ? 'Guardar cambios' : 'Crear semana'}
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
  note: {
    minHeight: 72,
    textAlignVertical: 'top',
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
