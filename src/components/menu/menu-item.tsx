import { Ionicons } from '@expo/vector-icons';
import { Link, type Href } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { useThemeColor } from '@/hooks/shared/use-theme-color';

export type MenuItemProps = {
  /** Nombre de icono de Ionicons (variante outline). */
  icon: ComponentProps<typeof Ionicons>['name'];
  /** Texto de la opción. */
  label: string;
  /** Ruta a la que navega. Si se omite, se usa `onPress`. */
  href?: Href;
  /** Acción a ejecutar al pulsar (p. ej. cerrar sesión). */
  onPress?: () => void;
  /** Muestra la opción en color de peligro (acciones destructivas). */
  destructive?: boolean;
};

/**
 * Fila de navegación del menú: icono, texto y chevron.
 *
 * Con `href` funciona como enlace de Expo Router; sin él, ejecuta `onPress`.
 */
export const MenuItem = ({ icon, label, href, onPress, destructive = false }: MenuItemProps) => {
  const text = useThemeColor(undefined, 'text');
  const danger = useThemeColor(undefined, 'danger');
  const color = destructive ? danger : text;

  const content = (
    <>
      <Ionicons name={icon} size={22} color={color} />
      <ThemedText type="default" style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </ThemedText>
      {destructive ? null : <Ionicons name="chevron-forward" size={18} color={text} />}
    </>
  );

  if (href) {
    return (
      <Link href={href} asChild>
        <ThemedPress className="justify-start gap-3.5 py-3" accessibilityLabel={label}>
          {content}
        </ThemedPress>
      </Link>
    );
  }

  return (
    <ThemedPress
      className="justify-start gap-3.5 py-3"
      onPress={onPress}
      accessibilityLabel={label}>
      {content}
    </ThemedPress>
  );
};

const styles = StyleSheet.create({
  label: {
    flex: 1,
  },
});
