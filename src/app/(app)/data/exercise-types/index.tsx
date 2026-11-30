import { useCallback, useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import { ExerciseTypeForm } from '@/components/exercise-types/exercise-type-form';
import { ExerciseTypeListState } from '@/components/exercise-types/exercise-type-list-state';
import { ExerciseTypeRow } from '@/components/exercise-types/exercise-type-row';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { type ExerciseType, useExerciseTypes } from '@/hooks';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

/**
 * Gestión del catálogo de tipos de ejercicio: listado, alta, edición y
 * borrado.
 *
 * La pantalla solo pinta: el catálogo y el estado del formulario (modo,
 * valores en curso) viven en el hook `useExerciseTypes()`.
 */
export default function ExerciseTypesScreen() {
  const {
    items,
    loading,
    error,
    reload,
    remove,
    submitting,
    operationError,
    fieldErrors,
    formMode,
    values,
    setValues,
    openCreate,
    openEdit,
    closeForm,
    submitForm,
  } = useExerciseTypes();

  const handleDelete = useCallback(
    (item: ExerciseType) => {
      Alert.alert(
        `Eliminar "${item.name}"`,
        'Esta acción no se puede deshacer.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: () => {
              void remove(item.id);
            },
          },
        ],
        { cancelable: true },
      );
    },
    [remove],
  );

  const border = useThemeColor(undefined, 'border');

  const listState = useMemo(() => {
    if (error) {
      return <ExerciseTypeListState variant="error" error={error} onRetry={reload} />;
    }

    if (loading && items.length === 0) {
      return <ExerciseTypeListState variant="loading" />;
    }

    if (items.length === 0) {
      return <ExerciseTypeListState variant="empty" />;
    }

    return null;
  }, [error, items.length, loading, reload]);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <ThemedText type="subtitle">Tipos de ejercicio</ThemedText>
            <ThemedText type="small" style={styles.subtitle}>
              Catálogo con el que se construyen los bloques del plan
            </ThemedText>
          </View>

          <ThemedPress
            type="primary"
            onPress={openCreate}
            disabled={submitting}
            accessibilityLabel="Nuevo tipo de ejercicio"
            accessibilityState={{ disabled: submitting, busy: submitting }}
            className="px-3 py-2">
            <ThemedText type="semiBold">Nuevo</ThemedText>
          </ThemedPress>
        </View>

        {formMode ? (
          <ThemedView style={[styles.formCard, { borderColor: border }]}>
            <ExerciseTypeForm
              mode={formMode}
              values={values}
              onChange={setValues}
              fieldErrors={fieldErrors}
              error={operationError}
              submitting={submitting}
              onSubmit={() => void submitForm()}
              onCancel={closeForm}
            />
          </ThemedView>
        ) : operationError ? (
          <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
            {operationError}
          </ThemedText>
        ) : null}

        {listState ? (
          listState
        ) : (
          <View style={styles.list}>
            {items.map((item) => (
              <ExerciseTypeRow
                key={item.id}
                item={item}
                onEdit={openEdit}
                onDelete={handleDelete}
                disabled={submitting}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  headerText: { flex: 1, gap: 2 },
  subtitle: { opacity: 0.8 },
  formCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  list: { gap: 10 },
});
