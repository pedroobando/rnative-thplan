import { desc } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type Week, weeks } from '@/core/db/schemas';

/**
 * Lee todas las semanas (sin sus días ni bloques), de la más reciente a la
 * más antigua: primero por `startDate` descendente y, a igualdad, por
 * `endDate` descendente.
 *
 * El driver de `drizzle-orm/expo-sqlite` es SÍNCRONO: `.all()`, nunca `await`.
 */
export const getWeeks = (): Week[] => {
  return db
    .select()
    .from(weeks)
    .orderBy(desc(weeks.startDate), desc(weeks.endDate))
    .all();
};
