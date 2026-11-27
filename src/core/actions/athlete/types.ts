import type { AthleteGoal, AthleteSex } from '@/core/db/schemas';

/**
 * Perfil del atleta tal y como lo ve la UI.
 *
 * NUNCA incluye `passwordHash`: la capa de acciones es la única que conoce el
 * hash y lo quita antes de devolver nada.
 */
export type AthleteProfile = {
  id: 1;
  fullName: string;
  email: string;
  phone: string;
  /** 'YYYY-MM-DD' o null si el atleta no la ha indicado. */
  birthDate: string | null;
  sex: AthleteSex | null;
  /** Altura en centímetros, o null si no se ha indicado. */
  heightCm: number | null;
  /** Peso en kilogramos, o null si no se ha indicado. */
  weightKg: number | null;
  goal: AthleteGoal | null;
  /** Ruta local de la imagen de perfil, o null si no hay avatar. */
  avatarUri: string | null;
  /** Notas libres del atleta, o null si no ha escrito ninguna. */
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

/**
 * Datos para dar de alta al atleta (incluye la contraseña en claro, solo de
 * entrada). Los campos nuevos son opcionales: el alta pide lo mínimo.
 */
export type RegisterAthleteInput = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  birthDate?: string | null;
  sex?: string | null;
  heightCm?: string | number | null;
  weightKg?: string | number | null;
  goal?: string | null;
  avatarUri?: string | null;
  notes?: string | null;
};

/**
 * Datos editables del perfil. La contraseña no se cambia desde aquí.
 *
 * `sex` y `goal` llegan como texto porque los selectores de la UI los
 * escriben; la acción los valida y los reduce al valor controlado.
 */
export type UpdateAthleteProfileInput = {
  fullName: string;
  email: string;
  phone: string;
  birthDate?: string | null;
  sex?: string | null;
  heightCm?: string | number | null;
  weightKg?: string | number | null;
  goal?: string | null;
  avatarUri?: string | null;
  notes?: string | null;
};

export type { AthleteGoal, AthleteSex };
