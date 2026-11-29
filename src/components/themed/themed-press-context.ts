import { createContext } from 'react';

/**
 * Color de texto para el contenido de un `ThemedPress` con fondo de color.
 *
 * `null` significa "no hay superficie de color": el texto usa el token `text`
 * normal. Cuando hay superficie (botón primario, secundario...), el valor es
 * el color que contrasta con ese fondo, para que la etiqueta se lea igual en
 * modo claro y en modo oscuro.
 */
export const ThemedPressColorContext = createContext<string | null>(null);
