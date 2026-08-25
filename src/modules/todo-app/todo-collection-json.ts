import { Low, LowSync } from "lowdb";
import { JSONFile, JSONFilePreset, JSONFileSync, TextFileSync } from "lowdb/node";
import { TodoCollection } from "./todo-collection.js";
import { TodoItem } from "./todo-item.js";

type SchemaType = {
  tasks: {
    id: number;
    task: string;
    complete: boolean;
  }[];
};

class TodoCollectionJson extends TodoCollection {
  private defaultData = { tasks: [] };
  private database: LowSync<SchemaType>;
  // private databaseTest: Promise<Low<SchemaType>>;

  constructor() {
    super('Ravi');
    // this.database = await JSONFilePreset<SchemaType>("Todos.json", this.defaultData);
    this.database = new LowSync();

    if (this.database.has("tasks").value()) {
      let dbItems = this.database.get('tasks').value();
      dbItems.forEach(item => {
        this.itemMap.set(item.id, new TodoItem(item.id, item.task, item.complete));
      });
    } else {
      this.database.('tasks', this.todoItems).write();
      this.todoItems.forEach((item) => this.itemMap.set(item.id, item));
    }
  }

  public addTodo(task: string): number {
    let result = super.addTodo(task);
    this.storeTasks();
    return result;
  }

  public markComplete(id: number, complete: boolean): void {
    super.markComplete(id, complete);
    this.storeTasks();
  }

  public removeComplete(): void {
    super.removeComplete();
    this.storeTasks();
  }

  private storeTasks() {
    this.database.set('tasks', [...this.itemMap.values()]).write();
  }
}
