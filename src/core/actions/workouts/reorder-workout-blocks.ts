import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { workoutBlocks } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WorkoutDayNotFoundError, WorkoutValidationError } from './errors';
import { findWorkoutDayById, getWorkoutBlockIds } from './workout-query';

/**
 * Reordena los bloques de un día.
 *
 * `blockIds` es el orden nuevo: el primero pasa a ser el paso 1, el segundo el
 * paso 2, etc. La lista debe contener exactamente los bloques del día: si
 * falta o sobra alguno, el reordenado no se aplica.
 *
 * Todo el reordenado va en una transacción: si algo falla, el día se queda con
 * el orden que tenía.
 */
export const reorderWorkoutBlocks = (workoutDayId: string, blockIds: string[]): void => {
  if (!findWorkoutDayById(workoutDayId)) {
    throw new WorkoutDayNotFoundError();
  }

  const currentIds = getWorkoutBlockIds(workoutDayId);
  const newIds = [...blockIds];

  if (newIds.length !== currentIds.length) {
    throw new WorkoutValidationError(
      'stepOrder',
      'La lista de bloques no coincide con los bloques del día.',
    );
  }

  const currentSet = new Set(currentIds);
  const sameBlocks = new Set(newIds).size === currentSet.size && newIds.every((id) => currentSet.has(id));

  if (!sameBlocks) {
    throw new WorkoutValidationError(
      'stepOrder',
      'La lista de bloques no coincide con los bloques del día.',
    );
  }

  const [, error] = tryCatchSync(() => {
    db.transaction((tx) => {
      newIds.forEach((blockId, index) => {
        tx.update(workoutBlocks)
          .set({ stepOrder: index + 1 })
          .where(eq(workoutBlocks.id, blockId))
          .run();
      });
    });
  });

  if (error) {
    throw error;
  }
};
