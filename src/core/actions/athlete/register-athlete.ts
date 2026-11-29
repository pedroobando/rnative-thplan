import { db } from '@/core/db/connections/client';
import { athlete } from '@/core/db/schemas';
import { generateSalt, hashPassword } from '@/core/security';
import { tryCatchSync } from '@/utils';

import { ATHLETE_ID, readAthleteRow, toProfile } from './athlete-row';
import { AthleteAlreadyExistsError } from './errors';
import type { AthleteProfile, RegisterAthleteInput } from './types';
import {
  validateAvatarUri,
  validateBirthDate,
  validateEmail,
  validateFullName,
  validateGoal,
  validateHeightCm,
  validateNotes,
  validatePassword,
  validatePhone,
  validateSex,
  validateWeightKg,
} from './validation';

/**
 * Da de alta al atleta único del dispositivo.
 *
 * Valida y normaliza todo antes de tocar la base de datos. La contraseña se
 * hashea aquí y solo el hash llega a SQLite.
 *
 * Si ya hay atleta lanza `AthleteAlreadyExistsError`. Además, si la inserción
 * falla por la PK (dos altas casi simultáneas), se traduce al mismo error:
 * así la UI no tiene que distinguir la carrera del caso normal.
 */
export const registerAthlete = (input: RegisterAthleteInput): AthleteProfile => {
  if (readAthleteRow()) {
    throw new AthleteAlreadyExistsError();
  }

  const fullName = validateFullName(input.fullName);
  const email = validateEmail(input.email);
  const phone = validatePhone(input.phone);
  validatePassword(input.password);
  const birthDate = validateBirthDate(input.birthDate);
  const sex = validateSex(input.sex);
  const heightCm = validateHeightCm(input.heightCm);
  const weightKg = validateWeightKg(input.weightKg);
  const goal = validateGoal(input.goal);
  const avatarUri = validateAvatarUri(input.avatarUri);
  const notes = validateNotes(input.notes);

  // Salt aleatorio por registro (ver generateSalt); la contraseña nunca se guarda en claro.
  const passwordHash = hashPassword(input.password, generateSalt());

  const [, insertError] = tryCatchSync(() => {
    db.insert(athlete)
      .values({
        id: ATHLETE_ID,
        fullName,
        email,
        phone,
        passwordHash,
        birthDate,
        sex,
        heightCm,
        weightKg,
        goal,
        avatarUri,
        notes,
      })
      .run();
  });

  if (insertError) {
    // Si ya aparece una fila, la causa es la carrera de la PK: es "ya existe".
    if (readAthleteRow()) {
      throw new AthleteAlreadyExistsError();
    }

    throw insertError;
  }

  const row = readAthleteRow();

  if (!row) {
    throw new Error('El atleta no se pudo leer tras el alta.');
  }

  return toProfile(row);
};
