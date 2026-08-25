import type { LowSync } from "lowdb";
import { JSONFileSyncPreset } from "lowdb/node";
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
  private database: LowSync<SchemaType>;

  constructor(userName: string, todoItems: TodoItem[] = []) {
    super(userName, todoItems);

    const defaultData: SchemaType = { tasks: [] };
    this.database = JSONFileSyncPreset<SchemaType>("Todos.json", defaultData);

    if (this.database.data.tasks.length > 0) {
      this.database.data.tasks.forEach((item) => {
        this.itemMap.set(item.id, new TodoItem(item.id, item.task, item.complete));
      });
    } else {
      this.todoItems.forEach((item) => this.itemMap.set(item.id!, item));
      this.storeTasks();
    }
  }

  public override addTodo(task: string): number {
    let result = super.addTodo(task);
    this.storeTasks();
    return result;
  }

  public override markComplete(id: number, complete: boolean): void {
    super.markComplete(id, complete);
    this.storeTasks();
  }

  public override removeComplete(): void {
    super.removeComplete();
    this.storeTasks();
  }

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
