import { escapeHtml, formatDate, getInitials, getAvatarColor } from '../utils/helpers.js';

export class TicketDetailPanel {
    constructor(ticketService, eventBus) {
        this.service = ticketService;
        this.eventBus = eventBus;
        this.currentTicket = null;

        this.panel = document.getElementById('ticket-detail-panel');
        this.overlay = document.getElementById('detail-panel-overlay');

        this.bindEvents();

        this.eventBus.on('tickets:view-detail', (id) => this.open(id));
        this.eventBus.on('tickets:changed', () => {
            // Refresh panel if currently open
            if (this.currentTicket) {
                const updated = this.service.getTicketById(this.currentTicket.id);
                if (updated) {
                    this.renderContent(updated);
                    this.currentTicket = updated;
                } else {
                    this.close();
                }
            }
        });
    }

    bindEvents() {
        document.getElementById('detail-panel-close')?.addEventListener('click', () => this.close());
        this.overlay?.addEventListener('click', () => this.close());

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.panel?.classList.contains('active')) {
                this.close();
            }
        });
    }

    open(id) {
        const ticket = this.service.getTicketById(id);
        if (!ticket) return;

        this.currentTicket = ticket;
        this.renderContent(ticket);

        this.panel.classList.add('active');
        this.overlay.classList.add('active');
        document.body.classList.add('detail-panel-open');
    }

    close() {
        this.panel?.classList.remove('active');
        this.overlay?.classList.remove('active');
        document.body.classList.remove('detail-panel-open');

        // Remove selected highlight from rows
        document.querySelectorAll('.tickets-table tbody tr.selected-row').forEach(r => r.classList.remove('selected-row'));

        this.currentTicket = null;
    }

    renderContent(ticket) {
        const isClosed = ticket.status === 'Closed';
        const initials = getInitials(ticket.assigned);
        const avatarColor = getAvatarColor(ticket.assigned);
        const statusClass = this.getStatusClass(ticket.status);
        const priorityClass = this.getPriorityClass(ticket.priority);
        const statusIcon = this.getStatusIcon(ticket.status);
        const priorityIcon = this.getPriorityIcon(ticket.priority);
        const categoryIcon = this.getCategoryIcon(ticket.category);

        const createdDate = formatDate(ticket.createdAt);
        const updatedDate = ticket.updatedAt ? formatDate(ticket.updatedAt) : createdDate;

        const closedBadge = isClosed
            ? `<span class="detail-closed-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path d="M18 6L6 18M6 6l12 12"/></svg>Closed — Read Only</span>`
            : '';

        const actionsHtml = isClosed
            ? `<div class="detail-actions-disabled">
                <div class="detail-action-info">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>Edit and delete are disabled for closed tickets</span>
                </div>
               </div>`
            : `<div class="detail-actions">
                <button class="detail-btn detail-btn-edit" id="detail-edit-btn" data-id="${ticket.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit Ticket
                </button>
                <button class="detail-btn detail-btn-delete" id="detail-delete-btn" data-id="${ticket.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Delete
                </button>
               </div>`;

        const notesHtml = ticket.notes
            ? `<div class="detail-notes-box">
                <p class="detail-notes-text">${escapeHtml(ticket.notes)}</p>
               </div>`
            : `<div class="detail-notes-empty">No notes added</div>`;

        this.panel.querySelector('#detail-panel-body').innerHTML = `
            <div class="detail-panel-hero ${isClosed ? 'detail-hero-closed' : ''}">
                <div class="detail-hero-top">
                    <span class="badge ${statusClass} detail-status-badge">
                        <span class="badge-dot"></span>${ticket.status}
                    </span>
                    ${closedBadge}
                </div>
                <h2 class="detail-ticket-title">${escapeHtml(ticket.title)}</h2>
                <div class="detail-ticket-id">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
                    </svg>
                    ${ticket.id}
                </div>
            </div>

            <div class="detail-meta-grid">
                <div class="detail-meta-item">
                    <span class="detail-meta-label">
                        ${categoryIcon} Category
                    </span>
                    <span class="badge badge-category detail-meta-badge" data-cat="${ticket.category}">${ticket.category}</span>
                </div>
                <div class="detail-meta-item">
                    <span class="detail-meta-label">
                        ${priorityIcon} Priority
                    </span>
                    <span class="badge ${priorityClass} detail-meta-badge">${ticket.priority}</span>
                </div>
                <div class="detail-meta-item">
                    <span class="detail-meta-label">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                        </svg> Created
                    </span>
                    <span class="detail-meta-value">${createdDate}</span>
                </div>
                <div class="detail-meta-item">
                    <span class="detail-meta-label">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                            <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                        </svg> Updated
                    </span>
                    <span class="detail-meta-value">${updatedDate}</span>
                </div>
            </div>

            <div class="detail-section">
                <div class="detail-section-label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    Assigned To
                </div>
                <div class="detail-assigned-row">
                    <div class="detail-assigned-avatar" style="background: ${avatarColor}">
                        ${initials}
                    </div>
                    <div class="detail-assigned-info">
                        <span class="detail-assigned-name">${escapeHtml(ticket.assigned)}</span>
                        <span class="detail-assigned-role">IT Support Staff</span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <div class="detail-section-label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                    </svg>
                    Notes & Comments
                </div>
                ${notesHtml}
            </div>

            <div class="detail-footer-actions">
                ${actionsHtml}
            </div>
        `;

        // Bind action buttons
        const editBtn = this.panel.querySelector('#detail-edit-btn');
        const deleteBtn = this.panel.querySelector('#detail-delete-btn');

        if (editBtn) {
            editBtn.addEventListener('click', () => {
                this.eventBus.emit('tickets:edit', ticket.id);
                this.close();
            });
        }
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.eventBus.emit('tickets:delete', ticket.id);
                this.close();
            });
        }
    }

    getStatusClass(status) {
        const map = { 'Open': 'badge-open', 'In Progress': 'badge-progress', 'Resolved': 'badge-resolved', 'Closed': 'badge-closed' };
        return map[status] || 'badge-open';
    }

    getPriorityClass(priority) {
        const map = { 'Critical': 'badge-critical', 'High': 'badge-high-prio', 'Medium': 'badge-medium', 'Low': 'badge-low' };
        return map[priority] || 'badge-medium';
    }

    getStatusIcon(status) {
        const icons = {
            'Open': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
            'In Progress': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>`,
            'Resolved': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
            'Closed': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
        };
        return icons[status] || icons['Open'];
    }

    getPriorityIcon(priority) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    }

    getCategoryIcon(category) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`;
    }
}
