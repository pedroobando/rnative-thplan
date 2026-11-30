import type { ExerciseType } from '@/core/db/schemas';

import { findExerciseTypeById } from './exercise-type-query';

/**
 * Lee un tipo de ejercicio por id.
 * Devuelve null si no existe.
 */
export const getExerciseTypeById = (id: string): ExerciseType | null => {
  return findExerciseTypeById(id);
};
