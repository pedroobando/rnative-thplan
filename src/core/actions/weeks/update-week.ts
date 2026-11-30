import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type Week, weeks } from '@/core/db/schemas';
import { tryCatchSync } from '@/utils';

import { WeekNotFoundError } from './errors';
import type { UpdateWeekInput } from './types';
import { validateWeekDateRange, validateWeekName, validateWeekNote } from './validation';
import { findWeekById } from './week-query';

/**
 * Edita una semana (microciclo).
 *
 * Solo se tocan los campos que llegan en el input: el resto se conserva.
 * Si el id no existe lanza `WeekNotFoundError`.
 */
export const updateWeek = (id: string, input: UpdateWeekInput): Week => {
  const current = findWeekById(id);

  if (!current) {
    throw new WeekNotFoundError();
  }

  const name = input.name === undefined || input.name === null
    ? current.name
    : validateWeekName(input.name);
  const note = input.note === undefined ? current.note : validateWeekNote(input.note);

  // Las fechas se validan siempre juntas: el rango final tiene que ser coherente.
  const { startDate, endDate } = validateWeekDateRange(
    input.startDate === undefined || input.startDate === null ? current.startDate : input.startDate,
    input.endDate === undefined || input.endDate === null ? current.endDate : input.endDate,
  );

  const [, updateError] = tryCatchSync(() => {
    db.update(weeks)
      .set({ name, note, startDate, endDate })
      .where(eq(weeks.id, id))
      .run();
  });

  if (updateError) {
    throw updateError;
  }

  const updated = findWeekById(id);

  if (!updated) {
    throw new WeekNotFoundError();
  }

  return updated;
};
