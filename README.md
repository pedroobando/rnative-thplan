# thplan

**thplan** es una app móvil para consultar y organizar tu plan de
entrenamiento: microciclos (semanas), días de entrenamiento y los bloques de
ejercicio de cada día.

Todo se guarda en el propio dispositivo, así que puedes abrir el plan aunque no
tengas conexión.

## Qué puedes hacer

- Ver tus **semanas de entrenamiento** ordenadas de la más reciente a la más
  antigua y saltar de una a otra.
- Consultar el **detalle de cada día**: si es un día de entrenamiento, de
  descanso o de carrera, con su título y sus indicaciones.
- Revisar los **bloques de cada sesión** (calentamiento, series, trote,
  intervalos, enfriamiento…) con su trabajo, ritmo objetivo, descansos y notas.
- Cambiar el **tema** de la app (claro, oscuro, ocean, emerald, orange) desde la
  pantalla *Temas*.

## Cómo probarlo

La app se ejecuta con Expo, así que solo necesitas Node y el `Expo Go` en tu
teléfono (o un emulador de iOS/Android).

```bash
bun install      # o npm install
bun run start    # o npm start
```

Sigue el QR que aparece en la terminal con la cámara del móvil y ya está. Si
prefieres emulador, usa `bun run ios`, `bun run android` o `bun run web`.

La primera vez, la pantalla **Home** ofrece cargar un *plan de ejemplo*
(Semanas 2 y 3) para que veas la pantalla *Plan* con datos. Ese botón solo
aparece en modo desarrollo.

## Un vistazo por dentro

- **Home** — punto de partida: accesos a Plan, Temas y los componentes de
  ejemplo.
- **Plan** — el corazón de la app: selector de semanas y detalle de los días.
- **Temas** — cambia el aspecto de la app al instante.

El resto del proyecto (base de datos, componentes y navegación) está en `src/`.
La carpeta `doc/` guarda notas de diseño que explican cómo está modelado el
plan.

## Estado del proyecto

thplan está en desarrollo: la lectura del plan ya funciona y se guarda de forma
persistente en el dispositivo, pero la creación y edición de semanas y sesiones
todavía no está implementada.

## Licencia

Ver el fichero [LICENSE](./LICENSE).
