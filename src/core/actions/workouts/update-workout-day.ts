import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type WorkoutDay, workoutDays } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WorkoutDayAlreadyExistsError, WorkoutDayNotFoundError } from './errors';
import type { UpdateWorkoutDayInput } from './types';
import {
  validateDayOfWeek,
  validateDayTitle,
  validateDayType,
  validateWorkoutDate,
} from './validation';
import { findWorkoutDayById, isDayOfWeekTakenInWeek } from './workout-query';

/**
 * Edita un día de entrenamiento.
 *
 * Solo se tocan los campos que llegan en el input: el resto se conserva. El
 * día sigue pertenciendo a la misma semana (cambiar de semana es moverlo de
 * microciclo, no editarlo).
 *
 * Si el id no existe lanza `WorkoutDayNotFoundError`; si el nuevo `dayOfWeek`
 * choca con otro día de la misma semana lanza `WorkoutDayAlreadyExistsError`.
 */
export const updateWorkoutDay = (id: string, input: UpdateWorkoutDayInput): WorkoutDay => {
  const current = findWorkoutDayById(id);

  if (!current) {
    throw new WorkoutDayNotFoundError();
  }

  const dayOfWeek = input.dayOfWeek === undefined || input.dayOfWeek === null
    ? current.dayOfWeek
    : validateDayOfWeek(input.dayOfWeek);
  const workoutDate = input.workoutDate === undefined
    ? current.workoutDate
    : validateWorkoutDate(input.workoutDate);
  const dayType = input.dayType === undefined || input.dayType === null
    ? current.dayType
    : validateDayType(input.dayType);
  const title = input.title === undefined ? current.title : validateDayTitle(input.title);

  if (dayOfWeek !== current.dayOfWeek && isDayOfWeekTakenInWeek(current.weekId, dayOfWeek, id)) {
    throw new WorkoutDayAlreadyExistsError();
  }

  const [, updateError] = tryCatchSync(() => {
    db.update(workoutDays)
      .set({ dayOfWeek, workoutDate, dayType, title })
      .where(eq(workoutDays.id, id))
      .run();
  });

  if (updateError) {
    if (isDayOfWeekTakenInWeek(current.weekId, dayOfWeek, id)) {
      throw new WorkoutDayAlreadyExistsError();
    }

    throw updateError;
  }

  const updated = findWorkoutDayById(id);

  if (!updated) {
    throw new WorkoutDayNotFoundError();
  }

  return updated;
};
