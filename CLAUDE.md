# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

A personal learning repo for working through Adam Freeman's TypeScript book (see [README.md](README.md)). Code here exists to exercise language features, not to ship — expect exploratory commits, commented-out alternatives kept for comparison (e.g. the array-vs-`Map` lookups in [todo-collection.ts](src/modules/todo-app/todo-collection.ts)), and explanatory comments about the TypeScript feature being demonstrated. Preserve that style rather than "cleaning it up."

## Commands

There is no local TypeScript dependency — `tsc` comes from a global Volta install (currently 7.0.2) — and `npm test` is still the npm-init placeholder that exits 1. Runtime deps (`inquirer`, `lowdb`) are installed locally, so `npm install` is a prerequisite.

```bash
npm install         # inquirer + lowdb
tsc                 # compile src/ -> dist/
tsc --watch         # recompile on change
node dist/index.js  # run (must build first)
```

## Structure and conventions

- `src/` compiles to `dist/` (gitignored); [src/index.ts](src/index.ts) is the entry point and just delegates to a module's driver class.
- Each exercise lives under `src/modules/<topic>/`. The todo app is split into `todo-item.ts` (entity), `todo-collection.ts` (a `Map`-backed store keyed by id), `todo-collection-json.ts` (a subclass persisting to `Todos.json` via lowdb — it overrides only the mutating methods and re-writes the file after each `super` call), `todo-test.ts` (a hand-written demo driver that prints to the console — it is *not* a test suite; there is no test runner in the repo, and it also owns the shared `collection`/`collectionDB` instances), and `inquirer.ts` (the interactive front end: a string enum of commands, prompts that recurse back into `promptUser()` until Quit).
- Classes use a named `class X {}` declaration with a trailing `export { X }` rather than `export class`.

## TypeScript config gotchas

The project is ESM (`"type": "module"` + `"module": "nodenext"`), so **relative imports must carry a `.js` extension even though the sources are `.ts`** — `import { TodoItem } from "./todo-item.js"`. `verbatimModuleSyntax` is on, so type-only imports need `import type`.

`"types": []` and no `lib` override mean the default `esnext` + DOM libs apply; `console` resolves via DOM, and **no Node globals are typed**. To use Node APIs, install `@types/node` and set `"lib": ["esnext"]` / `"types": ["node"]` (the tsconfig has these lines commented in place).

Beyond `strict`, [tsconfig.json](tsconfig.json) enables `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, so indexed access yields `T | undefined` and optional properties can't be assigned `undefined` explicitly. Several style flags (`noUnusedLocals`, `noImplicitReturns`, etc.) are commented out — turning them on is a deliberate choice, not a fix to apply casually.
