import inquirer from "inquirer";
import { collection, TodoTest } from "./todo-test.js";

enum Commands {
  AddTask = "Add New Task",
  CompleteTask = "Complete Task",
  Purge = "Remove Completed Tasks",
  Toggle = "Show/Hide Completed",
  Clear = "Clear",
  Quit = "Quit",
}

class AppUtil {
  public todoTest = new TodoTest();
  private showCompleted = true;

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

  private promptComplete(): void {
    console.clear();
    inquirer
      .prompt({
        type: "checkbox",
        name: "complete",
        message: "Mark tasks complete",
        choices: collection.getTodoItems(!this.showCompleted).map((item) => {
          return {
            name: item.task,
            value: item.id,
            checked: item.complete,
          };
        }),
      })
      .then((answers) => {
        let completedTasks = answers["complete"] as number[];
        collection.getTodoItems(true).forEach((item) => {
          collection.markComplete(
            item.id as number,
            completedTasks.find((id) => id === item.id) !== undefined,
          );
        });
        this.promptUser();
      });
  }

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
            if (collection.getItemCounts().incomplete > 0) {
              this.promptComplete();
            } else {
              this.promptUser();
            }
            break;
          case Commands.Purge:
            collection.removeComplete();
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
            break;
          default:
            break;
        }
      });
  }
}

export { AppUtil, Commands };
