import { readAthleteRow, toProfile } from './athlete-row';
import type { AthleteProfile } from './types';

/** Perfil del atleta sin contraseña, o null si aún no está registrado. */
export const getAthlete = (): AthleteProfile | null => {
  const row = readAthleteRow();

  return row ? toProfile(row) : null;
};
