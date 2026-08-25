import { AppUtil } from "./modules/todo-app/inquirer.js";

console.clear();
console.log("Ravi's Todo List");

// new TodoTest().main();

// Use Inquirer
new AppUtil().promptUser();
