# Typescript

> A repo to learn and practice Typescript from beginner to pro by following the book by Adam Freeman

## Purpose

A personal learning repo for working through Adam Freeman's TypeScript book. Code here exists to exercise language features, not to ship — expect exploratory commits, commented-out alternatives kept for comparison (e.g. the array-vs-`Map` lookups in [todo-collection.ts](src/modules/todo-app/todo-collection.ts)), and explanatory comments about the TypeScript feature being demonstrated. Preserve that style rather than "cleaning it up."

## Commands

`tsc` comes from a global Volta install (currently 7.0.2) — there is no local TypeScript dependency — and `npm test` is still the npm-init placeholder that exits 1. Runtime packages (`inquirer`, `lowdb`) *are* installed locally, so `npm install` is needed before the app runs.

```bash
npm install         # inquirer + lowdb
tsc                 # compile src/ -> dist/
tsc --watch         # recompile on change
node dist/index.js  # run (must build first)
```

## The todo app

The one running exercise, under [src/modules/todo-app/](src/modules/todo-app/). [src/index.ts](src/index.ts) just picks a driver and starts it.

| File | Role |
| --- | --- |
| [todo-item.ts](src/modules/todo-app/todo-item.ts) | The entity: `id`, `task`, `complete`, and a `printDetails()` console dump. |
| [todo-collection.ts](src/modules/todo-app/todo-collection.ts) | In-memory store, a `Map<number, TodoItem>` keyed by id. The array-based lookups are kept commented out beside the `Map` ones for comparison. |
| [todo-collection-json.ts](src/modules/todo-app/todo-collection-json.ts) | Subclass that persists to `Todos.json` with lowdb. |
| [todo-test.ts](src/modules/todo-app/todo-test.ts) | Hand-written demo driver that prints to the console — *not* a test suite; there is no test runner here. Also where the shared `collection` / `collectionDB` instances live. |
| [inquirer.ts](src/modules/todo-app/inquirer.ts) | The interactive command-line front end. |

### Persistence (lowdb)

`TodoCollectionJson` extends `TodoCollection` and overrides only the three mutating methods (`addTodo`, `markComplete`, `removeComplete`). Each calls `super`, then rewrites the whole task list to `Todos.json` — the read methods are inherited untouched because they only ever look at the in-memory map. The constructor loads the file if it has tasks and otherwise seeds it from the items passed in, so `Todos.json` (committed here) survives between runs.

Because the JSON file holds plain data, the stored shape is its own `SchemaType` rather than `TodoItem[]`, and items are rehydrated into `TodoItem` instances on load so they keep their class behaviour.

### Interactive prompts (Inquirer)

`AppUtil.promptUser()` shows the menu and dispatches on a string `enum`, `Commands` — `Object.values(Commands)` supplies the choice labels and the same members are matched in the `switch`. Every prompt returns to `promptUser()` when it is done, so the app loops until **Quit**, which simply stops re-prompting and lets Node exit.

The prompts in use are `input` (add a task), `checkbox` (mark tasks complete — the answer is the checked ids, so unchecked items are un-completed on the same pass) and `select` (the menu). `promptUser` also carries a deliberate `badProp: "xxx"`: an excess property the compiler accepts here and Inquirer ignores at runtime.

Note the split the exercises left behind — display goes through `TodoTest` (the in-memory `collection`) while the mutating commands hit `collectionDB` (the lowdb one).
