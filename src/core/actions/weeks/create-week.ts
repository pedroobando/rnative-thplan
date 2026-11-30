import { db } from '@/core/db/connections/client';
import { type Week, weeks } from '@/core/db/schemas';
import { generateUuid, tryCatchSync } from '@/utils';

import { WeekNotFoundError } from './errors';
import type { CreateWeekInput } from './types';
import { validateWeekDateRange, validateWeekName, validateWeekNote } from './validation';
import { findWeekById } from './week-query';

/**
 * Crea una semana (microciclo) en la base de datos.
 *
 * Valida y normaliza antes de tocar la base de datos. El id lo genera la
 * propia acción (`generateUuid`) para poder releer la fila y devolverla.
 */
export const createWeek = (input: CreateWeekInput): Week => {
  const name = validateWeekName(input.name);
  const note = validateWeekNote(input.note);
  const { startDate, endDate } = validateWeekDateRange(input.startDate, input.endDate);

  const id = generateUuid();

  const [, insertError] = tryCatchSync(() => {
    db.insert(weeks)
      .values({
        id,
        name,
        note,
        startDate,
        endDate,
      })
      .run();
  });

  if (insertError) {
    throw insertError;
  }

  const created = findWeekById(id);

  if (!created) {
    throw new WeekNotFoundError();
  }

  return created;
};
