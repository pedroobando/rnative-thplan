import { router } from 'expo-router';
import { Alert, FlatList, StyleSheet, View } from 'react-native';

import { DayForm } from '@/components/days/day-form';
import { DayListItem } from '@/components/days/day-list-item';
import { PlanEmptyState, PlanErrorState, PlanLoadingState } from '@/components/weeks/plan-state';
import { WeekSelector } from '@/components/weeks/week-selector';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { ThemedView } from '@/components/themed/themed-view';
import { useDayAdmin } from '@/hooks';
import { formatDayOfWeek } from '@/utils/format';

import type { PlanDay } from '@/core/actions';

/**
 * Pestaña "Días": días de entrenamiento de una semana.
 *
 * La semana visible es la elegida en el plan (el store la conserva al cambiar
 * de pestaña) y se puede cambiar aquí mismo con el selector de la cabecera.
 *
 * La pantalla solo pinta: el listado y el estado del formulario (modo,
 * valores en curso) viven en el hook `useDayAdmin()`.
 */
export default function DayTabScreen() {
  const {
    weeks,
    selectedWeek,
    selectedWeekId,
    selectWeek,
    days,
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
  } = useDayAdmin();

  // La flecha de "volver" regresa a la pantalla anterior; si esta pantalla se
  // abrió en frío (deep link), no hay historial y se vuelve al inicio.
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/home');
  };

  const handleDelete = (day: PlanDay) => {
    Alert.alert(
      `Eliminar el día ${formatDayOfWeek(day.dayOfWeek)}`,
      'Se borrarán también sus bloques. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void remove(day.id);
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

    if (weeks.length === 0) {
      return (
        <PlanEmptyState message="Crea primero una semana en la pestaña “Semana” para darle días." />
      );
    }

    return (
      <ThemedView style={styles.emptyDays}>
        <ThemedText type="semiBold" style={styles.emptyTitle}>
          Esta semana no tiene días
        </ThemedText>
        <ThemedText type="small" style={styles.emptyMessage}>
          Añade los días de entrenamiento de la semana con el botón “Nuevo”.
        </ThemedText>
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={days}
        keyExtractor={(day) => day.id}
        renderItem={({ item }) => (
          <DayListItem
            day={item}
            onEdit={openEdit}
            onDelete={handleDelete}
            disabled={submitting}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader
              title="Días"
              subtitle={
                selectedWeek
                  ? `Días de entrenamiento de ${selectedWeek.name}`
                  : 'Días de entrenamiento de la semana'
              }
              onBack={goBack}
              action={
                <ThemedPress
                  type="primary"
                  onPress={openCreate}
                  disabled={submitting || !selectedWeek}
                  accessibilityLabel="Nuevo día"
                  accessibilityState={{ disabled: submitting || !selectedWeek, busy: submitting }}
                  className="px-3 py-2">
                  <ThemedText type="semiBold">Nuevo</ThemedText>
                </ThemedPress>
              }
            />

            {weeks.length > 0 ? (
              <WeekSelector
                weeks={weeks}
                selectedWeekId={selectedWeekId}
                onSelect={selectWeek}
              />
            ) : null}
          </View>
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

      <DayForm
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
  header: {
    gap: 8,
    marginBottom: 12,
  },
  separator: {
    height: 10,
  },
  emptyDays: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptyMessage: {
    textAlign: 'center',
    opacity: 0.8,
  },
});
