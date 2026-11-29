import { create } from 'zustand';

import {
  type AthleteProfile,
  clearSessionToken,
  getAthlete,
  loginAthlete,
  readSessionRecord,
  registerAthlete,
  type RegisterAthleteInput,
  updateAthleteProfile,
  type UpdateAthleteProfileInput,
  writeSessionToken,
} from '@/core/actions';

/**
 * Estado de autenticación:
 * - `loading`: el store aún no se ha hidratado desde la base de datos.
 * - `no-athlete`: no hay perfil en el dispositivo -> hay que registrarse.
 * - `signed-out`: hay perfil, pero no hay sesión abierta -> hay que hacer login.
 * - `signed-in`: sesión abierta.
 */
export type AuthStatus = 'loading' | 'no-athlete' | 'signed-out' | 'signed-in';

export type AuthStore = {
  status: AuthStatus;
  /** Perfil sin contraseña. Null si no hay sesión abierta. */
  athlete: AthleteProfile | null;
  /**
   * Fecha de expiración de la sesión abierta (epoch en ms). Null si no hay
   * sesión. La sesión caduca pasado ese momento y hay que volver a hacer login.
   */
  sessionExpiresAt: number | null;
  /**
   * Lee el perfil y la sesión. Debe llamarse una vez las migraciones están
   * aplicadas. Es idempotente: las llamadas posteriores no hacen nada.
   */
  hydrate: () => void;
  /** Da de alta al atleta y abre sesión. Lanza los errores de la acción. */
  register: (input: RegisterAthleteInput) => void;
  /** Abre sesión comprobando credenciales. Lanza los errores de la acción. */
  signIn: (email: string, password: string) => void;
  /** Cierra la sesión y borra el token persistente. No toca el perfil. */
  signOut: () => void;
  /** Guarda el perfil editado. Lanza los errores de la acción. */
  updateProfile: (input: UpdateAthleteProfileInput) => void;
};

/**
 * Store global de sesión. No necesita provider: se importa desde cualquier
 * módulo. Las acciones lanzan errores y el hook que las llama los captura.
 *
 * No se lee la base de datos al crear el store: el módulo se evalúa antes de
 * que existan las tablas. La lectura inicial ocurre en `hydrate()`.
 */
export const useAuthStore = create<AuthStore>()((set, get) => ({
  status: 'loading',
  athlete: null,
  sessionExpiresAt: null,

  hydrate: () => {
    if (get().status !== 'loading') {
      return;
    }

    const existing = getAthlete();

    if (!existing) {
      set({ status: 'no-athlete', athlete: null, sessionExpiresAt: null });
      return;
    }

    // Hay perfil y además una sesión vigente: la sesión seguía abierta
    // cuando se cerró la app, así que se restaura sin pedir la contraseña.
    // Si la sesión caducó o SecureStore no está disponible (web),
    // `readSessionRecord` devuelve null y la app degrada a login manual.
    const record = readSessionRecord();

    set(
      record
        ? { status: 'signed-in', athlete: existing, sessionExpiresAt: record.expiresAt }
        : { status: 'signed-out', athlete: null, sessionExpiresAt: null }
    );
  },

  register: (input) => {
    const athlete = registerAthlete(input);

    // El token se guarda DESPUÉS del alta: si el registro falla, no queda
    // ninguna sesión abierta.
    writeSessionToken();
    set({ status: 'signed-in', athlete, sessionExpiresAt: readSessionRecord()?.expiresAt ?? null });
  },

  signIn: (email, password) => {
    const athlete = loginAthlete(email, password);

    writeSessionToken();
    set({ status: 'signed-in', athlete, sessionExpiresAt: readSessionRecord()?.expiresAt ?? null });
  },

  // Se borra el perfil de memoria al cerrar sesión: no debe quedar PII sin
  // sesión, y el token persistente se invalida para que no se restaure.
  signOut: () => {
    clearSessionToken();
    set({ status: 'signed-out', athlete: null, sessionExpiresAt: null });
  },

  updateProfile: (input) => {
    const athlete = updateAthleteProfile(input);

    set({ athlete });
  },
}));
