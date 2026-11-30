This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Agentes del proyecto (sub-agentes)

Este repo define un equipo de sub-agentes en `.pi/agents/` (requiere la
extensión `@tintinweb/pi-subagents`). Está prohibido inventarse nombres que
no existan ahí.

| Agente | Rol | Escribe |
|---|---|---|
| `claude` | Coordinador y analista: divide tareas, delega y revisa resultados. No escribe código | No |
| `developer` | Escribe o modifica código en tareas puntuales y pequeñas que le delega `claude` | Sí |
| `buscador` | Investiga en la web y lee documentación o URLs. Solo lectura | No |
| `elbash` | Ejecuta comandos de terminal: tests, lint, tipado, builds y `ls` | No |

Uso típico: «usa @claude para añadir la pantalla de semana». `claude` delega
en `developer`, `buscador` y `elbash`; solo `developer` modifica archivos.

### Regla del branch (obligatoria)

Todo el trabajo —incluido el que implica a `claude`— se hace en un branch de
trabajo, nunca en `main`. Ver la regla global «Nunca escribas ni modifiques
código en `main`» en la sección `## Rules`. En resumen:

```bash
git checkout -b feature/<slug-descriptivo>
```

- El branch se crea una vez por tarea, antes de delegar en `claude`.
- Los sub-agentes no commitean: dejan los cambios en el working tree y
  el commit lo hace el agente principal tras revisar el informe.


## Rules

- **Nunca escribas ni modifiques código en `main`.** Antes de cualquier cambio
  (editar, crear o borrar archivos) comprueba la rama activa con
  `git branch --show-current`. Si es `main`, crea primero un branch de trabajo:
  `git checkout -b feature/<slug-descriptivo>` y haz todos los cambios ahí.
  Esta regla aplica a todo el trabajo, incluidos los sub-agentes, y solo
  exceptúa la redacción de documentación o preguntas al usuario.
- **Nunca hagas commits.** El agente principal controla el histórico: deja
  los cambios en el working tree y los reporta.

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Convenciones de código

- **Utilidades:** todas las funciones genéricas o útiles para la aplicación van en la carpeta `src/utils/`.
- **Arrow functions:** todas las funciones se escriben siempre como arrow function, con `export const`. Ejemplo: `export const color = (): void => {}`.
- **Captura de errores:** siempre que sea necesario capturar errores, usar `tryCatch` (promesas) o `tryCatchSync` (código síncrono) de `src/utils/try-catch.ts`. Devuelven `[data, null]` o `[null, error]`; no usar `try/catch` directamente.
- **Estado global y específico:** para manejar estados (generales o específicos) se usa **Zustand**. Cada store va en `src/store/[storeName]/`, y dentro de esa carpeta van sus archivos.
- **Hooks:** los hooks van en `src/hooks/[name]/`, donde `[name]` es el procedimiento o pantalla donde se utilizan. Los hooks globales (auth, tema) van en `src/hooks/shared/`. Nunca se colocan directamente en la raíz de `src/hooks/` (el `index.ts` barrel es la única excepción).
- **Constantes de mensajes:** los textos de error compartidos van en `src/constants/`.

### Excepciones

- **Pantallas (`src/app/**`):** las pantallas, y los layouts de ruta, siempre se declaran como `export default function [screenName]() {...}`. Es la única excepción a la regla de arrow functions. Los helpers internos de esos archivos (componentes no exportados) sí son arrow functions.
- **Clases de error (`src/core/actions/athlete/errors.ts`):** son clases porque los hooks necesitan `instanceof` para distinguir errores de dominio.

## Flujo de datos de las pantallas

Cadena obligatoria:

`pantalla (src/app/**) → hook (src/hooks/[name]/) → store (src/store/[storeName]/) → acciones (src/core/actions/) → db (src/core/db/)`

- **Pantallas** (`src/app/**`): solo UI. Consumen hooks desde el barrel `@/hooks`. Su estado efímero (formularios, desplegables, selección temporal) vive en `useState`.
- **Hooks** (`src/hooks/[name]/`): deciden cuándo leer (p. ej. `useFocusEffect` para releer al enfocar) y qué derivar para la pantalla. No contienen consultas.
- **Stores** (`src/store/[storeName]/`, Zustand): estado compartido entre pantallas, con `loading` y `error`. Llaman a `core/actions` y capturan sus errores.
- **Acciones** (`src/core/actions/`): única capa que usa `db`. Son síncronas (el driver `expo-sqlite` de drizzle lo es: `.sync()` / `.all()`, nunca `await`) y devuelven datos tipados.
- **Db** (`src/core/db/`): conexión y schemas. Solo la usan las acciones.

### Reglas

- Ninguna pantalla importa `@/core/db`, `drizzle-orm` ni `expo-sqlite`.
- Las lecturas pasan siempre por `core/actions`.
- Estado compartido en Zustand; estado efímero en la pantalla.
- Los errores de dominio son clases en `src/core/actions/athlete/errors.ts`; los hooks los distinguen con `instanceof`.
- Los errores de infraestructura se capturan con `tryCatch` / `tryCatchSync` de `src/utils/try-catch.ts`, nunca con `try/catch` directo.
- Excepción documentada: `src/hooks/root-layout/use-database-migrations.ts` usa `db` para ejecutar las migraciones al arrancar.

### Acciones existentes

- `athlete/`: `getAthlete` (perfil o `null`), `registerAthlete`, `loginAthlete`, `updateAthleteProfile`; sesión (`readSessionToken`, `writeSessionToken`, `clearSessionToken`); avatar (`saveAvatarImage`, `removeAvatarImage`); validaciones de formulario (`validation.ts`).
- `weeks/`: `getWeeksPlan` (semanas → días → bloques); `hasSeededPlan` y `seedExamplePlan` (plan de ejemplo).
- `exercises/`: `getExerciseTypes` (catálogo de ejercicios).
- `workouts/`: `getWorkoutDay` (un día por id).

### Ejemplo real: semanas

`src/app/(app)/weeks/index.tsx` → `useWeeksPlan()` (`src/hooks/weeks/use-weeks-plan.ts`, relee con `useFocusEffect`) → `useWeeksStore.load()` (`src/store/weeks/weeks-store.ts`) → `getWeeksPlan()` (`src/core/actions/weeks/get-weeks-plan.ts`) → `db` (`src/core/db/connections/client.ts`).

- La semana elegida por el usuario (`selectedWeekId`) vive en el store; la semana visible se deriva en el hook.
- Los días desplegados son estado efímero y viven en la pantalla con `useState`.
