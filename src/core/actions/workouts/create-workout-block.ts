import { db } from '@/core/db/connections/client';
import { type WorkoutBlock, workoutBlocks } from '@/core/db/schemas';
import { generateUuid, tryCatchSync } from '@/utils';

import { ExerciseTypeNotFoundError } from '../exercises/errors';
import { findExerciseTypeById } from '../exercises/exercise-type-query';

import { WorkoutBlockNotFoundError, WorkoutDayNotFoundError } from './errors';
import type { CreateWorkoutBlockInput } from './types';
import {
  validateBlockNotes,
  validateRepetitions,
  validateRestUnit,
  validateRestValue,
  validateStepOrder,
  validateTargetPace,
  validateWorkUnit,
  validateWorkValue,
} from './validation';
import { findWorkoutBlockById, findWorkoutDayById, getNextStepOrder } from './workout-query';

/**
 * Crea un bloque de entrenamiento (un ejercicio con sus números) dentro de un día.
 *
 * Si el día no existe lanza `WorkoutDayNotFoundError`; si el tipo de ejercicio
 * no existe lanza `ExerciseTypeNotFoundError`.
 *
 * El `stepOrder` es opcional: si no se pasa, el bloque se añade al final del
 * día (maximo `stepOrder` + 1).
 */
export const createWorkoutBlock = (input: CreateWorkoutBlockInput): WorkoutBlock => {
  if (!findWorkoutDayById(input.workoutDayId)) {
    throw new WorkoutDayNotFoundError();
  }

  if (!findExerciseTypeById(input.exerciseTypeId)) {
    throw new ExerciseTypeNotFoundError();
  }

  const stepOrder = input.stepOrder === undefined || input.stepOrder === null
    ? getNextStepOrder(input.workoutDayId)
    : validateStepOrder(input.stepOrder);
  const repetitions = validateRepetitions(input.repetitions);
  const workValue = validateWorkValue(input.workValue);
  const workUnit = validateWorkUnit(input.workUnit);
  const targetPaceOrTime = validateTargetPace(input.targetPaceOrTime);
  const restValue = validateRestValue(input.restValue);
  const restUnit = validateRestUnit(input.restUnit);
  const notes = validateBlockNotes(input.notes);

  const id = generateUuid();

  const [, insertError] = tryCatchSync(() => {
    db.insert(workoutBlocks)
      .values({
        id,
        workoutDayId: input.workoutDayId,
        exerciseTypeId: input.exerciseTypeId,
        stepOrder,
        repetitions,
        workValue,
        workUnit,
        targetPaceOrTime,
        restValue,
        restUnit,
        notes,
      })
      .run();
  });

  if (insertError) {
    throw insertError;
  }

  const created = findWorkoutBlockById(id);

  if (!created) {
    throw new WorkoutBlockNotFoundError();
  }

  return created;
};
