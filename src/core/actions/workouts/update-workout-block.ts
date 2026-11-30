import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type WorkoutBlock, workoutBlocks } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WorkoutBlockNotFoundError } from './errors';
import type { UpdateWorkoutBlockInput } from './types';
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
import { findWorkoutBlockById } from './workout-query';

/**
 * Edita un bloque de entrenamiento.
 *
 * Solo se tocan los campos que llegan en el input: el resto se conserva. El
 * bloque sigue en el mismo día y con el mismo tipo de ejercicio.
 *
 * Si el id no existe lanza `WorkoutBlockNotFoundError`.
 */
export const updateWorkoutBlock = (id: string, input: UpdateWorkoutBlockInput): WorkoutBlock => {
  const current = findWorkoutBlockById(id);

  if (!current) {
    throw new WorkoutBlockNotFoundError();
  }

  const stepOrder = input.stepOrder === undefined || input.stepOrder === null
    ? current.stepOrder
    : validateStepOrder(input.stepOrder);
  const repetitions = input.repetitions === undefined || input.repetitions === null
    ? current.repetitions
    : validateRepetitions(input.repetitions);
  const workValue = input.workValue === undefined ? current.workValue : validateWorkValue(input.workValue);
  const workUnit = input.workUnit === undefined ? current.workUnit : validateWorkUnit(input.workUnit);
  const targetPaceOrTime = input.targetPaceOrTime === undefined
    ? current.targetPaceOrTime
    : validateTargetPace(input.targetPaceOrTime);
  const restValue = input.restValue === undefined ? current.restValue : validateRestValue(input.restValue);
  const restUnit = input.restUnit === undefined ? current.restUnit : validateRestUnit(input.restUnit);
  const notes = input.notes === undefined ? current.notes : validateBlockNotes(input.notes);

  const [, updateError] = tryCatchSync(() => {
    db.update(workoutBlocks)
      .set({
        stepOrder,
        repetitions,
        workValue,
        workUnit,
        targetPaceOrTime,
        restValue,
        restUnit,
        notes,
      })
      .where(eq(workoutBlocks.id, id))
      .run();
  });

  if (updateError) {
    throw updateError;
  }

  const updated = findWorkoutBlockById(id);

  if (!updated) {
    throw new WorkoutBlockNotFoundError();
  }

  return updated;
};
