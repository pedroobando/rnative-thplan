import { useCallback, useMemo, useState } from 'react';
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
  /** Ids de los días desplegados de la semana visible. */
  expandedDayIds: string[];
  /** Despliega o pliega un día de la semana visible. */
  toggleDay: (dayId: string) => void;
  /** true mientras se lee el plan de la base de datos. */
  loading: boolean;
  /** Mensaje del último error, o null si no hay error. */
  error: string | null;
  /** Vuelve a leer el plan (reintento tras un error). */
  reload: () => void;
};

/**
 * Carga el plan de entrenamiento (semanas → días → bloques) y expone la
 * semana que se está mostrando. El estado del plan vive en `useWeeksStore`;
 * este hook solo decide cuándo leer (al enfocar la pantalla), deriva la semana
 * visible y guarda el estado efímero de los días desplegados.
 */
export const useWeeksPlan = (): UseWeeksPlanResult => {
  const weeks = useWeeksStore((state) => state.weeks);
  const selectedWeekId = useWeeksStore((state) => state.selectedWeekId);
  const loading = useWeeksStore((state) => state.loading);
  const error = useWeeksStore((state) => state.error);
  const load = useWeeksStore((state) => state.load);
  const selectWeek = useWeeksStore((state) => state.selectWeek);

  // Estado de días desplegado POR SEMANA: guarda, para cada semana, los ids
  // de los días que el usuario ha desplegado o plegado. Así cada semana
  // conserva su propio estado y al cambiar de selección no se arrastran ids
  // de días de otra semana.
  const [expandedByWeek, setExpandedByWeek] = useState<Record<string, string[]>>({});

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

  // Días desplegados de la semana visible: si el usuario ya ha tocado esa
  // semana se respeta su elección (ignorando ids que ya no existen); si no,
  // se despliega por defecto el PRIMER DÍA CON BLOQUES de la semana.
  const expandedDayIds = useMemo(() => {
    if (!selectedWeek) {
      return [];
    }

    const validDayIds = new Set(selectedWeek.days.map((day) => day.id));
    const stored = expandedByWeek[selectedWeek.id];

    if (stored) {
      return stored.filter((dayId) => validDayIds.has(dayId));
    }

    const firstDayWithBlocks = selectedWeek.days.find((day) => day.blocks.length > 0);

    return firstDayWithBlocks ? [firstDayWithBlocks.id] : [];
  }, [selectedWeek, expandedByWeek]);

  const toggleDay = useCallback(
    (dayId: string) => {
      if (!selectedWeek) {
        return;
      }

      setExpandedByWeek((previous) => {
        const validDayIds = new Set(selectedWeek.days.map((day) => day.id));
        const stored = previous[selectedWeek.id];
        const base = stored
          ? stored.filter((id) => validDayIds.has(id))
          : (() => {
              const firstDayWithBlocks = selectedWeek.days.find((day) => day.blocks.length > 0);

              return firstDayWithBlocks ? [firstDayWithBlocks.id] : [];
            })();

        const next = base.includes(dayId) ? base.filter((id) => id !== dayId) : [...base, dayId];

        return { ...previous, [selectedWeek.id]: next };
      });
    },
    [selectedWeek],
  );

  return {
    weeks,
    selectedWeek,
    selectedWeekId: selectedWeek?.id ?? null,
    selectWeek,
    expandedDayIds,
    toggleDay,
    loading,
    error,
    reload: load,
  };
};
