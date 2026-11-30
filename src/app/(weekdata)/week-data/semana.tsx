import { router } from 'expo-router';
import { Alert, FlatList, StyleSheet, View } from 'react-native';

import { PlanEmptyState, PlanErrorState, PlanLoadingState } from '@/components/weeks/plan-state';
import { WeekForm } from '@/components/weeks/week-form';
import { WeekListItem } from '@/components/weeks/week-list-item';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useWeekAdmin } from '@/hooks';

import type { Week } from '@/core/actions';

/**
 * Pestaña "Semana": listado de semanas con alta, edición y borrado.
 *
 * La pantalla solo pinta: el listado y el estado del formulario (modo,
 * valores en curso) viven en el hook `useWeekAdmin()`.
 */
export default function WeekTabScreen() {
  const {
    weeks,
    selectedWeekId,
    selectWeek,
    loading,
    error,
    reload,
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
    remove,
  } = useWeekAdmin();

  // La flecha de "volver" regresa a la pantalla anterior; si esta pantalla se
  // abrió en frío (deep link), no hay historial y se vuelve al inicio.
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/home');
  };

  const handleDelete = (week: Week) => {
    Alert.alert(
      `Eliminar "${week.name}"`,
      'Se borrarán también sus días y sus bloques. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void remove(week.id);
          },
        },
      ],
      { cancelable: true },
    );
  };

  const renderEmpty = () => {
    if (error) {
      return <PlanErrorState error={error} onRetry={reload} />;
    }

    if (loading) {
      return <PlanLoadingState />;
    }

    return <PlanEmptyState />;
  };

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={weeks}
        keyExtractor={(week) => week.id}
        renderItem={({ item }) => (
          <WeekListItem
            week={item}
            onEdit={openEdit}
            onDelete={handleDelete}
            onSelect={(week) => selectWeek(week.id)}
            selected={item.id === selectedWeekId}
            disabled={submitting}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <ScreenHeader
            title="Semanas"
            subtitle="De la más reciente a la más antigua. Toca una semana para elegirla en la pestaña “Días”."
            onBack={goBack}
            action={
              <ThemedPress
                type="primary"
                onPress={openCreate}
                disabled={submitting}
                accessibilityLabel="Nueva semana"
                accessibilityState={{ disabled: submitting, busy: submitting }}
                className="px-3 py-2">
                <ThemedText type="semiBold">Nueva</ThemedText>
              </ThemedPress>
            }
          />
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />

      {formMode === null && operationError ? (
        <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
          {operationError}
        </ThemedText>
      ) : null}

      <WeekForm
        visible={formMode !== null}
        mode={formMode ?? 'create'}
        values={values}
        onChange={setValues}
        fieldErrors={fieldErrors}
        error={operationError}
        submitting={submitting}
        onSubmit={() => void submitForm()}
        onCancel={closeForm}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  separator: {
    height: 10,
  },
});
