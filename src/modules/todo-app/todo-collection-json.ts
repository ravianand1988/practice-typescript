import type { LowSync } from "lowdb";
import { JSONFileSyncPreset } from "lowdb/node";
import { TodoCollection } from "./todo-collection.js";
import { TodoItem } from "./todo-item.js";

/**
 * The shape of the JSON file lowdb reads and writes.
 *
 * Deliberately *not* `TodoItem[]`: the file holds plain data, so the stored
 * task is described with an inline object type whose `id` is a plain `number`
 * rather than {@link TodoItem}'s `number | null`. `LowSync<SchemaType>` uses
 * this as its type argument, which is what makes `database.data.tasks` typed.
 */
type SchemaType = {
  tasks: {
    id: number;
    task: string;
    complete: boolean;
  }[];
};

/**
 * A {@link TodoCollection} that persists to `Todos.json` using lowdb.
 *
 * A demonstration of inheritance: every mutating method calls its `super`
 * implementation to do the real work in memory and then writes the map out to
 * disk, so the persistence concern lives entirely in this subclass. Reading
 * methods (`getTodoById`, `getTodoItems`, `getItemCounts`) are inherited
 * unchanged because they only need the in-memory `itemMap`.
 */
class TodoCollectionJson extends TodoCollection {
  private database: LowSync<SchemaType>;

  /**
   * Opens (or creates) `Todos.json` and seeds the in-memory map from it.
   *
   * The stored file wins when it already has tasks — the `todoItems` passed in
   * are then only the fallback used to populate an empty database on the very
   * first run.
   *
   * @param userName owner of the list, passed straight to the base class.
   * @param todoItems initial tasks, used only if the JSON file has none.
   */
  constructor(userName: string, todoItems: TodoItem[] = []) {
    super(userName, todoItems);

    const defaultData: SchemaType = { tasks: [] };
    this.database = JSONFileSyncPreset<SchemaType>("Todos.json", defaultData);

    if (this.database.data.tasks.length > 0) {
      // Rehydrate: the file stores plain objects, so each one is turned back
      // into a TodoItem to get the class behaviour (printDetails) back.
      this.database.data.tasks.forEach((item) => {
        this.itemMap.set(item.id, new TodoItem(item.id, item.task, item.complete));
      });
    } else {
      this.todoItems.forEach((item) => this.itemMap.set(item.id!, item));
      this.storeTasks();
    }
  }

  /**
   * Adds a task and writes the file.
   *
   * `override` is required by TypeScript's `noImplicitOverride`-style checks in
   * the book's setup and documents that the base implementation is being
   * extended, not replaced — its result is returned unchanged.
   *
   * @returns the id assigned by the base collection.
   */
  public override addTodo(task: string): number {
    let result = super.addTodo(task);
    this.storeTasks();
    return result;
  }

  /** Sets a task's completed state and writes the file. */
  public override markComplete(id: number, complete: boolean): void {
    super.markComplete(id, complete);
    this.storeTasks();
  }

  /** Discards completed tasks and writes the file. */
  public override removeComplete(): void {
    super.removeComplete();
    this.storeTasks();
  }

  /**
   * Replaces the whole `tasks` array with the current map contents and flushes
   * it to disk.
   *
   * The items are mapped down to plain objects to match {@link SchemaType};
   * `item.id!` is the non-null assertion needed because {@link TodoItem} types
   * its id as nullable even though anything in the map has one.
   */
  private storeTasks(): void {
    this.database.data.tasks = [...this.itemMap.values()].map((item) => ({
      id: item.id!,
      task: item.task,
      complete: item.complete,
    }));
    this.database.write();
  }
}

export { TodoCollectionJson };
