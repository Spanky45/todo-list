class Project {
    constructor(name) {
        this.name = name;
        this.todos = [];
    }

    addTodo(todo) {
        this.todos.push(todo);
    }

    removeTodo(idToRemove) {
        this.todos = this.todos.filter((todo) => todo.id !== idToRemove);
    }
}

export { Project };