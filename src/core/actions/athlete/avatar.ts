import { Directory, File, Paths } from 'expo-file-system';

import { tryCatchSync } from '@/utils';

/**
 * Avatar del atleta: copia la imagen elegida a un directorio persistente.
 *
 * Por qué copiar: `expo-image-picker` devuelve una uri en el directorio de
 * CACHÉ del sistema, que Android/iOS pueden borrar cuando falta espacio. Una
 * ruta de caché no sobrevive a un reinicio, así que un avatar guardado ahí
 * desaparecería solo. Por eso la imagen se copia a `Paths.document`
 * (directorio de documentos de la app), que sí persiste entre arranques.
 *
 * Se usa la API nueva de `expo-file-system` (`File`, `Directory`, `Paths`),
 * que en SDK 54+ sustituyó a la antigua (`copyAsync`, `documentDirectory`).
 */

const AVATAR_DIRECTORY = 'avatars';

/**
 * Copia la imagen elegida a un directorio persistente y devuelve su ruta.
 *
 * Devuelve null si no se ha podido copiar (por ejemplo, en web, donde
 * `expo-file-system` no está soportado, o si la uri de origen no es legible).
 */
export const saveAvatarImage = (pickedUri: string): string | null => {
  const [uri] = tryCatchSync(() => {
    const source = new File(pickedUri);

    const directory = new Directory(Paths.document, AVATAR_DIRECTORY);

    if (!directory.exists) {
      directory.create({ intermediates: true, idempotent: true });
    }

    // La extensión se copia de la origen: un PNG no debe guardarse como .jpg.
    const extension = source.extension || '.jpg';
    const destination = new File(directory, `avatar-${Date.now()}${extension}`);

    source.copySync(destination, { overwrite: true });

    return destination.uri;
  });

  // Sin copia persistente no hay avatar: mejor no guardarlo que guardar una
  // ruta que desaparecerá en el próximo reinicio.
  return uri;
};

/**
 * Borra la imagen del avatar del disco.
 *
 * Los fallos se ignoran: que el archivo siga ahí es inofensivo, y no debe
 * impedir al usuario cambiar o quitar su avatar.
 */
export const removeAvatarImage = (uri: string | null | undefined): void => {
  if (!uri) {
    return;
  }

  // Borrado best-effort: si falla, el archivo sobra pero no pasa nada.
  tryCatchSync(() => {
    const file = new File(uri);

    if (file.exists) {
      file.delete();
    }
  });
};
