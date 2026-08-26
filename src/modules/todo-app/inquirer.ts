import inquirer from "inquirer";
import { collectionDB, TodoTest } from "./todo-test.js";

/**
 * The commands offered by the main menu.
 *
 * A string enum: each member has an explicit string value, so `Commands.Quit`
 * is the literal `"Quit"` at runtime. That gives two things at once —
 * `Object.values(Commands)` is the list of labels Inquirer renders as choices,
 * and the same members can be compared against the answer in the `switch`
 * below without any mapping table.
 */
enum Commands {
  AddTask = "Add New Task",
  CompleteTask = "Complete Task",
  Purge = "Remove Completed Tasks",
  Toggle = "Show/Hide Completed",
  Clear = "Clear",
  Quit = "Quit",
}

/**
 * The interactive front end for the todo app, built on the Inquirer package.
 *
 * Each prompt method is recursive by way of {@link promptUser}: once an answer
 * has been handled, the main menu is displayed again, so the app loops until
 * the user picks {@link Commands.Quit} (which simply returns and lets Node
 * exit because no further prompt keeps the event loop alive).
 *
 * Note that the display commands read through {@link TodoTest}, which drives
 * the in-memory `collection`, while the mutating commands go to `collectionDB`
 * (the lowdb-backed collection) — an artefact of the book's exercises rather
 * than a design decision.
 */
class AppUtil {
  public todoTest = new TodoTest();

  /** Whether completed tasks are included when the list is printed. */
  private showCompleted = true;

  /**
   * Prompts for a new task and stores it, ignoring an empty answer.
   *
   * `inquirer.prompt` returns a promise, so the follow-up work — and the
   * return to the main menu — happens in `then`.
   */
  private promptAdd(): void {
    console.clear();
    inquirer
      .prompt({
        type: "input",
        name: "add",
        message: "Enter Task: ",
      })
      .then((answers) => {
        if (answers["add"] !== "") {
          this.todoTest.addTodo(answers["add"]);
        }
        this.promptUser();
      });
  }

  /**
   * Shows a checkbox list of tasks and syncs their completed state.
   *
   * The answer is the ids of the *checked* items only, so every known item is
   * revisited: an item is marked complete when its id appears in that array and
   * incomplete when it does not, which is what allows tasks to be un-completed.
   *
   * The answer type is widened with `as number[]` because Inquirer types the
   * answers object loosely — the value it hands back is whatever was put in the
   * `value` field of the choices.
   */
  private promptComplete(): void {
    console.clear();
    inquirer
      .prompt({
        type: "checkbox",
        name: "complete",
        message: "Mark tasks complete",
        choices: collectionDB.getTodoItems(!this.showCompleted).map((item) => {
          return {
            name: item.task,
            value: item.id,
            checked: item.complete,
          };
        }),
      })
      .then((answers) => {
        let completedTasks = answers["complete"] as number[];
        collectionDB.getTodoItems(true).forEach((item) => {
          collectionDB.markComplete(
            item.id as number,
            completedTasks.find((id) => id === item.id) !== undefined,
          );
        });
        this.promptUser();
      });
  }

  /**
   * Displays the main menu and dispatches the chosen command.
   *
   * This is the entry point called from [index.ts](../../index.ts) and the
   * point every other prompt returns to.
   *
   * The `badProp` property is left in deliberately as an experiment: excess
   * property checks only apply to object literals assigned to a known object
   * type, and Inquirer's prompt config is loose enough that the compiler lets
   * this one through. Inquirer ignores it at runtime.
   */
  public promptUser(): void {
    inquirer
      .prompt({
        type: "select",
        name: "command",
        message: "Choose option",
        choices: Object.values(Commands),
        badProp: "xxx",
      })
      .then((answers) => {
        // no action required
        switch (answers["command"]) {
          case Commands.AddTask:
            this.promptAdd();
            break;
          case Commands.CompleteTask:
            // Nothing to check off — fall straight back to the menu.
            if (collectionDB.getItemCounts().incomplete > 0) {
              this.promptComplete();
            } else {
              this.promptUser();
            }
            break;
          case Commands.Purge:
            collectionDB.removeComplete();
            this.promptUser();
            break;
          case Commands.Toggle:
            this.showCompleted = !this.showCompleted;
            this.todoTest.printAll(this.showCompleted);
            this.promptUser();
            break;
          case Commands.Clear:
            console.clear();
            this.promptUser();
            break;
          case Commands.Quit:
            // Prompt no further: the app ends when the loop is not restarted.
            break;
          default:
            break;
        }
      });
  }
}

export { AppUtil, Commands };
