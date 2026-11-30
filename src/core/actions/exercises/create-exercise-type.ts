import { db } from '@/core/db/connections/client';
import { type ExerciseType, exerciseTypes } from '@/core/db/schemas';
import { generateUuid, tryCatchSync } from '@/utils';

import { ExerciseTypeNameAlreadyExistsError } from './errors';
import { findExerciseTypeById, isExerciseTypeNameTaken } from './exercise-type-query';
import type { CreateExerciseTypeInput } from './types';
import { validateDisplayTemplate, validateExerciseTypeName, validateHasBreak } from './validation';

/**
 * Crea un tipo de ejercicio en el catálogo.
 *
 * Valida y normaliza antes de tocar la base de datos. El id lo genera la
 * propia acción (`generateUuid`) para poder releer la fila y devolverla.
 *
 * Si el nombre ya está en uso lanza `ExerciseTypeNameAlreadyExistsError`.
 */
export const createExerciseType = (input: CreateExerciseTypeInput): ExerciseType => {
  const name = validateExerciseTypeName(input.name);
  const hasBreak = validateHasBreak(input.hasBreak);
  const displayTemplate = validateDisplayTemplate(input.displayTemplate);

  if (isExerciseTypeNameTaken(name)) {
    throw new ExerciseTypeNameAlreadyExistsError();
  }

  const id = generateUuid();

  const [, insertError] = tryCatchSync(() => {
    db.insert(exerciseTypes)
      .values({
        id,
        name,
        hasBreak,
        displayTemplate,
      })
      .run();
  });

  if (insertError) {
    // La PK es única y el nombre también: si la inserción falla por el nombre
    // es que otro tipo con el mismo nombre se ha creado a la vez.
    if (isExerciseTypeNameTaken(name)) {
      throw new ExerciseTypeNameAlreadyExistsError();
    }

    throw insertError;
  }

  const created = findExerciseTypeById(id);

  if (!created) {
    throw new Error('El tipo de ejercicio no se pudo leer tras el alta.');
  }

  return created;
};
