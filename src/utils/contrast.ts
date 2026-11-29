/**
 * Contraste de color.
 *
 * Un texto "de superficie" (el token `text`) no siempre se lee bien sobre un
 * fondo de color: por ejemplo, texto negro sobre el violeta `primary` en
 * modo claro, o texto blanco sobre el mismo violeta en modo oscuro.
 *
 * Estas funciones calculan qué color (negro o blanco) contrasta más con un
 * fondo dado, siguiendo la fórmula de luminancia relativa de WCAG 2.1.
 */

/** Convierte un color hexadecimal o `rgb()` a sus canales RGB. */
const parseColor = (color: string): [number, number, number] | null => {
  const value = color.trim().toLowerCase();

  // #rgb
  const shortHex = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(value);
  if (shortHex) {
    return [0, 1, 2].map((index) => parseInt(`${shortHex[index]}${shortHex[index]}`, 16)) as [
      number,
      number,
      number,
    ];
  }

  // #rrggbb o #rrggbbaa
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/.exec(value);
  if (hex) {
    return [hex[1], hex[2], hex[3]].map((channel) => parseInt(channel, 16)) as [
      number,
      number,
      number,
    ];
  }

  // rgb() / rgba()
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(value);
  if (rgb) {
    return [rgb[1], rgb[2], rgb[3]].map(Number) as [number, number, number];
  }

  return null;
};

/** Luminancia relativa de un color (WCAG 2.1). */
const relativeLuminance = (color: string): number => {
  const channels = parseColor(color);

  if (!channels) {
    // Si no se puede interpretar el color se asume que es claro: es el caso
    // más conservador para no dejar texto negro sobre fondo negro.
    return 1;
  }

  const [r, g, b] = channels.map((channel) => {
    const normalized = channel / 255;

    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Ratio de contraste entre dos colores (1 a 21). */
export const getContrastRatio = (foreground: string, background: string): number => {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));

  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Devuelve el color de texto (negro o blanco) que mejor contrasta con el
 * fondo indicado. Se usa para el contenido de superficies de color: botones
 * primarios, insignias, etc.
 */
export const getReadableTextColor = (background: string): string => {
  const white = '#ffffff';
  const black = '#000000';

  return getContrastRatio(white, background) >= getContrastRatio(black, background) ? white : black;
};
