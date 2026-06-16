import { Ticket } from '../models/Ticket.js';

export class TicketRepository {
    constructor() {
        this.storageKey = 'it_tickets';
    }

    load() {
        try {
            const data = localStorage.getItem(this.storageKey);
            const rawTickets = data ? JSON.parse(data) : [];
            return rawTickets.map(Ticket.fromRaw);
        } catch (err) {
            console.error('Error loading tickets from local storage:', err);
            return [];
        }
    }

    save(tickets) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(tickets));
        } catch (err) {
            console.error('Error saving tickets to local storage:', err);
        }
    }

    getAll() {
        return this.load();
    }

    getById(id) {
        const tickets = this.load();
        return tickets.find(t => t.id === id) || null;
    }

    add(ticketData) {
        const tickets = this.load();
        
        // Generate unique readable ID
        const id = 'TKT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();
        const now = new Date().toISOString();
        
        const newTicket = new Ticket({
            ...ticketData,
            id,
            createdAt: now,
            updatedAt: now
        });
        
        tickets.unshift(newTicket);
        this.save(tickets);
        return newTicket;
    }

    update(id, updates) {
        const tickets = this.load();
        const index = tickets.findIndex(t => t.id === id);
        if (index === -1) return null;

        const updatedTicket = new Ticket({
            ...tickets[index],
            ...updates,
            updatedAt: new Date().toISOString()
        });

        tickets[index] = updatedTicket;
        this.save(tickets);
        return updatedTicket;
    }

    delete(id) {
        const tickets = this.load();
        const index = tickets.findIndex(t => t.id === id);
        if (index === -1) return false;

        tickets.splice(index, 1);
        this.save(tickets);
        return true;
    }
}
