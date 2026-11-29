import { eq, sql } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type Athlete, athlete } from '@/core/db/schemas';

import type { AthleteProfile } from './types';

/** Id fijo del singleton (ver el CHECK de la tabla `athlete`). */
export const ATHLETE_ID = 1 as const;

/**
 * Lee la fila completa, CON `passwordHash`. Solo para uso interno de las
 * acciones; nunca se devuelve a la capa de presentación.
 */
export const readAthleteRow = (): Athlete | null => {
  const rows = db.select().from(athlete).where(eq(athlete.id, ATHLETE_ID)).limit(1).all();

  return rows[0] ?? null;
};

/** Expresión SQL para `updated_at`, usando el mismo reloj que el DEFAULT de la tabla. */
export const nowExpression = sql`(datetime('now'))`;

/** Quita `passwordHash` antes de salir de la capa de acciones. */
export const toProfile = (row: Athlete): AthleteProfile => {
  const {
    id,
    fullName,
    email,
    phone,
    birthDate,
    sex,
    heightCm,
    weightKg,
    goal,
    avatarUri,
    notes,
    createdAt,
    updatedAt,
  } = row;

  return {
    id,
    fullName,
    email,
    phone,
    birthDate,
    sex: sex ?? null,
    heightCm: heightCm ?? null,
    weightKg: weightKg ?? null,
    goal: goal ?? null,
    avatarUri: avatarUri ?? null,
    notes: notes ?? null,
    createdAt,
    updatedAt,
  };
};
