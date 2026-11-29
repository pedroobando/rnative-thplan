import { sql } from 'drizzle-orm';
import { check, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Perfil del atleta. La app es local y de un solo usuario, así que la tabla
 * es un singleton: como mucho una fila, con `id` fijo a 1.
 *
 * El CHECK en la base de datos garantiza el singleton aunque alguien inserte
 * a mano, y la PK impide una segunda fila con id 1 en una carrera de alta.
 *
 * Tabla: athlete
 */

/** Valores admitidos por la columna `sex`. */
export const ATHLETE_SEX_VALUES = [
  'female',
  'male',
  'other',
  'prefer_not_to_say',
] as const;

/** Sexo del atleta (opcional). */
export type AthleteSex = (typeof ATHLETE_SEX_VALUES)[number];

/** Valores admitidos por la columna `goal`. */
export const ATHLETE_GOAL_VALUES = [
  'lose_weight',
  'gain_mass',
  'endurance',
  'marathon',
  'general_health',
  'other',
] as const;

/** Objetivo de entrenamiento del atleta (opcional). */
export type AthleteGoal = (typeof ATHLETE_GOAL_VALUES)[number];

export const athlete = sqliteTable(
  'athlete',
  {
    id: integer().primaryKey().$type<1>(),
    fullName: text('full_name').notNull(),
    // Se guarda normalizado a minúsculas: el login compara sin distinguir mayúsculas.
    email: text().notNull(),
    phone: text().notNull(),
    // Solo el hash (formato `pbkdf2_sha256$...`). La contraseña en claro nunca se guarda.
    passwordHash: text('password_hash').notNull(),
    birthDate: text('birth_date'), // ISO: '1995-04-21'
    // Campos opcionales del perfil, añadidos en la migración 0002.
    sex: text('sex').$type<AthleteSex>(),
    heightCm: integer('height_cm'), // altura en centímetros
    weightKg: real('weight_kg'), // peso en kilogramos (decimal)
    goal: text('goal').$type<AthleteGoal>(),
    // Ruta local de la imagen de perfil (copia persistente, no una uri de caché).
    avatarUri: text('avatar_uri'),
    // Notas libres del atleta.
    notes: text('notes'),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text('updated_at')
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [check('athlete_singleton', sql`${t.id} = 1`)],
);

export type Athlete = typeof athlete.$inferSelect;
export type NewAthlete = typeof athlete.$inferInsert;
