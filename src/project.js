class Project {
    constructor(name) {
        this.name = name;
        this.todos = [];
        this.id = crypto.randomUUID();
    }

    addTodo(todo) {
        this.todos.push(todo);
    }

    removeTodo(idToRemove) {
        this.todos = this.todos.filter((todo) => todo.id !== idToRemove);
    }
}

export { Project };