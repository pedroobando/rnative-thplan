import { Redirect } from 'expo-router';

/**
 * Ruta de la pestaña "Plan". El tab bar intercepta su pulsación y navega a
 * `/weeks`; este redirect cubre el caso de que la ruta se abra directamente.
 */
export default function BackTabScreen() {
  return <Redirect href="/weeks" />;
}
