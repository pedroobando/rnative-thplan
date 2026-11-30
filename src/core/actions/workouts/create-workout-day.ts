import { db } from '@/core/db/connections/client';
import { type WorkoutDay, workoutDays } from '@/core/db/schemas';
import { generateUuid, tryCatchSync } from '@/utils';

import { WeekNotFoundError } from '../weeks/errors';
import { findWeekById } from '../weeks/week-query';

import { WorkoutDayAlreadyExistsError, WorkoutDayNotFoundError } from './errors';
import type { CreateWorkoutDayInput } from './types';
import {
  validateDayOfWeek,
  validateDayTitle,
  validateDayType,
  validateWorkoutDate,
} from './validation';
import { findWorkoutDayById, isDayOfWeekTakenInWeek } from './workout-query';

/**
 * Crea un día de entrenamiento dentro de una semana.
 *
 * Valida y normaliza antes de tocar la base de datos. Si la semana no existe
 * lanza `WeekNotFoundError`; si esa semana ya tiene un día para ese
 * `dayOfWeek` lanza `WorkoutDayAlreadyExistsError`.
 */
export const createWorkoutDay = (input: CreateWorkoutDayInput): WorkoutDay => {
  if (!findWeekById(input.weekId)) {
    throw new WeekNotFoundError();
  }

  const dayOfWeek = validateDayOfWeek(input.dayOfWeek);
  const workoutDate = validateWorkoutDate(input.workoutDate);
  const dayType = validateDayType(input.dayType);
  const title = validateDayTitle(input.title);

  if (isDayOfWeekTakenInWeek(input.weekId, dayOfWeek)) {
    throw new WorkoutDayAlreadyExistsError();
  }

  const id = generateUuid();

  const [, insertError] = tryCatchSync(() => {
    db.insert(workoutDays)
      .values({
        id,
        weekId: input.weekId,
        dayOfWeek,
        workoutDate,
        dayType,
        title,
      })
      .run();
  });

  if (insertError) {
    // La carrera puede haber creado a la vez un día para el mismo `dayOfWeek`.
    if (isDayOfWeekTakenInWeek(input.weekId, dayOfWeek)) {
      throw new WorkoutDayAlreadyExistsError();
    }

    throw insertError;
  }

  const created = findWorkoutDayById(id);

  if (!created) {
    throw new WorkoutDayNotFoundError();
  }

  return created;
};
