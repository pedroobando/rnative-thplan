import { asc, eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type WorkoutBlock, workoutBlocks } from '@/core/db/schemas';
import { generateUuid, tryCatchSync } from '@/utils';

import { ExerciseTypeNotFoundError } from '../exercises/errors';
import { findExerciseTypeById } from '../exercises/exercise-type-query';

import { WorkoutBlockNotFoundError, WorkoutDayNotFoundError } from './errors';
import type { WorkoutBlockDraft } from './types';
import {
  validateBlockNotes,
  validateRepetitions,
  validateRestUnit,
  validateRestValue,
  validateTargetPace,
  validateWorkUnit,
  validateWorkValue,
} from './validation';
import { findWorkoutDayById } from './workout-query';

/**
 * Reemplaza todos los bloques de un día por los que llegan en la lista.
 *
 * Es la acción que usa una pantalla para guardar la sesión completa de un
 * día: el orden de `drafts` es el orden de los pasos (1, 2, 3...).
 *
 * Todo va en una transacción: si un bloque falla, el día se queda con los
 * bloques que tenía.
 */
export const replaceWorkoutDayBlocks = (
  workoutDayId: string,
  drafts: WorkoutBlockDraft[],
): WorkoutBlock[] => {
  if (!findWorkoutDayById(workoutDayId)) {
    throw new WorkoutDayNotFoundError();
  }

  // Se valida TODO antes de tocar la base de datos: si un bloque es inválido
  // no se borra nada.
  const prepared = drafts.map((draft) => {
    if (!findExerciseTypeById(draft.exerciseTypeId)) {
      throw new ExerciseTypeNotFoundError();
    }

    return {
      exerciseTypeId: draft.exerciseTypeId,
      repetitions: validateRepetitions(draft.repetitions),
      workValue: validateWorkValue(draft.workValue),
      workUnit: validateWorkUnit(draft.workUnit),
      targetPaceOrTime: validateTargetPace(draft.targetPaceOrTime),
      restValue: validateRestValue(draft.restValue),
      restUnit: validateRestUnit(draft.restUnit),
      notes: validateBlockNotes(draft.notes),
    };
  });

  const ids = prepared.map(() => generateUuid());

  const [, error] = tryCatchSync(() => {
    db.transaction((tx) => {
      tx.delete(workoutBlocks).where(eq(workoutBlocks.workoutDayId, workoutDayId)).run();

      if (prepared.length === 0) {
        return;
      }

      tx.insert(workoutBlocks)
        .values(
          prepared.map((block, index) => ({
            id: ids[index],
            workoutDayId,
            exerciseTypeId: block.exerciseTypeId,
            stepOrder: index + 1,
            repetitions: block.repetitions,
            workValue: block.workValue,
            workUnit: block.workUnit,
            targetPaceOrTime: block.targetPaceOrTime,
            restValue: block.restValue,
            restUnit: block.restUnit,
            notes: block.notes,
          })),
        )
        .run();
    });
  });

  if (error) {
    throw error;
  }

  const created = db
    .select()
    .from(workoutBlocks)
    .where(eq(workoutBlocks.workoutDayId, workoutDayId))
    .orderBy(asc(workoutBlocks.stepOrder))
    .all();

  if (created.length !== prepared.length) {
    throw new WorkoutBlockNotFoundError();
  }

  return created;
};
