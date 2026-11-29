import { Ionicons } from '@expo/vector-icons';
import { Link, type Href } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type MenuProfileCardProps = {
  /** Nombre completo del atleta en sesión. */
  name: string;
  /** Correo del atleta, mostrado como dato secundario. */
  email: string;
  /** Ruta local de la foto de perfil, o null si no hay avatar. */
  avatarUri: string | null;
  /** Ruta a la que lleva la tarjeta. Por defecto, el perfil. */
  href?: Href;
};

/**
 * Tarjeta superior del menú: foto y nombre del atleta.
 *
 * Si no hay foto se muestra un icono de persona sobre el color primario del
 * tema. Toda la tarjeta es pulsable y abre la pantalla de perfil.
 */
export const MenuProfileCard = ({
  name,
  email,
  avatarUri,
  href = '/profile',
}: MenuProfileCardProps) => {
  const border = useThemeColor(undefined, 'border');
  const primary = useThemeColor(undefined, 'primary');
  const text = useThemeColor(undefined, 'text');

  return (
    <Link href={href} asChild>
      <ThemedPress
        className="justify-start"
        style={StyleSheet.flatten([styles.card, { borderColor: border }])}
        accessibilityLabel={`Ver perfil de ${name}`}>
        <View style={[styles.avatar, { borderColor: border, backgroundColor: primary }]}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} accessible={false} />
          ) : (
            <Ionicons name="person" size={28} color="#ffffff" />
          )}
        </View>

        <View style={styles.info}>
          <ThemedText type="semiBold" numberOfLines={1}>
            {name}
          </ThemedText>
          <ThemedText type="small" style={styles.muted} numberOfLines={1}>
            {email}
          </ThemedText>
        </View>

        <Ionicons name="chevron-forward" size={18} color={text} />
      </ThemedPress>
    </Link>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  muted: {
    opacity: 0.65,
  },
});
