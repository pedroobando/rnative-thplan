import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { workoutDays } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WorkoutDayNotFoundError } from './errors';
import { findWorkoutDayById } from './workout-query';

/**
 * Borra un día de entrenamiento.
 *
 * Sus bloques se van con él: la FK de `workout_blocks.workout_day_id` es
 * `ON DELETE CASCADE`.
 *
 * Si el id no existe lanza `WorkoutDayNotFoundError`.
 */
export const deleteWorkoutDay = (id: string): void => {
  const current = findWorkoutDayById(id);

  if (!current) {
    throw new WorkoutDayNotFoundError();
  }

  const [, deleteError] = tryCatchSync(() => {
    db.delete(workoutDays).where(eq(workoutDays.id, id)).run();
  });

  if (deleteError) {
    throw deleteError;
  }
};
