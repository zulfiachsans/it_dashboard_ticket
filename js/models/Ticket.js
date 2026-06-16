export class Ticket {
    constructor({ id, title, category, priority, status, assigned, notes, createdAt, updatedAt }) {
        this.id = id;
        this.title = this.validateTitle(title);
        this.category = this.validateCategory(category);
        this.priority = this.validatePriority(priority);
        this.status = this.validateStatus(status);
        this.assigned = this.validateAssigned(assigned);
        this.notes = notes || '';
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    validateTitle(title) {
        if (!title || typeof title !== 'string' || !title.trim()) {
            throw new Error('Ticket Title is required');
        }
        return title.trim();
    }

    validateCategory(category) {
        const validCategories = ['Hardware', 'Software', 'Network', 'Email', 'Security', 'Access', 'Other'];
        if (!category || !validCategories.includes(category)) {
            throw new Error('Invalid Issue Category');
        }
        return category;
    }

    validatePriority(priority) {
        const validPriorities = ['Critical', 'High', 'Medium', 'Low'];
        if (!priority || !validPriorities.includes(priority)) {
            throw new Error('Invalid Priority level');
        }
        return priority;
    }

    validateStatus(status) {
        const validStatuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
        if (!status || !validStatuses.includes(status)) {
            throw new Error('Invalid Ticket Status');
        }
        return status;
    }

    validateAssigned(assigned) {
        if (!assigned || typeof assigned !== 'string' || !assigned.trim()) {
            throw new Error('Assigned Person is required');
        }
        return assigned.trim();
    }

    static fromRaw(data) {
        return new Ticket(data);
    }
}
