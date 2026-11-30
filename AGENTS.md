This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

El proyecto usa **bun** como gestor de paquetes (`bun.lock` presente). Ejecuta
las CLIs con `bunx` y las instalaciones con `bun`: nunca uses `npx`, `npm`,
`yarn` ni `pnpm`.

```bash
bunx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
bunx expo start              # start the dev server
bunx expo lint               # lint
bunx tsc --noEmit            # typecheck
bunx expo-doctor             # diagnose dependency and config issues
bunx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. This project uses bun, so run the EAS CLI as `bunx eas-cli <command>` and substitute it for the bare `eas` in the docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Agentes del proyecto (sub-agentes)

Este repo define un equipo de sub-agentes en `.pi/agents/` (requiere la
extensión `@tintinweb/pi-subagents`). Está prohibido inventarse nombres que
no existan ahí.

| Agente | Rol | Escribe | Cuándo delegar |
|---|---|---|---|
| `claude` | Coordinador y analista: divide tareas, delega y revisa resultados. No escribe código | No | Punto de entrada para tareas complejas o con varias piezas |
| `developer` | Escribe o modifica código en tareas puntuales y pequeñas que le delega `claude` | Sí | Cambio de código concreto (uno o pocos archivos) |
| `buscador` | Investiga en la web y lee documentación o URLs. Solo lectura | No | Falta información externa (docs de librerías, APIs, Expo) |
| `elbash` | Ejecuta comandos de terminal: tests, lint, tipado, builds y `ls` | No | Verificación y comandos de terminal (tests, lint, `tsc`, builds) |

Uso típico: «usa @claude para añadir la pantalla de tipos de ejercicio».

`claude` delega en los tres sub-agentes: `developer` para el código,
`buscador` para la información externa y `elbash` para la terminal (tests,
lint, tipado, builds). Solo `developer` modifica archivos.

### Regla del branch (obligatoria)

Todo el trabajo —incluido el que implica a `claude`— se hace en un branch de
trabajo, nunca en `main`. Ver la regla global «Nunca escribas ni modifiques
código en `main`» en la sección `## Rules`. En resumen:

```bash
git checkout -b feature/<slug-descriptivo>
```

- El branch se crea una vez por tarea, antes de delegar en `claude`.
- Los sub-agentes no commitean: dejan los cambios en el working tree para que
  los revise el agente principal. **Ningún agente hace commits: solo el
  usuario.**


## Rules

- **Nunca escribas ni modifiques código en `main`.** Antes de cualquier cambio
  (editar, crear o borrar archivos) comprueba la rama activa con
  `git branch --show-current`. Si es `main`, crea primero un branch de trabajo:
  `git checkout -b feature/<slug-descriptivo>` y haz todos los cambios ahí.
  Esta regla aplica a todo el trabajo, incluidos los sub-agentes y la edición
  de documentación (`AGENTS.md`, `doc/`). La única excepción son las
  respuestas al usuario que no modifican archivos.
- **Nunca hagas commits: solo el usuario hace los commits.** Ningún agente
  (ni el principal ni los sub-agentes) commitea: deja los cambios en el
  working tree y los reporta.
- **Usa bun, no npm.** Gestor de paquetes: `bun`. CLIs: `bunx`. Nunca `npx`,
  `npm`, `yarn` ni `pnpm`.

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `bunx expo run:ios|android` locally, or `bunx eas-cli build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Convenciones de código

- **Utilidades:** todas las funciones genéricas o útiles para la aplicación van en la carpeta `src/utils/`.
- **Arrow functions:** todas las funciones se escriben siempre como arrow function, con `export const`. Ejemplo: `export const color = (): void => {}`.
- **Captura de errores:** siempre que sea necesario capturar errores, usar `tryCatch` (promesas) o `tryCatchSync` (código síncrono) de `src/utils/try-catch.ts`. Devuelven `[data, null]` o `[null, error]`; no usar `try/catch` directamente.
- **Estado global y específico:** para manejar estados compartidos (los generales o los que una pantalla elige y deben sobrevivir al desmontaje) se usa **Zustand**. Cada store va en `src/store/[storeName]/`, y dentro de esa carpeta van sus archivos. El estado propio de una sola pantalla (listados, catálogos, formularios) va en el custom hook de esa pantalla, nunca en un store: ver «Flujo de datos de las pantallas».
- **Estado de formularios:** los valores del formulario, los errores por campo y los flags de envío viven en el custom hook de la pantalla (`src/hooks/[nombre-de-la-pantalla]/`), que es su dueño. **Toda pantalla debe implementar sus custom hooks**: si una pantalla tiene estado (formulario, desplegable, selección temporal) y no tiene hook, hay que crearlo; la pantalla solo consume el hook.
- **Hooks:** los hooks van en `src/hooks/[name]/`, donde `[name]` es el procedimiento o pantalla donde se utilizan. Los hooks globales (auth, tema) van en `src/hooks/shared/`. Nunca se colocan directamente en la raíz de `src/hooks/` (el `index.ts` barrel es la única excepción).
- **Constantes de mensajes:** los textos de error compartidos van en `src/constants/` (`src/constants/error-messages.ts`), nunca dentro de un hook o un componente.

### Componentes (`src/components/`)

- **Son presentacionales:** reciben todo por `props` y no conocen la base de datos. Los datos y las acciones les llegan desde la pantalla o desde el hook.
- **No importan `@/core/actions` para disparar acciones.** Si el componente necesita ejecutar una acción (p. ej. guardar un archivo), recibe la función por `props` o usa el hook correspondiente de `src/hooks/[name]/`. Excepción documentada: `athlete-avatar-picker.tsx`, que llama a `saveAvatarImage` porque el picker del sistema solo puede usarse en el cliente.
- **Las constantes de validación sí se importan de `@/core/actions`** (p. ej. `EXERCISE_TYPE_NAME_MIN`): son datos, no acciones. Las reglas de validación viven en `src/core/actions/[feature]/validation.ts` y los errores de dominio llegan como `fieldErrors` por `props`.
- **No capturan errores de infraestructura**: los errores llegan ya mapeados a mensajes desde el hook. Si el componente usa una API de sistema, captura el fallo con `tryCatch` / `tryCatchSync` y muestra un mensaje local.
- **Estructura:** un componente por archivo en `src/components/[feature]/`, con su `index.ts` como barrel y `src/components/index.ts` como barrel global.
- **Estilo:** arrow function con `export const`, como el resto del código (los componentes no son pantallas).

### Excepciones

- **Pantallas (`src/app/**`):** las pantallas, y los layouts de ruta, siempre se declaran como `export default function [screenName]() {...}`. Es la única excepción a la regla de arrow functions. Los helpers internos de esos archivos (componentes no exportados) sí son arrow functions.
- **Clases de error (`src/core/actions/[feature]/errors.ts`):** son clases porque los hooks necesitan `instanceof` para distinguir errores de dominio. Hoy hay `athlete/errors.ts` y `exercises/errors.ts`.

## Flujo de datos de las pantallas

Cadena obligatoria:

`pantalla (src/app/**) → hook (src/hooks/[name]/) → store (src/store/[storeName]/, opcional) → acciones (src/core/actions/) → db (src/core/db/)`

La capa de store es opcional: si no existe, el hook llama a `core/actions` directamente.

- **Pantallas** (`src/app/**`): solo UI. Consumen hooks desde el barrel `@/hooks`. Su estado efímero (formularios, desplegables, selección temporal) vive en el custom hook de la pantalla, que lo expone con `useState`; la pantalla no declara estado con `useState` salvo que sea puramente visual e instantáneo (un `modal` abierto, un texto de un input).
- **Hooks** (`src/hooks/[name]/`): deciden cuándo leer (p. ej. `useFocusEffect` para releer al enfocar), qué derivar para la pantalla y son dueños del estado de la pantalla (`useState` dentro del hook). Llaman a `core/actions` directamente; nunca acceden a `db`.
- **Stores** (`src/store/[storeName]/`, Zustand): opcionales. Solo se crea un store cuando se cumple al menos una de estas condiciones: (1) el estado se comparte entre varias pantallas, o (2) guarda una elección del usuario que debe sobrevivir al desmontaje de la pantalla (p. ej. `selectedWeekId` en `useWeeksStore`). Fuera de esos dos casos, el estado va en el hook: un store con un solo consumidor que solo guarda el resultado de una lectura no está justificado. Cuando existe, tiene `loading` y `error`, llama a `core/actions` y captura sus errores. Excepción documentada: `useAuthStore` (`src/store/auth/auth-store.ts`) no tiene `error` ni `loading`: sus acciones lanzan el error y quien lo consume decide qué mensaje mostrar.
- **Acciones** (`src/core/actions/`): única capa que usa `db`. Son síncronas (el driver `expo-sqlite` de drizzle lo es: `.sync()` / `.all()`, nunca `await`) y devuelven datos tipados.
- **Db** (`src/core/db/`): conexión y schemas. Solo la usan las acciones.

### Reglas

- Ninguna pantalla importa `@/core/db`, `drizzle-orm` ni `expo-sqlite`.
- Los hooks nunca importan `@/core/db`, `drizzle-orm` ni `expo-sqlite`: las lecturas y escrituras pasan por `core/actions`.
- Las lecturas pasan siempre por `core/actions`.
- Estado compartido o elección del usuario que sobrevive al desmontaje en Zustand; el resto del estado (listados, catálogos, formularios, desplegables) en el custom hook de la pantalla.
- Un store con un solo consumidor que solo guarda el resultado de una lectura no está justificado: va en el hook.
- Los errores de dominio son clases en `src/core/actions/[feature]/errors.ts`; los hooks los distinguen con `instanceof`.
- Los errores de infraestructura se capturan con `tryCatch` / `tryCatchSync` de `src/utils/try-catch.ts`, nunca con `try/catch` directo.
- Excepción documentada: `src/hooks/root-layout/use-database-migrations.ts` usa `db` para ejecutar las migraciones al arrancar.

### Acciones existentes

- `athlete/`: `getAthlete` (perfil o `null`), `registerAthlete`, `loginAthlete`, `updateAthleteProfile`; sesión (`readSessionToken`, `readSessionRecord`, `writeSessionToken`, `clearSessionToken`); avatar (`saveAvatarImage`, `removeAvatarImage`); validaciones de formulario (`validation.ts`); errores de dominio (`errors.ts`: `AthleteNotFoundError`, `AthleteAlreadyExistsError`, `InvalidCredentialsError`, `AthleteValidationError`).
- `weeks/`: `getWeeksPlan` (semanas → días → bloques); `hasSeededPlan` y `seedExamplePlan` (plan de ejemplo).
- `exercises/`: CRUD del catálogo de tipos de ejercicio: `getExerciseTypes`, `getExerciseTypeById`, `createExerciseType`, `updateExerciseType`, `deleteExerciseType`; lecturas auxiliares (`exercise-type-query.ts`: `findExerciseTypeById`, `isExerciseTypeNameTaken`, `isExerciseTypeInUse`); validaciones (`validation.ts`) y errores de dominio (`errors.ts`: `ExerciseTypeValidationError`, `ExerciseTypeNameAlreadyExistsError`, `ExerciseTypeNotFoundError`, `ExerciseTypeInUseError`), que consume `useExerciseTypes()`.
- `workouts/`: `getWorkoutDay` (un día por id).

### Otras carpetas del proyecto

- `src/core/security/`: hashing de contraseñas, sal y token de sesión (código puro, testeable con `bun test`).
- `src/core/db/seed/`: SQL y helpers del plan de ejemplo.
- `src/core/actions/index.ts` y `src/store/index.ts`: barrels de acciones y de stores; también `src/hooks/index.ts` y `src/components/index.ts`. Los barrels son la única excepción a la regla de no dejar archivos sueltos en la raíz de la carpeta.

### Ejemplo real: semanas

`src/app/(app)/weeks/index.tsx` → `useWeeksPlan()` (`src/hooks/weeks/use-weeks-plan.ts`, relee con `useFocusEffect`) → `useWeeksStore.load()` (`src/store/weeks/weeks-store.ts`) → `getWeeksPlan()` (`src/core/actions/weeks/get-weeks-plan.ts`) → `db` (`src/core/db/connections/client.ts`).

- La semana elegida por el usuario (`selectedWeekId`) vive en el store; la semana visible se deriva en el hook.
- Los días desplegados (`expandedDayIds`, `toggleDay`) son estado efímero y viven en el hook de la pantalla, no en la pantalla.

### Ejemplo sin store: tipos de ejercicio

`src/app/(app)/data/exercise-types/index.tsx` → `useExerciseTypes()` (`src/hooks/exercise-types/use-exercise-types.ts`, relee con `useFocusEffect` y guarda `items`/`loading`/`error` con `useState`) → `getExerciseTypes()` / `createExerciseType()` / `updateExerciseType()` / `deleteExerciseType()` (`src/core/actions/exercises/`) → `db` (`src/core/db/connections/client.ts`).

- El catálogo es estado de una sola pantalla: no hay store.
- El estado del formulario (`formMode`, `values`, `fieldErrors`, `submitting`, `openCreate`/`openEdit`/`closeForm`/`submitForm`) vive en el hook; la pantalla no declara ningún `useState`.

### Ejemplo de formulario: login

`src/app/(auth)/login.tsx` → `useLogin()` (`src/hooks/login/use-login.ts`) → `loginAthlete()` (`src/core/actions/athlete/login-athlete.ts`) → `db`.

- Los valores del formulario (`email`, `password`) y el estado de envío (`submitting`, `error`) viven en el hook.
