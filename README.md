# Typescript

> A repo to learn and practice Typescript from beginner to pro by following the book by Adam Freeman

## Purpose

A personal learning repo for working through Adam Freeman's TypeScript book. Code here exists to exercise language features, not to ship — expect exploratory commits, commented-out alternatives kept for comparison (e.g. the array-vs-`Map` lookups in [todo-collection.ts](src/modules/todo-app/todo-collection.ts)), and explanatory comments about the TypeScript feature being demonstrated. Preserve that style rather than "cleaning it up."

## Commands

There is no `node_modules` and no local TypeScript dependency — `tsc` comes from a global Volta install (currently 7.0.2), and `npm test` is still the npm-init placeholder that exits 1.

```bash
tsc                 # compile src/ -> dist/
tsc --watch         # recompile on change
node dist/index.js  # run (must build first)
```
