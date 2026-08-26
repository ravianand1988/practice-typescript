/**
 * Entry point. Compiled to `dist/index.js` and run with `node dist/index.js`.
 *
 * The driver is swapped by hand as the book progresses — `TodoTest.main()` was
 * the scripted console walkthrough, kept commented out for comparison, and the
 * app now starts the Inquirer prompt loop instead.
 */
import { AppUtil } from "./modules/todo-app/inquirer.js";

console.clear();
console.log("Ravi's Todo List");

// new TodoTest().main();

// Use Inquirer
new AppUtil().promptUser();
