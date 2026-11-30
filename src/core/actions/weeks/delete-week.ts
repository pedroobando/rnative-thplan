import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { weeks } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WeekNotFoundError } from './errors';
import { findWeekById } from './week-query';

/**
 * Borra una semana (microciclo).
 *
 * Sus días y bloques se van con ella: la FK de `workout_days.week_id` es
 * `ON DELETE CASCADE` y la de `workout_blocks.workout_day_id` también.
 *
 * Si el id no existe lanza `WeekNotFoundError`.
 */
export const deleteWeek = (id: string): void => {
  const current = findWeekById(id);

  if (!current) {
    throw new WeekNotFoundError();
  }

  const [, deleteError] = tryCatchSync(() => {
    db.delete(weeks).where(eq(weeks.id, id)).run();
  });

  if (deleteError) {
    throw deleteError;
  }
};
