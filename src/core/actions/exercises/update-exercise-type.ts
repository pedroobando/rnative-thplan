import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type ExerciseType, exerciseTypes } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { ExerciseTypeNameAlreadyExistsError, ExerciseTypeNotFoundError } from './errors';
import { findExerciseTypeById, isExerciseTypeNameTaken } from './exercise-type-query';
import type { UpdateExerciseTypeInput } from './types';
import { validateDisplayTemplate, validateExerciseTypeName, validateHasBreak } from './validation';

/**
 * Edita un tipo de ejercicio del catálogo.
 *
 * Solo se tocan los campos que llegan en el input: el resto se conserva.
 * Si el id no existe lanza `ExerciseTypeNotFoundError`; si el nombre nuevo
 * choca con otro tipo lanza `ExerciseTypeNameAlreadyExistsError`.
 */
export const updateExerciseType = (
  id: string,
  input: UpdateExerciseTypeInput,
): ExerciseType => {
  const current = findExerciseTypeById(id);

  if (!current) {
    throw new ExerciseTypeNotFoundError();
  }

  const name = input.name === undefined || input.name === null ? current.name : validateExerciseTypeName(input.name);
  const hasBreak = input.hasBreak === undefined ? current.hasBreak : validateHasBreak(input.hasBreak);
  const displayTemplate =
    input.displayTemplate === undefined
      ? current.displayTemplate
      : validateDisplayTemplate(input.displayTemplate);

  if (name !== current.name && isExerciseTypeNameTaken(name, id)) {
    throw new ExerciseTypeNameAlreadyExistsError();
  }

  const [, updateError] = tryCatchSync(() => {
    db.update(exerciseTypes)
      .set({ name, hasBreak, displayTemplate })
      .where(eq(exerciseTypes.id, id))
      .run();
  });

  if (updateError) {
    if (isExerciseTypeNameTaken(name, id)) {
      throw new ExerciseTypeNameAlreadyExistsError();
    }

    throw updateError;
  }

  const updated = findExerciseTypeById(id);

  if (!updated) {
    throw new ExerciseTypeNotFoundError();
  }

  return updated;
};
