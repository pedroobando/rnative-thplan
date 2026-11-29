import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { saveAvatarImage } from '@/core/actions';
import { tryCatch } from '@/utils';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';

/**
 * Selector de avatar.
 *
 * El componente pide la imagen al sistema (`expo-image-picker`) y la copia a
 * un directorio persistente a través de la acción `saveAvatarImage`: la copia
 * vive en la capa de acciones, no aquí. Motivo: la uri que devuelve el picker
 * apunta a la caché del sistema, que puede vaciarse en cualquier momento.
 */

export type AthleteAvatarPickerProps = {
  /** Ruta persistente de la imagen actual, o null si no hay avatar. */
  value: string | null;
  /** Recibe la nueva ruta (o null si el usuario quita el avatar). */
  onChange: (uri: string | null) => void;
  /** Mensaje de error por campo (viene de la capa de acciones). */
  error?: string;
  disabled?: boolean;
};

export const AthleteAvatarPicker = ({ value, onChange, error, disabled }: AthleteAvatarPickerProps) => {
  const [picking, setPicking] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);

  const pick = async () => {
    setPicking(true);
    setPickError(null);

    const [result, pickerError] = await tryCatch(
      ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      }),
    );

    setPicking(false);

    if (pickerError) {
      setPickError('No se pudo abrir la galería de imágenes.');
      return;
    }

    if (result.canceled) {
      return;
    }

    const picked = result.assets[0]?.uri;

    if (!picked) {
      return;
    }

    // La uri del picker es de caché: se copia a un directorio persistente.
    const persistent = saveAvatarImage(picked);

    if (!persistent) {
      setPickError('No se pudo guardar la imagen. Inténtalo de nuevo.');
      return;
    }

    onChange(persistent);
  };

  const clear = () => {
    // El archivo anterior se borra en la acción, SOLO cuando el guardado
    // termina bien: borrarlo aquí dejaría la BD apuntando a un archivo
    // inexistente si el usuario sale sin guardar.
    onChange(null);
  };

  const message = error ?? pickError;

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">Avatar</ThemedText>

      <View style={styles.row}>
        {value ? (
          <Image
            source={{ uri: value }}
            style={styles.preview}
            accessibilityLabel="Avatar del atleta"
            accessible
          />
        ) : (
          <View style={styles.placeholder}>
            <ThemedText type="small">Sin avatar</ThemedText>
          </View>
        )}

        <View style={styles.actions}>
          <ThemedPress
            type="default"
            onPress={() => void pick()}
            disabled={disabled || picking}
            accessibilityRole="button"
            accessibilityLabel="Elegir imagen de perfil">
            <ThemedText type="smallBold">
              {picking ? 'Abriendo…' : value ? 'Cambiar imagen' : 'Elegir imagen'}
            </ThemedText>
          </ThemedPress>

          {value ? (
            <ThemedPress
              type="default"
              onPress={clear}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel="Quitar avatar">
              <ThemedText type="smallBold">Quitar avatar</ThemedText>
            </ThemedPress>
          ) : null}
        </View>
      </View>

      {message ? (
        <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
          {message}
        </ThemedText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  preview: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  placeholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#888',
  },
  actions: {
    gap: 8,
    flexShrink: 1,
  },
});
