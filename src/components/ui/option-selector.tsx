import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed/themed-text';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

/**
 * Selector de una opción entre varias, pensado para móvil.
 *
 * No es un `<select>` de web: son "chips" que fluyen en varias líneas, que
 * es el patrón que mejor funciona con el pulgar en pantallas estrechas y
 * que evita depender de un modal o de un picker nativo.
 *
 * Es presentacional: no sabe nada del dominio, solo recibe las opciones y
 * devuelve el valor elegido. Los errores le llegan por `error`.
 */

export type OptionSelectorOption = {
  value: string;
  label: string;
};

export type OptionSelectorProps = {
  /** Etiqueta del campo, mostrada encima de las opciones. */
  label: string;
  options: OptionSelectorOption[];
  /** Valor seleccionado actualmente (null si no hay ninguno). */
  value: string | null;
  onChange: (value: string) => void;
  /** Mensaje de error por campo (viene de la capa de acciones). */
  error?: string;
  /** Texto de ayuda cuando no hay error. */
  helperText?: string;
  disabled?: boolean;
};

export const OptionSelector = ({
  label,
  options,
  value,
  onChange,
  error,
  helperText,
  disabled = false,
}: OptionSelectorProps) => {
  const primary = useThemeColor(undefined, 'primary');
  const background = useThemeColor(undefined, 'background');
  const border = useThemeColor(undefined, 'border');
  const text = useThemeColor(undefined, 'text');

  const hint = error ?? helperText;

  return (
    <View className="gap-1.5">
      <ThemedText type="smallBold">{label}</ThemedText>

      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={option.label}
              className={[
                'rounded-full border px-3 py-2 active:opacity-70',
                disabled ? 'opacity-50' : '',
              ].join(' ')}
              style={{
                backgroundColor: selected ? primary : 'transparent',
                borderColor: selected ? primary : border,
              }}>
              <ThemedText
                type="small"
                style={{ color: selected ? background : text, fontWeight: selected ? '700' : '500' }}>
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {hint ? (
        <ThemedText type="small" themeColor={error ? 'danger' : 'secondary'}>
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
};
