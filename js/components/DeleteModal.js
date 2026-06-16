export class DeleteModal {
    constructor(ticketService, eventBus) {
        this.service = ticketService;
        this.eventBus = eventBus;
        this.deletingTicketId = null;

        // Elements
        this.modal = document.getElementById('delete-modal');
        this.deleteTicketName = document.getElementById('delete-ticket-name');

        this.bindEvents();

        this.eventBus.on('tickets:delete', (id) => this.open(id));
    }

    bindEvents() {
        document.getElementById('delete-modal-close').addEventListener('click', () => this.close());
        document.getElementById('btn-cancel-delete').addEventListener('click', () => this.close());
        document.getElementById('btn-confirm-delete').addEventListener('click', () => this.confirm());

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.close();
        });
    }

    open(id) {
        const ticket = this.service.getTicketById(id);
        if (!ticket) return;

        this.deletingTicketId = id;
        this.deleteTicketName.textContent = `"${ticket.title}"`;
        this.modal.classList.add('active');
    }

    close() {
        this.modal.classList.remove('active');
        this.deletingTicketId = null;
    }

    confirm() {
        if (!this.deletingTicketId) return;

        const success = this.service.deleteTicket(this.deletingTicketId);
        if (success) {
            this.eventBus.emit('toast:show', { message: 'Ticket deleted successfully', type: 'info' });
            this.eventBus.emit('tickets:changed');
        } else {
            this.eventBus.emit('toast:show', { message: 'Failed to delete ticket', type: 'error' });
        }
        this.close();
    }
}
