# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### `artifacts/mobile` — Blue Eye Owl Fitness (Expo React Native)

A full-featured personal fitness app tailored for Ectomorphs, under the "Blue Eye Owl" brand.

**Features:**
- Dashboard: Circular progress chart (completed/missed/rest day), streak counter, calorie tracker, weight chart, task summary
- Daily Tasks: Shake tracking, workout timer, sleep & water logging, progress photo upload, daily notes
- Calendar & History: Monthly calendar with color-coded days, day detail view with photo/stats/notes
- Settings: BMI calculator, custom diet builder, workout config, rest day setup
- Guide: Recipe cards, ectomorph fitness tips (accordion layout)

**State:** AsyncStorage (local) via AppContext provider

**Theme:** Deep navy (#0A1628), electric blue (#1A9FFF), green (#00D68F), Rubik font family

**Packages added:**
- `@react-native-async-storage/async-storage`
- `expo-haptics`
- `expo-image-picker`
- `@expo-google-fonts/rubik`
- `react-native-svg` (for circular progress chart)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── mobile/             # Blue Eye Owl Fitness (Expo)
│       ├── app/
│       │   ├── _layout.tsx           # Root layout with providers
│       │   └── (tabs)/
│       │       ├── _layout.tsx       # Tab bar (NativeTabs + classic fallback)
│       │       ├── index.tsx         # Dashboard
│       │       ├── tasks.tsx         # Daily task execution
│       │       ├── calendar.tsx      # Calendar & history
│       │       ├── settings.tsx      # Settings & onboarding
│       │       └── guide.tsx         # Help/guide
│       ├── components/
│       │   ├── CircularProgress.tsx  # SVG circular progress chart
│       │   ├── ErrorBoundary.tsx
│       │   └── ErrorFallback.tsx
│       ├── context/
│       │   └── AppContext.tsx        # Global state (settings, tracking, diet, workouts)
│       └── constants/
│           └── colors.ts             # Dark navy theme
├── lib/                    # Shared libraries
│   ├── api-spec/
│   ├── api-client-react/
│   ├── api-zod/
│   └── db/
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
