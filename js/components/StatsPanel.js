export class StatsPanel {
    constructor(ticketService, eventBus) {
        this.service = ticketService;
        this.eventBus = eventBus;

        this.totalCount = document.getElementById('total-count');
        this.openCount = document.getElementById('open-count');
        this.progressCount = document.getElementById('progress-count');
        this.highCount = document.getElementById('high-count');

        this.eventBus.on('tickets:changed', () => this.render());
    }

    render() {
        const stats = this.service.getStats();
        this.animateCounter(this.totalCount, stats.total);
        this.animateCounter(this.openCount, stats.open);
        this.animateCounter(this.progressCount, stats.inProgress);
        this.animateCounter(this.highCount, stats.highPriority);
    }

    animateCounter(element, target) {
        const current = parseInt(element.textContent) || 0;
        if (current === target) return;

        const diff = target - current;
        const steps = Math.min(Math.abs(diff), 20);
        const increment = diff / steps;
        let step = 0;

        const animate = () => {
            step++;
            const value = step === steps ? target : Math.round(current + increment * step);
            element.textContent = value;
            if (step < steps) requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
    }
}
