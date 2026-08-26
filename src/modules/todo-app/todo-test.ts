import { TodoCollectionJson } from "./todo-collection-json.js";
import { TodoCollection } from "./todo-collection.js";
import { TodoItem } from "./todo-item.js";

/** Seed data used by both collections below. */
let todos = [
  new TodoItem(1, "Buy Flowers"),
  new TodoItem(2, "Get Shoes"),
  new TodoItem(3, "Collect tickets"),
  new TodoItem(4, "Call Amrita", true),
];

/** In-memory collection — the one {@link TodoTest} prints from. */
let collection = new TodoCollection("Ravi", todos);

/**
 * The lowdb-backed collection, kept alongside the in-memory one so the two can
 * be compared. Constructing it reads `Todos.json` (creating it from `todos` the
 * first time), and it is what {@link AppUtil} mutates.
 */
let collectionDB = new TodoCollectionJson("Rav", todos);

/**
 * A hand-written demo driver, not a test suite — there is no test runner in
 * this repo. It exercises the collection API and prints the results to the
 * console, and {@link AppUtil} reuses its printing helpers.
 */
class TodoTest {
  /** The original scripted walkthrough: add, print, purge, print again. */
  public main() {
    let newId = collection.addTodo("Go for a run");
    // `as TodoItem` because getTodoById returns `TodoItem | undefined`; the id
    // was just handed back by addTodo, so it is known to exist here.
    let todoItem = collection.getTodoById(newId) as TodoItem;
    todoItem.printDetails();
    this.printAll();
    this.removeComplete();
    this.printAll();
  }

  /** Adds a task to the in-memory collection, discarding the new id. */
  public addTodo(task: string) {
    collection.addTodo(task);
  }

  /**
   * Prints the header, summary and task list.
   *
   * @param showCompleted include completed tasks; defaults to hiding them,
   * which is how the Inquirer "Show/Hide Completed" command toggles the view.
   */
  public printAll(showCompleted: boolean = false): void {
    console.log(`${collection.userName}'s Todo List`);
    console.log(this.printSummary());
    console.log("-----------------------------------------------------");
    collection
      .getTodoItems(showCompleted)
      .forEach((item) => item.printDetails());
    console.log("-----------------------------------------------------");
  }

  /** Discards completed tasks from the in-memory collection. */
  public removeComplete() {
    collection.removeComplete();
  }

  /**
   * Prints the "n out of m" counts.
   *
   * Named `print…` and returning `void` — it logs rather than returns, so
   * `console.log(this.printSummary())` in {@link printAll} also prints an
   * `undefined` line.
   */
  public printSummary(): void {
    const itemsCount = collection.getItemCounts();
    console.log(
      `${collection.userName} has ${itemsCount.incomplete} out of ${itemsCount.total} to to.`,
    );
  }
}

export { collection, collectionDB, todos, TodoTest };
