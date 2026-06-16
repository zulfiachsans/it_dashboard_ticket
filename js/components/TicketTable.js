import { escapeHtml, formatDate, getInitials, getAvatarColor } from '../utils/helpers.js';

export class TicketTable {
    constructor(ticketService, eventBus) {
        this.service = ticketService;
        this.eventBus = eventBus;

        this.allTicketsBody = document.getElementById('all-tickets-body');
        this.ticketsEmpty = document.getElementById('tickets-empty');
        this.allTable = document.getElementById('all-tickets-table');

        // Filter DOM inputs
        this.searchInput = document.getElementById('search-input');
        this.filterStatus = document.getElementById('filter-status');
        this.filterPriority = document.getElementById('filter-priority');
        this.filterCategory = document.getElementById('filter-category');
        this.sortBy = document.getElementById('sort-by');

        this.bindEvents();
        this.eventBus.on('tickets:changed', () => this.render());
    }

    bindEvents() {
        // Dropdown and text filters
        const triggerRender = () => this.render();
        this.searchInput.addEventListener('input', triggerRender);
        this.filterStatus.addEventListener('change', triggerRender);
        this.filterPriority.addEventListener('change', triggerRender);
        this.filterCategory.addEventListener('change', triggerRender);
        this.sortBy.addEventListener('change', triggerRender);

        // Sorting by clicking table headers
        document.querySelectorAll('.sortable').forEach(th => {
            th.addEventListener('click', () => {
                const field = th.dataset.sort;
                this.handleHeaderSort(field);
            });
        });
    }

    handleHeaderSort(field) {
        const sortMap = {
            'title': 'created-desc',
            'category': 'created-desc',
            'priority': 'priority-desc',
            'status': 'status',
            'assigned': 'created-desc',
            'created': 'created-desc',
        };

        if (field === 'priority') {
            this.sortBy.value = this.sortBy.value === 'priority-desc' ? 'priority-asc' : 'priority-desc';
        } else if (field === 'created') {
            this.sortBy.value = this.sortBy.value === 'created-desc' ? 'created-asc' : 'created-desc';
        } else {
            this.sortBy.value = sortMap[field] || 'created-desc';
        }

        this.render();
    }

    render() {
        // Query current values
        const search = this.searchInput.value;
        const status = this.filterStatus.value;
        const priority = this.filterPriority.value;
        const category = this.filterCategory.value;
        const sortBy = this.sortBy.value;

        const tickets = this.service.getFilteredAndSortedTickets({
            search,
            status,
            priority,
            category,
            sortBy
        });

        if (tickets.length === 0) {
            this.allTable.style.display = 'none';
            this.ticketsEmpty.classList.add('visible');
            return;
        }

        this.allTable.style.display = '';
        this.ticketsEmpty.classList.remove('visible');

        this.allTicketsBody.innerHTML = tickets.map(t => this.createTicketRow(t)).join('');
        this.bindRowActions();
    }

    createTicketRow(ticket) {
        const statusClass = this.getStatusClass(ticket.status);
        const priorityClass = this.getPriorityClass(ticket.priority);
        const initials = getInitials(ticket.assigned);
        const date = formatDate(ticket.createdAt);
        const avatarColor = getAvatarColor(ticket.assigned);
        const isClosed = ticket.status === 'Closed';

        return `
            <tr class="ticket-row-enter ticket-row-clickable" data-id="${ticket.id}">
                <td>
                    <div class="ticket-title-cell">
                        <span class="ticket-title-text">${escapeHtml(ticket.title)}</span>
                        <span class="ticket-id">${ticket.id}</span>
                    </div>
                </td>
                <td>
                    <span class="badge badge-category" data-cat="${ticket.category}">
                        ${ticket.category}
                    </span>
                </td>
                <td>
                    <span class="badge ${priorityClass}">
                        ${ticket.priority}
                    </span>
                </td>
                <td>
                    <span class="badge ${statusClass}">
                        <span class="badge-dot"></span>
                        ${ticket.status}
                    </span>
                </td>
                <td>
                    <div class="assigned-cell">
                        <span class="assigned-avatar" style="background: ${avatarColor}">${initials}</span>
                        <span>${escapeHtml(ticket.assigned)}</span>
                    </div>
                </td>
                <td>
                    <span class="created-date">${date}</span>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="action-btn action-btn-edit ${isClosed ? 'action-btn-disabled' : ''}"
                            data-id="${ticket.id}"
                            title="${isClosed ? 'Cannot edit a closed ticket' : 'Edit ticket'}"
                            aria-label="Edit ticket ${ticket.id}"
                            ${isClosed ? 'disabled aria-disabled="true"' : ''}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="action-btn action-btn-delete ${isClosed ? 'action-btn-disabled' : ''}"
                            data-id="${ticket.id}"
                            title="${isClosed ? 'Cannot delete a closed ticket' : 'Delete ticket'}"
                            aria-label="Delete ticket ${ticket.id}"
                            ${isClosed ? 'disabled aria-disabled="true"' : ''}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    bindRowActions() {
        // Row click → open detail panel (skip if clicking action buttons)
        this.allTicketsBody.querySelectorAll('.ticket-row-clickable').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('.action-btns')) return;
                const id = row.dataset.id;

                // Highlight selected row
                this.allTicketsBody.querySelectorAll('.ticket-row-clickable').forEach(r => r.classList.remove('selected-row'));
                row.classList.add('selected-row');

                this.eventBus.emit('tickets:view-detail', id);
            });
        });

        this.allTicketsBody.querySelectorAll('.action-btn-edit:not([disabled])').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.eventBus.emit('tickets:edit', btn.dataset.id);
            });
        });

        this.allTicketsBody.querySelectorAll('.action-btn-delete:not([disabled])').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.eventBus.emit('tickets:delete', btn.dataset.id);
            });
        });
    }

    getStatusClass(status) {
        const map = {
            'Open': 'badge-open',
            'In Progress': 'badge-progress',
            'Resolved': 'badge-resolved',
            'Closed': 'badge-closed',
        };
        return map[status] || 'badge-open';
    }

    getPriorityClass(priority) {
        const map = {
            'Critical': 'badge-critical',
            'High': 'badge-high-prio',
            'Medium': 'badge-medium',
            'Low': 'badge-low',
        };
        return map[priority] || 'badge-medium';
    }
}
