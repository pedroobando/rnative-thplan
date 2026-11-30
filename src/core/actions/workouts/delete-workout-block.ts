import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { workoutBlocks } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WorkoutBlockNotFoundError } from './errors';
import { findWorkoutBlockById } from './workout-query';

/**
 * Borra un bloque de entrenamiento.
 *
 * Si el id no existe lanza `WorkoutBlockNotFoundError`.
 */
export const deleteWorkoutBlock = (id: string): void => {
  const current = findWorkoutBlockById(id);

  if (!current) {
    throw new WorkoutBlockNotFoundError();
  }

  const [, deleteError] = tryCatchSync(() => {
    db.delete(workoutBlocks).where(eq(workoutBlocks.id, id)).run();
  });

  if (deleteError) {
    throw deleteError;
  }
};
