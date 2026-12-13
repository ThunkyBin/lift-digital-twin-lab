# Lift Digital Twin Lab

Lift Digital Twin Lab is an interactive elevator training environment built with
Vite, React, TypeScript, shadcn-ui, and Tailwind CSS. It combines simulation,
fault diagnostics, panel practice, inspection checklists, and reference cards for
technicians learning elevator systems.

## Features

- Elevator simulator with component, safety-chain, and status views
- Fault scenario library with diagnostic steps and suggested fixes
- Panel lab and panel builder flows for control-board training
- Schematic reading tools for hydraulic, geared, freight, and MRL systems
- Inspection checklist and progress tracking modules
- Bilingual UI support through the local i18n layer

## Tech Stack

- Vite
- React
- TypeScript
- React Router
- Tailwind CSS
- shadcn-ui / Radix UI
- Vitest

## Getting Started

Install dependencies:

```sh
npm install
```

Start the development server:

```sh
npm run dev
```

Run the production build:

```sh
npm run build
```

Run tests:

```sh
npm run test
```

Run linting:

```sh
npm run lint
```

## Project Structure

```text
src/components     Reusable UI, simulator, builder, and panel-lab components
src/data           Elevator component, fault, checklist, and panel datasets
src/pages          Route-level application screens
src/store          Local progress and simulator state stores
src/test           Vitest setup and tests
src/lib            Shared utilities, i18n, and sound helpers
```

## Main Routes

- `/` - Home dashboard
- `/simulator` - Elevator simulation
- `/faults` - Fault scenario library
- `/panel` - Panel lab
- `/builder` - Panel builder
- `/inspection` - Inspection checklist
- `/schematics` - Schematic reading
- `/progress` - Training progress
- `/cards` - Reference cards

## License

Project-owned code and documentation are available under the [MIT license](LICENSE).
See [third-party notices](THIRD_PARTY_NOTICES.md) for upstream code, dependency
licenses, and the scope of this release.
