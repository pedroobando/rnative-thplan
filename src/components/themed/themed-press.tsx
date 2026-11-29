import { Pressable, type PressableProps } from 'react-native';

import { ThemedPressColorContext } from '@/components/themed/themed-press-context';
import { type ThemeColorToken } from '@/constants/theme';
import { useThemeColor } from '@/hooks/shared/use-theme-color';
import { getReadableTextColor } from '@/utils/contrast';

/**
 * Variantes de color del botón. Los nombres (salvo `default`) corresponden a
 * tokens de `src/global.css`, por lo que siguen el tema activo (light, dark,
 * ocean, emerald, orange). `default` es el botón neutro: fondo `background`,
 * borde `border` y contenido `text` (a cargo de quien pase los children).
 */
export type ThemedPressType =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'danger';

export type ThemedPressProps = PressableProps & {
  /** Variante de color. Por defecto: 'default'. */
  type?: ThemedPressType;
  /** Clases de Uniwind/Tailwind que se añaden a las de la variante. */
  className?: string;
};

const baseClassName = 'flex-row items-center justify-center rounded-lg px-4 py-3';

const stateClassName = 'active:opacity-80 active:scale-95 disabled:opacity-50';

const typeClassName: Record<ThemedPressType, string> = {
  default: 'border border-border bg-background active:bg-border/40',
  primary: 'bg-primary active:bg-primary/80',
  secondary: 'bg-secondary active:bg-secondary/80',
  tertiary: 'bg-tertiary active:bg-tertiary/80',
  success: 'bg-success active:bg-success/80',
  danger: 'bg-danger active:bg-danger/80',
};

/**
 * Token de fondo de cada variante. `default` no tiene: su fondo es el del
 * tema y el texto va con el token `text`.
 */
const fillTokenByType: Record<ThemedPressType, ThemeColorToken | null> = {
  default: null,
  primary: 'primary',
  secondary: 'secondary',
  tertiary: 'tertiary',
  success: 'success',
  danger: 'danger',
};

/**
 * `Pressable` con estilos del tema y feedback visual al presionar.
 * Acepta todas las props de `Pressable` (incluidos `onPress`, `style` como
 * función, `children` como función y `ref`) y `className` de Uniwind.
 *
 * En las variantes con fondo de color, el texto que contenga (un `ThemedText`)
 * recibe automáticamente un color que contrasta con ese fondo: el token
 * `text` no es legible sobre `primary` ni en modo claro ni en modo oscuro.
 */
export const ThemedPress = ({
  type = 'default',
  className,
  accessibilityRole = 'button',
  ...rest
}: ThemedPressProps) => {
  return (
    <ThemedPressContent
      type={type}
      className={className}
      accessibilityRole={accessibilityRole}
      {...rest}
    />
  );
};

/**
 * Componente interno: separa el cálculo del color de contraste para poder
 * llamar a los hooks sin condiciones.
 */
const ThemedPressContent = ({
  type,
  className,
  accessibilityRole,
  ...rest
}: ThemedPressProps & { type: ThemedPressType }) => {
  const fillToken = fillTokenByType[type];
  const fillColor = useThemeColor(undefined, fillToken ?? 'background');

  // Con superficie de color, el texto se fuerza al color legible sobre ella.
  const onFill = fillToken && fillColor ? getReadableTextColor(fillColor) : null;

  return (
    <ThemedPressColorContext.Provider value={onFill}>
      <Pressable
        accessibilityRole={accessibilityRole}
        className={[baseClassName, typeClassName[type], stateClassName, className]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
    </ThemedPressColorContext.Provider>
  );
};
