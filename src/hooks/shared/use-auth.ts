import { type AuthStore, useAuthStore } from '@/store';

/**
 * Estado y acciones de sesión desde el store global de zustand.
 * Para suscribirse solo a una parte del estado, usar `useAuthStore` con selector.
 */
export const useAuth = (): AuthStore => {
  return useAuthStore();
};
