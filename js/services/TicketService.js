export class TicketService {
    constructor(ticketRepository) {
        this.repository = ticketRepository;
    }

    getAllTickets() {
        return this.repository.getAll();
    }

    getTicketById(id) {
        return this.repository.getById(id);
    }

    createTicket(ticketData) {
        return this.repository.add(ticketData);
    }

    updateTicket(id, updates) {
        return this.repository.update(id, updates);
    }

    deleteTicket(id) {
        return this.repository.delete(id);
    }

    getStats() {
        const tickets = this.repository.getAll();
        return {
            total: tickets.length,
            open: tickets.filter(t => t.status === 'Open').length,
            inProgress: tickets.filter(t => t.status === 'In Progress').length,
            highPriority: tickets.filter(t => t.priority === 'High' || t.priority === 'Critical').length,
        };
    }

    getStatusDistribution() {
        const tickets = this.repository.getAll();
        const total = tickets.length;
        const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
        const colors = ['#3b82f6', '#f59e0b', '#10b981', '#6b7280'];

        return statuses.map((status, i) => {
            const count = tickets.filter(t => t.status === status).length;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return {
                label: status,
                count,
                pct,
                color: colors[i]
            };
        });
    }

    getFilteredAndSortedTickets({ search, status, priority, category, sortBy }) {
        let tickets = this.repository.getAll();

        // Apply filters
        if (search) {
            const searchLower = search.toLowerCase();
            tickets = tickets.filter(t =>
                t.title.toLowerCase().includes(searchLower) ||
                t.id.toLowerCase().includes(searchLower) ||
                t.assigned.toLowerCase().includes(searchLower) ||
                t.category.toLowerCase().includes(searchLower) ||
                (t.notes && t.notes.toLowerCase().includes(searchLower))
            );
        }

        if (status) tickets = tickets.filter(t => t.status === status);
        if (priority) tickets = tickets.filter(t => t.priority === priority);
        if (category) tickets = tickets.filter(t => t.category === category);

        // Apply sorting
        const priorityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
        const statusOrder = { 'Open': 0, 'In Progress': 1, 'Resolved': 2, 'Closed': 3 };

        switch (sortBy) {
            case 'created-desc':
                return tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            case 'created-asc':
                return tickets.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            case 'priority-desc':
                return tickets.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
            case 'priority-asc':
                return tickets.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
            case 'status':
                return tickets.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
            default:
                return tickets;
        }
    }
}
