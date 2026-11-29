import { useCallback, useMemo } from 'react';
import { useFocusEffect } from 'expo-router';

import { type PlanWeek } from '@/core/actions';
import { byMostRecent, useWeeksStore } from '@/store';

export type UseWeeksPlanResult = {
  /** Semanas con sus días y bloques. */
  weeks: PlanWeek[];
  /** Semana visible (la elegida por el usuario o, por defecto, la más reciente). */
  selectedWeek: PlanWeek | null;
  /** Id de la semana visible, o null si no hay semanas. */
  selectedWeekId: string | null;
  /** Cambia la semana visible. */
  selectWeek: (weekId: string) => void;
  /** true mientras se lee el plan de la base de datos. */
  loading: boolean;
  /** Mensaje del último error, o null si no hay error. */
  error: string | null;
  /** Vuelve a leer el plan (reintento tras un error). */
  reload: () => void;
};

/**
 * Carga el plan de entrenamiento (semanas → días → bloques) y expone la
 * semana que se está mostrando. El estado vive en `useWeeksStore`; este hook
 * solo decide cuándo leer (al enfocar la pantalla) y deriva la semana visible.
 */
export const useWeeksPlan = (): UseWeeksPlanResult => {
  const weeks = useWeeksStore((state) => state.weeks);
  const selectedWeekId = useWeeksStore((state) => state.selectedWeekId);
  const loading = useWeeksStore((state) => state.loading);
  const error = useWeeksStore((state) => state.error);
  const load = useWeeksStore((state) => state.load);
  const selectWeek = useWeeksStore((state) => state.selectWeek);

  // La lectura se hace al enfocar la pantalla (no solo al montarla): así, si
  // el plan cambia en la base de datos —por ejemplo tras cargar el seed—,
  // la lista se actualiza al volver a la pestaña sin reiniciar la app.
  useFocusEffect(
    useCallback(() => {
      // La lectura se aplaza un tick: así el primer render muestra el estado
      // de carga y evita un setState síncrono dentro del efecto.
      const timer = setTimeout(() => {
        load();
      }, 0);

      return () => clearTimeout(timer);
    }, [load]),
  );

  // La semana más reciente del plan: la de `startDate` más reciente y, a
  // igualdad de inicio, la de `endDate` más reciente.
  const latestWeek = useMemo(() => {
    if (weeks.length === 0) {
      return null;
    }

    return [...weeks].sort(byMostRecent)[0];
  }, [weeks]);

  // Deriva la semana visible: la elegida por el usuario si sigue existiendo,
  // y en caso contrario la más reciente. Al ser una derivación no hay estados
  // que puedan desincronizarse tras un `reload`.
  const selectedWeek = useMemo(() => {
    if (weeks.length === 0) {
      return null;
    }

    return weeks.find((week) => week.id === selectedWeekId) ?? latestWeek;
  }, [weeks, selectedWeekId, latestWeek]);

  return {
    weeks,
    selectedWeek,
    selectedWeekId: selectedWeek?.id ?? null,
    selectWeek,
    loading,
    error,
    reload: load,
  };
};
