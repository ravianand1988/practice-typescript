import { TodoCollectionJson } from "./todo-collection-json.js";
import { TodoCollection } from "./todo-collection.js";
import { TodoItem } from "./todo-item.js";

let todos = [
  new TodoItem(1, "Buy Flowers"),
  new TodoItem(2, "Get Shoes"),
  new TodoItem(3, "Collect tickets"),
  new TodoItem(4, "Call Amrita", true),
];

let collection = new TodoCollection("Ravi", todos);
let collectionDB = new TodoCollectionJson("Rav", todos);

class TodoTest {
  public main() {
    let newId = collection.addTodo("Go for a run");
    let todoItem = collection.getTodoById(newId) as TodoItem;
    todoItem.printDetails();
    this.printAll();
    this.removeComplete();
    this.printAll();
  }

  public addTodo(task: string) {
    collection.addTodo(task);
  }

  public printAll(showCompleted: boolean = false): void {
    console.log(`${collection.userName}'s Todo List`);
    console.log(this.printSummary());
    console.log("-----------------------------------------------------");
    collection
      .getTodoItems(showCompleted)
      .forEach((item) => item.printDetails());
    console.log("-----------------------------------------------------");
  }

  public removeComplete() {
    collection.removeComplete();
  }

  public printSummary(): void {
    const itemsCount = collection.getItemCounts();
    console.log(
      `${collection.userName} has ${itemsCount.incomplete} out of ${itemsCount.total} to to.`,
    );
  }
}

export { collection, collectionDB, todos, TodoTest };
