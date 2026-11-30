import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { exerciseTypes } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { ExerciseTypeInUseError, ExerciseTypeNotFoundError } from './errors';
import { findExerciseTypeById, isExerciseTypeInUse } from './exercise-type-query';

/**
 * Borra un tipo de ejercicio del catálogo.
 *
 * Si el id no existe lanza `ExerciseTypeNotFoundError`. Si algún bloque de
 * entrenamiento lo referencia lanza `ExerciseTypeInUseError`: la FK de
 * `workout_blocks` es `ON DELETE RESTRICT` y el borrado fallaría.
 */
export const deleteExerciseType = (id: string): void => {
  const current = findExerciseTypeById(id);

  if (!current) {
    throw new ExerciseTypeNotFoundError();
  }

  if (isExerciseTypeInUse(id)) {
    throw new ExerciseTypeInUseError();
  }

  const [, deleteError] = tryCatchSync(() => {
    db.delete(exerciseTypes).where(eq(exerciseTypes.id, id)).run();
  });

  if (deleteError) {
    if (isExerciseTypeInUse(id)) {
      throw new ExerciseTypeInUseError();
    }

    throw deleteError;
  }
};
