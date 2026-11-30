import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type Week, weeks } from '@/core/db/schemas';

/**
 * Lecturas auxiliares del CRUD de semanas.
 *
 * El driver de `drizzle-orm/expo-sqlite` es SÍNCRONO: `.all()` / `.sync()`,
 * nunca `await`.
 */

/** Busca una semana por id. Devuelve null si no existe. */
export const findWeekById = (id: string): Week | null => {
  return db.select().from(weeks).where(eq(weeks.id, id)).all()[0] ?? null;
};
