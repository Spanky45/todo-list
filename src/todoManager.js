import { Project } from "./project";

class TodoManager {
    constructor(){
        this.projects = [
            new Project("Default")
        ];

        this.activeProject = this.projects[0];
    }

    addProject(name) {
        const project = new Project(name);
        this.projects.push(project);
    }

    getProject(nameToFind) {
        return this.projects.find((project) => project.name === nameToFind);
    }

    removeProject(idToRemove) {
        this.projects = this.projects.filter((project) => project.id !== idToRemove);
    }
}

export { TodoManager }