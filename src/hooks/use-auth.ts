import { useContext } from 'react';

import { AuthContext, type AuthContextValue } from '@/context';

/** Estado y acciones de sesión. Debe usarse dentro de `AuthProvider`. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  }

  return context;
}
