import { eventBus } from './utils/EventBus.js';
import { TicketRepository } from './repositories/TicketRepository.js';
import { TicketService } from './services/TicketService.js';
import { StatsPanel } from './components/StatsPanel.js';
import { StatusChart } from './components/StatusChart.js';
import { TicketTable } from './components/TicketTable.js';
import { TicketModal } from './components/TicketModal.js';
import { DeleteModal } from './components/DeleteModal.js';
import { ToastManager } from './components/ToastManager.js';
import { TicketDetailPanel } from './components/TicketDetailPanel.js';

class TicketApp {
    constructor() {
        this.repository = new TicketRepository();
        this.service = new TicketService(this.repository);

        this.currentView = 'dashboard';

        this.cacheDOM();
        this.initDate();
        this.initComponents();
        this.bindEvents();
        this.seedDemoData();

        // Initial render
        eventBus.emit('tickets:changed');
    }

    cacheDOM() {
        this.navItems = document.querySelectorAll('.nav-item');
        this.views = document.querySelectorAll('.view');
        this.pageTitle = document.getElementById('page-title');
        this.pageSubtitle = document.getElementById('page-subtitle');

        // Filters
        this.filterStatus = document.getElementById('filter-status');
        this.filterPriority = document.getElementById('filter-priority');
        this.filterCategory = document.getElementById('filter-category');
        this.searchInput = document.getElementById('search-input');

        // Mobile
        this.sidebar = document.getElementById('sidebar');
        this.menuToggle = document.getElementById('menu-toggle');
        this.sidebarOverlay = document.getElementById('sidebar-overlay');
    }

    initDate() {
        const now = new Date();
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
        const dateEl = document.getElementById('current-date');
        if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US', options);
    }

    initComponents() {
        this.toastManager = new ToastManager(eventBus);
        this.statsPanel = new StatsPanel(this.service, eventBus);
        this.statusChart = new StatusChart(this.service, eventBus);
        this.ticketTable = new TicketTable(this.service, eventBus);
        this.ticketModal = new TicketModal(this.service, eventBus);
        this.deleteModal = new DeleteModal(this.service, eventBus);
        this.detailPanel = new TicketDetailPanel(this.service, eventBus);
    }

    bindEvents() {
        // Navigation items
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchView(item.dataset.view);
            });
        });

        // View all link
        const viewAllLink = document.getElementById('view-all-link');
        if (viewAllLink) {
            viewAllLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchView('tickets');
            });
        }

        // New ticket buttons
        const btnNewTicket = document.getElementById('btn-new-ticket');
        if (btnNewTicket) {
            btnNewTicket.addEventListener('click', () => eventBus.emit('tickets:open-new-modal'));
        }

        const btnEmptyNew = document.getElementById('btn-empty-new');
        if (btnEmptyNew) {
            btnEmptyNew.addEventListener('click', () => eventBus.emit('tickets:open-new-modal'));
        }

        // Quick actions buttons
        const btnViewOpen = document.getElementById('btn-view-open');
        if (btnViewOpen) {
            btnViewOpen.addEventListener('click', () => {
                this.switchView('tickets');
                this.filterStatus.value = 'Open';
                this.ticketTable.render();
            });
        }

        const btnViewHigh = document.getElementById('btn-view-high');
        if (btnViewHigh) {
            btnViewHigh.addEventListener('click', () => {
                this.switchView('tickets');
                this.filterPriority.value = 'High';
                this.ticketTable.render();
            });
        }

        const btnViewResolved = document.getElementById('btn-view-resolved');
        if (btnViewResolved) {
            btnViewResolved.addEventListener('click', () => {
                this.switchView('tickets');
                this.filterStatus.value = 'Resolved';
                this.ticketTable.render();
            });
        }

        // Mobile menu toggle
        if (this.menuToggle) {
            this.menuToggle.addEventListener('click', () => this.toggleSidebar());
        }
        if (this.sidebarOverlay) {
            this.sidebarOverlay.addEventListener('click', () => this.closeSidebar());
        }

        // Keyboard navigation (Escape key to close modals)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.ticketModal.close();
                this.deleteModal.close();
                this.detailPanel.close();
                this.closeSidebar();
            }
        });
    }

    switchView(view) {
        this.currentView = view;

        this.navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.view === view);
        });

        this.views.forEach(v => {
            v.classList.toggle('active', v.id === `view-${view}`);
        });

        if (view === 'dashboard') {
            this.pageTitle.textContent = 'Dashboard';
            this.pageSubtitle.textContent = 'Overview of IT support ticket activity';
            // Force status chart to recalculate layout and resize canvas when switching to active view
            requestAnimationFrame(() => this.statusChart.render());
        } else {
            this.pageTitle.textContent = 'All Tickets';
            this.pageSubtitle.textContent = 'Manage and track all IT support tickets';
            // Reset filters on view switch
            this.filterStatus.value = '';
            this.filterPriority.value = '';
            this.filterCategory.value = '';
            this.searchInput.value = '';
            this.ticketTable.render();
        }

        this.closeSidebar();
    }

    toggleSidebar() {
        this.sidebar.classList.toggle('open');
        this.sidebarOverlay.classList.toggle('active');
    }

    closeSidebar() {
        this.sidebar.classList.remove('open');
        this.sidebarOverlay.classList.remove('active');
    }

    seedDemoData() {
        if (this.service.getAllTickets().length > 0) return;

        const demoTickets = [
            {
                title: 'Laptop screen flickering intermittently',
                category: 'Hardware',
                priority: 'High',
                status: 'Open',
                assigned: 'Budi Santoso',
                notes: 'User reports screen flickers every 10 minutes. Possible GPU issue.'
            },
            {
                title: 'Cannot access shared drive \\\\server\\files',
                category: 'Network',
                priority: 'Critical',
                status: 'In Progress',
                assigned: 'Rina Kartika',
                notes: 'Multiple users affected. Network team is investigating firewall rules.'
            },
            {
                title: 'Microsoft Office license expired',
                category: 'Software',
                priority: 'Medium',
                status: 'Open',
                assigned: 'Dian Pratama',
                notes: 'Need to renew Office 365 license for Finance department.'
            },
            {
                title: 'Email not syncing on mobile device',
                category: 'Email',
                priority: 'Medium',
                status: 'Resolved',
                assigned: 'Andi Wijaya',
                notes: 'Reconfigured Exchange ActiveSync profile. Issue resolved.'
            },
            {
                title: 'New employee account setup - Marketing',
                category: 'Access',
                priority: 'Low',
                status: 'Open',
                assigned: 'Siti Rahayu',
                notes: 'Create AD account, email, and VPN access for new hire starting next week.'
            },
            {
                title: 'Suspicious login attempt detected',
                category: 'Security',
                priority: 'Critical',
                status: 'In Progress',
                assigned: 'Fajar Nugroho',
                notes: 'Multiple failed login attempts from unknown IP. Account temporarily locked.'
            },
            {
                title: 'Printer on 3rd floor paper jam',
                category: 'Hardware',
                priority: 'Low',
                status: 'Closed',
                assigned: 'Budi Santoso',
                notes: 'Cleared paper jam and replaced toner cartridge.'
            },
            {
                title: 'VPN connection drops frequently',
                category: 'Network',
                priority: 'High',
                status: 'Open',
                assigned: 'Rina Kartika',
                notes: 'Remote workers experiencing VPN disconnections during peak hours.'
            },
        ];

        demoTickets.forEach(t => this.service.createTicket(t));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TicketApp();
});
