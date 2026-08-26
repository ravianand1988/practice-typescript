import { TodoItem } from "./todo-item.js";

type ItemCounts = {
  total: number;
  incomplete: number;
  complete: number;
};

class TodoCollection {
  private nextId: number = 1;
  /**
   * Typescript supports generic types, which are placeholders fore types that
   * are resolved when an object is created.
   *
   * `protected` rather than `private` so that subclasses can reach it —
   * {@link TodoCollectionJson} needs to read and seed the map to persist it.
   * A `private` member is invisible even to derived classes.
   */
  protected itemMap = new Map<number, TodoItem>();

  constructor(
    public userName: string,
    public todoItems: TodoItem[] = [],
  ) {
    todoItems.forEach((item) => this.itemMap.set(item.id!, item));
  }

  public addTodo(task: string) {
    while (this.getTodoById(this.nextId)) {
      this.nextId++;
    }

    // this.todoItems.push(new TodoItem(this.nextId, task));
    this.itemMap.set(this.nextId, new TodoItem(this.nextId, task));
    return this.nextId;
  }

  public getTodoById(id: number): TodoItem | undefined {
    return this.itemMap.get(id);
    // return this.todoItems.find((item) => item.id === id);
  }

  public getTodoItems(includeComplete: boolean): TodoItem[] {
    return [...this.itemMap.values()].filter(
      (item) => !item.complete || includeComplete,
    );
  }

  public markComplete(id: number, complete: boolean): void {
    const todoItem = this.getTodoById(id);

    if (todoItem) {
      todoItem.complete = complete;
    }
  }

  public removeComplete() {
    this.itemMap.forEach((item) => {
      if (item.complete) {
        this.itemMap.delete(item.id as number);
      }
    });
  }

  public getItemCounts(): ItemCounts {
    return {
      total: this.itemMap.size,
      incomplete: this.getTodoItems(false).length,
      complete: this.getTodoItems(true).length,
    };
  }
}

export { TodoCollection };
