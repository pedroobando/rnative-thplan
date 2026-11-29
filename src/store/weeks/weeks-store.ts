import { create } from 'zustand';

import { getWeeksPlan, type PlanWeek } from '@/core/actions';
import { tryCatchSync } from '@/utils';

/**
 * Ordena las semanas de más reciente a más antigua: primero por `startDate`
 * descendente y, a igualdad, por `endDate` descendente.
 */
export const byMostRecent = (a: PlanWeek, b: PlanWeek): number => {
  if (a.startDate !== b.startDate) {
    return a.startDate < b.startDate ? 1 : -1;
  }

  if (a.endDate !== b.endDate) {
    return a.endDate < b.endDate ? 1 : -1;
  }

  return 0;
};

/**
 * Estado del plan de entrenamiento compartido por las pantallas de semanas.
 *
 * `selectedWeekId` es la semana elegida por el usuario. El hook que lo consume
 * deriva la semana visible: si la elegida deja de existir, usa la más reciente.
 */
export type WeeksStore = {
  /** Semanas ordenadas de más reciente a más antigua. */
  weeks: PlanWeek[];
  /** Id de la semana elegida por el usuario, o null si no ha elegido ninguna. */
  selectedWeekId: string | null;
  /** true mientras se lee el plan de la base de datos. */
  loading: boolean;
  /** Mensaje del último error, o null si no hay error. */
  error: string | null;
  /** Lee el plan de la base de datos. No lanza: el error queda en `error`. */
  load: () => void;
  /** Cambia la semana visible. */
  selectWeek: (weekId: string) => void;
};

export const useWeeksStore = create<WeeksStore>()((set) => ({
  weeks: [],
  selectedWeekId: null,
  loading: true,
  error: null,

  load: () => {
    set({ loading: true, error: null });

    const [plan, cause] = tryCatchSync(() => getWeeksPlan());

    if (cause) {
      set({
        weeks: [],
        loading: false,
        error: cause instanceof Error ? cause.message : 'Error desconocido.',
      });
      return;
    }

    set({ weeks: [...(plan ?? [])].sort(byMostRecent), loading: false });
  },

  selectWeek: (weekId) => {
    set({ selectedWeekId: weekId });
  },
}));
