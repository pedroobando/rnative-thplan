import { asc } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type ExerciseType, exerciseTypes } from '@/core/db/schemas';

/** Catálogo de tipos de ejercicio, ordenado por nombre. */
export const getExerciseTypes = (): ExerciseType[] => {
  return db.select().from(exerciseTypes).orderBy(asc(exerciseTypes.name)).all();
};
