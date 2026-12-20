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

            restoredProjects.push(newProject);
        });

        return restoredProjects;
    }

    return null;
}