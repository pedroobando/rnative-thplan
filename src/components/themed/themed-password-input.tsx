import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { ThemedInput, type ThemedInputProps } from '@/components/themed/themed-input';
import { useThemeColor } from '@/hooks';

export type ThemedPasswordInputProps = Omit<ThemedInputProps, 'secureTextEntry' | 'rightElement'>;

/**
 * `ThemedPasswordInput` — `ThemedInput` con un botón para mostrar/ocultar la contraseña.
 *
 * Se construye por composición: delega todo el aspecto en `ThemedInput` y solo
 * aporta el `rightElement` y el `secureTextEntry` controlado.
 *
 * ```tsx
 * <ThemedPasswordInput label="Contraseña" value={password} onChangeText={setPassword} />
 * ```
 */
export const ThemedPasswordInput = ({
  editable = true,
  readOnly = false,
  ...rest
}: ThemedPasswordInputProps) => {
  // La visibilidad es estado interno del campo: la pantalla no necesita conocerla.
  const [visible, setVisible] = useState(false);
  const iconColor = useThemeColor(undefined, 'text');
  const disabled = !editable || readOnly;

  // `ref` no se desestructura aquí: en React 19 llega como prop normal y viaja
  // en `rest` hasta el `TextInput`, así que `field.ref` de React Hook Form sigue funcionando.
  return (
    <ThemedInput
      {...rest}
      editable={editable}
      readOnly={readOnly}
      secureTextEntry={!visible}
      rightElement={
        <Pressable
          onPress={() => setVisible((current) => !current)}
          disabled={disabled}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          accessibilityState={{ disabled }}>
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={iconColor} />
        </Pressable>
      }
    />
  );
};
