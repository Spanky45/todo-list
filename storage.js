import { Project } from "./project";
import { Todo } from "./todo";

function saveProjects(manager) {
    const convertedProjects = JSON.stringify(manager.projects);
    localStorage.setItem("projects", convertedProjects);
}

function loadProjects() {
    const storedProjects = localStorage.getItem("projects");

    if (storedProjects !== null) {
        const projects = JSON.parse(storedProjects);
        const restoredProjects = [];

        projects.forEach((project) => {
            const newProject = new Project(project.name);
            newProject.id = project.id;

            project.todos.forEach((todo) => {
                const newTodo = new Todo(
                    todo.title,
                    todo.description,
                    todo.dueDate,
                    todo.priority,
                    todo.notes
                );

                newTodo.id = todo.id;
                newTodo.completed = todo.completed;
                newTodo.createdAt = new Date(todo.createdAt);

                newProject.addTodo(newTodo);

            });

            restoredProjects.push(newProject);
        });

        return restoredProjects;
    }

    return null;
}

export { saveProjects, loadProjects };