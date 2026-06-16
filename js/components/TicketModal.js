export class TicketModal {
    constructor(ticketService, eventBus) {
        this.service = ticketService;
        this.eventBus = eventBus;
        this.editingTicketId = null;

        // Cache elements
        this.modal = document.getElementById('ticket-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.ticketForm = document.getElementById('ticket-form');
        this.btnSubmit = document.getElementById('btn-submit');

        this.formFields = {
            id: document.getElementById('ticket-id'),
            title: document.getElementById('ticket-title'),
            category: document.getElementById('ticket-category'),
            priority: document.getElementById('ticket-priority'),
            status: document.getElementById('ticket-status'),
            assigned: document.getElementById('ticket-assigned'),
            notes: document.getElementById('ticket-notes'),
        };

        this.bindEvents();
        
        // Listen to triggers
        this.eventBus.on('tickets:edit', (id) => this.openEdit(id));
        this.eventBus.on('tickets:open-new-modal', () => this.openNew());
    }

    bindEvents() {
        // Form submit
        this.ticketForm.addEventListener('submit', (e) => this.handleSubmit(e));

        // Close button and cancel
        document.getElementById('modal-close').addEventListener('click', () => this.close());
        document.getElementById('btn-cancel').addEventListener('click', () => this.close());

        // Click outside modal to close
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.close();
        });
    }

    openNew() {
        this.editingTicketId = null;
        this.modalTitle.textContent = 'New Ticket';
        this.btnSubmit.textContent = 'Create Ticket';
        this.ticketForm.reset();
        this.formFields.status.value = 'Open';
        this.modal.classList.add('active');
        this.formFields.title.focus();
    }

    openEdit(id) {
        const ticket = this.service.getTicketById(id);
        if (!ticket) return;

        this.editingTicketId = id;
        this.modalTitle.textContent = 'Edit Ticket';
        this.btnSubmit.textContent = 'Update Ticket';

        this.formFields.id.value = ticket.id;
        this.formFields.title.value = ticket.title;
        this.formFields.category.value = ticket.category;
        this.formFields.priority.value = ticket.priority;
        this.formFields.status.value = ticket.status;
        this.formFields.assigned.value = ticket.assigned;
        this.formFields.notes.value = ticket.notes || '';

        this.modal.classList.add('active');
        this.formFields.title.focus();
    }

    close() {
        this.modal.classList.remove('active');
        this.editingTicketId = null;
        this.ticketForm.reset();
    }

    handleSubmit(e) {
        e.preventDefault();

        const ticketData = {
            title: this.formFields.title.value.trim(),
            category: this.formFields.category.value,
            priority: this.formFields.priority.value,
            status: this.formFields.status.value,
            assigned: this.formFields.assigned.value.trim(),
            notes: this.formFields.notes.value.trim(),
        };

        try {
            if (this.editingTicketId) {
                this.service.updateTicket(this.editingTicketId, ticketData);
                this.eventBus.emit('toast:show', { message: 'Ticket updated successfully', type: 'success' });
            } else {
                this.service.createTicket(ticketData);
                this.eventBus.emit('toast:show', { message: 'Ticket created successfully', type: 'success' });
            }

            this.eventBus.emit('tickets:changed');
            this.close();
        } catch (err) {
            this.eventBus.emit('toast:show', { message: err.message || 'Validation error', type: 'error' });
        }
    }
}
