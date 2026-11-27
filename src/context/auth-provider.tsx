import { createContext, type ReactNode, useCallback, useMemo, useState } from 'react';

import {
  type AthleteProfile,
  clearSessionToken,
  getAthlete,
  loginAthlete,
  readSessionToken,
  registerAthlete,
  type RegisterAthleteInput,
  updateAthleteProfile,
  type UpdateAthleteProfileInput,
  writeSessionToken,
} from '@/core/actions';

/**
 * Estado de autenticación:
 * - `no-athlete`: no hay perfil en el dispositivo -> hay que registrarse.
 * - `signed-out`: hay perfil, pero no hay sesión abierta -> hay que hacer login.
 * - `signed-in`: sesión abierta.
 */
export type AuthStatus = 'no-athlete' | 'signed-out' | 'signed-in';

export type AuthContextValue = {
  status: AuthStatus;
  /** Perfil sin contraseña. Null si no hay sesión abierta. */
  athlete: AthleteProfile | null;
  /** Da de alta al atleta y abre sesión. Lanza los errores de la acción. */
  register: (input: RegisterAthleteInput) => void;
  /** Abre sesión comprobando credenciales. Lanza los errores de la acción. */
  signIn: (email: string, password: string) => void;
  /** Cierra la sesión y borra el token persistente. No toca el perfil. */
  signOut: () => void;
  /** Guarda el perfil editado. Lanza los errores de la acción. */
  updateProfile: (input: UpdateAthleteProfileInput) => void;
};

type AuthState = {
  status: AuthStatus;
  athlete: AthleteProfile | null;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Proveedor de sesión. Las acciones lanzan errores y el hook del formulario
 * que llama las captura: aquí no se traga ninguno.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  // Lectura síncrona al montar: el gate de rutas necesita el estado de sesión en el primer render.
  const [state, setState] = useState<AuthState>(() => {
    const existing = getAthlete();

    if (!existing) {
      return { status: 'no-athlete', athlete: null };
    }

    // Hay perfil y además un token en SecureStore: la sesión seguía abierta
    // cuando se cerró la app, así que se restaura sin pedir la contraseña.
    // Si SecureStore no está disponible (web), `readSessionToken` devuelve null
    // y la app degrada a login manual.
    const token = readSessionToken();

    return token ? { status: 'signed-in', athlete: existing } : { status: 'signed-out', athlete: null };
  });

  const register = useCallback((input: RegisterAthleteInput) => {
    const athlete = registerAthlete(input);

    // El token se guarda DESPUÉS del alta: si el registro falla, no queda
    // ninguna sesión abierta.
    writeSessionToken();
    setState({ status: 'signed-in', athlete });
  }, []);

  const signIn = useCallback((email: string, password: string) => {
    const athlete = loginAthlete(email, password);

    writeSessionToken();
    setState({ status: 'signed-in', athlete });
  }, []);

  // Se borra el perfil de memoria al cerrar sesión: no debe quedar PII sin
  // sesión, y el token persistente se invalida para que no se restaure.
  const signOut = useCallback(() => {
    clearSessionToken();
    setState({ status: 'signed-out', athlete: null });
  }, []);

  const updateProfile = useCallback((input: UpdateAthleteProfileInput) => {
    const athlete = updateAthleteProfile(input);

    setState((previous) => ({ ...previous, athlete }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      athlete: state.athlete,
      register,
      signIn,
      signOut,
      updateProfile,
    }),
    [state, register, signIn, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
