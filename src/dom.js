import { Todo } from "./todo";
import { saveProjects } from "./storage";

let editingTodo = null;
const todoTitle = document.querySelector(".todo-title");
const todoDescription = document.querySelector(".todo-description");
const todoDue = document.querySelector(".todo-due");
const todoPriority = document.querySelector("#todo-priority");
const todoNotes = document.querySelector(".todo-notes");
const confirmBtn = document.querySelector(".add-todo-submit-btn");
const addTodoBtn = document.querySelector(".add-todo-btn");
const addTodoForm = document.querySelector(".add-todo-form");

/**
 * Displays all projects in the sidebar.
 * Updates the main content when a project is selected.
 *
 * @param {TodoManager} manager - The application's project manager.
 */
function renderProjects(manager) {
    const projectsList = document.querySelector(".projects-list");
    const projectTitle = document.querySelector(".current-project-title");

    // Clear existing buttons to prevent duplicates when re-rendering
    projectsList.textContent = "";

    manager.projects.forEach((project) => {
        const projectWrapper = document.createElement("div");
        const projectName = document.createElement("button");
        const projectDelete = document.createElement("button");

        projectWrapper.classList.add("project-wrapper");
        projectDelete.classList.add("delete-project");

        projectName.textContent = project.name;
        projectDelete.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash preview-icon"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;

        projectName.addEventListener("click", () => {
            projectTitle.textContent = project.name;
            renderTodos(project, manager);
            manager.activeProject = project
            resetTodoForm();
        });

        projectsList.appendChild(projectWrapper);
        projectWrapper.appendChild(projectName);

        if (project.name !== "Default") {
            projectWrapper.appendChild(projectDelete);
        }

        projectDelete.addEventListener("click", () => {
            if (project.id === manager.activeProject.id) {
                manager.activeProject = manager.getProject("Default");
                projectTitle.textContent = manager.activeProject.name;
                renderTodos(manager.activeProject, manager);
                resetTodoForm();
            }

            manager.removeProject(project.id);
            saveProjects(manager);
            renderProjects(manager);
        })
    });
}

function openEditTodoForm(todo) {
    confirmBtn.textContent = "Save Changes";

    addTodoForm.hidden = false;
    addTodoBtn.hidden = true;

    todoTitle.value = todo.title;
    todoDescription.value = todo.description;
    todoDue.value = todo.dueDate;
    todoPriority.value = todo.priority;
    todoNotes.value = todo.notes;

    editingTodo = todo;
}

function resetTodoForm() {
    todoTitle.value = "";
    todoDescription.value = "";
    todoNotes.value = "";
    todoDue.value = "";
    todoPriority.value = "low";

    editingTodo = null;

    confirmBtn.textContent = "Add";

    addTodoForm.hidden = true;
    addTodoBtn.hidden = false;
}

/**
 * Displays the todos belonging to a selected project.
 *
 * @param {Project} project - The project whose todos will be displayed.
 */
function renderTodos(project, manager) {
    const todoListContainer = document.querySelector(".todo-list");

    // Clear previously displayed todos when switching projects
    todoListContainer.textContent = "";

    const todosCopy = [...project.todos];

    const selectedSort = document.querySelector("#todo-sort").value;

    if (selectedSort === "priority") {
        const priorityValues = {
            high: 3,
            medium: 2,
            low: 1
        };

        todosCopy.sort((a, b) => {
            return priorityValues[b.priority] - priorityValues[a.priority]
        });
    } else if (selectedSort === "newest") {
        todosCopy.sort((a, b) => {
            return b.createdAt - a.createdAt
        });
    } else if (selectedSort === "oldest") {
        todosCopy.sort((a, b) => {
            return a.createdAt - b.createdAt
        });
    } else if (selectedSort === "due-early") {
        todosCopy.sort((a, b) => {
            if (a.dueDate === "" && b.dueDate !== "") {
                return 1;
            } else if (a.dueDate !== "" && b.dueDate === "") {
                return -1;
            } else if (a.dueDate === "" && b.dueDate === "") {
                return 0;
            }

            if (a.dueDate < b.dueDate) {
                return -1;
            } else if (a.dueDate > b.dueDate) {
                return 1;
            }
            return 0;
        });
    } else if (selectedSort === "due-late") {
        todosCopy.sort((a, b) => {
            if (a.dueDate === "" && b.dueDate !== "") {
                return 1;
            } else if (a.dueDate !== "" && b.dueDate === "") {
                return -1;
            } else if (a.dueDate === "" && b.dueDate === "") {
                return 0;
            }

            if (a.dueDate < b.dueDate) {
                return 1;
            } else if (a.dueDate > b.dueDate) {
                return -1;
            }
            return 0;
        });
    }

    todosCopy.forEach((todo) => {
        const todoItem = document.createElement("div");
        todoItem.classList.add("todo-item");

        if (todo.completed) {
            todoItem.classList.add("todo-completed");
        }

        const todoHeader = document.createElement("div");
        todoHeader.classList.add("todo-header");
        todoItem.appendChild(todoHeader);

        const todoTitle = document.createElement("h3");
        todoTitle.textContent = todo.title;

        const todoPriority = document.createElement("span");
        todoPriority.textContent = todo.priority.toUpperCase();

        todoHeader.append(todoTitle, todoPriority);

        const todoDetails = document.createElement("div");
        todoDetails.classList.add("todo-details");
        todoItem.appendChild(todoDetails);

        const todoCheck = document.createElement("input");
        todoCheck.type = "checkbox";
        todoCheck.checked = todo.completed;
        todoCheck.classList.add("todo-check");

        todoCheck.addEventListener("change", () => {
            todo.toggleComplete();
            saveProjects(manager);

            if (todo.completed) {
            todoItem.classList.add("todo-completed");
            } else {
                todoItem.classList.remove("todo-completed");
            }
        });

        const todoCheckLabel = document.createElement("label");
        todoCheckLabel.textContent = "Completed";

        const todoDue = document.createElement("p");
        todoDue.classList.add("todo-date");

        if (todo.dueDate === "") {
            todoDue.textContent = "No due date";
        } else {
            const date = new Date(todo.dueDate + "T00:00:00");

            todoDue.textContent = "Due: " + date.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
            });
        }

        todoCheckLabel.prepend(todoCheck);
        todoDetails.append(todoDue, todoCheckLabel);

        const viewDetails = document.createElement("button");
        viewDetails.textContent = "View details";
        viewDetails.classList.add("view-details");

        const expandedDetails = document.createElement("div");
        expandedDetails.classList.add("expanded-details");
        expandedDetails.hidden = true;

        const todoDescription = document.createElement("p");
        todoDescription.classList.add("expanded-todo-description");
        todoDescription.textContent = todo.description;
        
        const todoNotes = document.createElement("p");
        todoNotes.classList.add("expanded-todo-notes");
        todoNotes.textContent = todo.notes;

        const editWrapper = document.createElement("div");
        editWrapper.classList.add("edit-wrapper");

        const deleteTodoBtn = document.createElement("button");
        deleteTodoBtn.classList.add("delete-todo");
        deleteTodoBtn.textContent = "delete";

        const editBtn = document.createElement("button");
        editBtn.classList.add("edit-todo");
        editBtn.textContent = "Edit";


        expandedDetails.append(todoDescription, todoNotes, editWrapper);
        editWrapper.append(deleteTodoBtn, editBtn);
        // expandedDetails.append(todoDescription, todoNotes, deleteTodoBtn, editBtn);
        todoItem.append(expandedDetails, viewDetails);

        viewDetails.addEventListener("click", () => {
            if (expandedDetails.hidden) {
                expandedDetails.hidden = false;
                viewDetails.textContent = "Show less";
            } else {
                expandedDetails.hidden = true;
                viewDetails.textContent = "View details";
            }
        })

        deleteTodoBtn.addEventListener("click", () => {
            project.removeTodo(todo.id);
            saveProjects(manager);
            renderTodos(project, manager);
        })

        editBtn.addEventListener("click", () => {
            openEditTodoForm(todo);
        })

        todoListContainer.appendChild(todoItem);
    });
}

/**
 * Sets up the Add Project form and its event listeners.
 * Handles opening, submitting, and canceling the form.
 *
 * @param {TodoManager} manager - The application's project manager.
 */
function setupAddProject(manager) {
    const addProjectBtn = document.querySelector(".add-project-btn");
    const addProjectForm = document.querySelector(".add-project-form");
    const projectNameInput = document.querySelector(".project-name-input");
    const cancelProjectBtn = document.querySelector(".cancel-project-btn");
    
    addProjectBtn.addEventListener("click", () => {
        addProjectForm.hidden = false;
        addProjectBtn.hidden = true;
    });

    addProjectForm.addEventListener("submit", (event) => {
        // Prevent the browser's default form submission and page reload
        event.preventDefault();

        const inputValue = projectNameInput.value.trim();

        // Reject empty or whitespace-only project names
        if (inputValue === "") {
            return;
        }

        manager.addProject(inputValue);
        saveProjects(manager);
        renderProjects(manager);

        // Reset and hide the form after successful submission
        projectNameInput.value = "";
        addProjectForm.hidden = true;
        addProjectBtn.hidden = false;
    });

    cancelProjectBtn.addEventListener("click", () => {
        // Discard unsaved input when the user cancels
        addProjectForm.hidden = true;
        projectNameInput.value = "";
        addProjectBtn.hidden = false;
    });
}

function setupAddTodo(manager) {
    const cancelTodoBtn = document.querySelector(".cancel-todo-btn");

    addTodoBtn.addEventListener("click", () => {
        addTodoForm.hidden = false;
        addTodoBtn.hidden = true;
    });

    cancelTodoBtn.addEventListener("click", () => {
        resetTodoForm();
    });

    addTodoForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const title = todoTitle.value.trim();
        const description = todoDescription.value.trim();
        const priority = todoPriority.value;
        const notes = todoNotes.value.trim();
        const due = todoDue.value;

        if (editingTodo === null) {
            const newTodo = new Todo(title, description, due, priority, notes);

            manager.activeProject.addTodo(newTodo);
        } else {
            editingTodo.title = title;
            editingTodo.description = description;
            editingTodo.priority = priority;
            editingTodo.notes = notes;
            editingTodo.dueDate = due;
        }

        saveProjects(manager);
        renderTodos(manager.activeProject, manager);

        resetTodoForm();
    });
}

function setupTodoSort(manager) {
    const sortSelector = document.querySelector("#todo-sort");
    
    sortSelector.addEventListener("change", () => {
        renderTodos(manager.activeProject, manager);
    });
}

export { renderProjects, renderTodos, setupAddProject, setupAddTodo, setupTodoSort };