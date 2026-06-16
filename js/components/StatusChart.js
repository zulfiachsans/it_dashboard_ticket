export class StatusChart {
    constructor(ticketService, eventBus) {
        this.service = ticketService;
        this.eventBus = eventBus;

        this.canvas = document.getElementById('status-donut-chart');
        this.ctx = this.canvas.getContext('2d');
        this.centerValueEl = document.getElementById('donut-total');
        this.statusDetailsEl = document.getElementById('status-breakdown-details');
        this.chartEmptyEl = document.getElementById('chart-empty-status');

        this.animationProgress = 0;
        this.animationFrame = null;
        this.displayWidth = 0;
        this.displayHeight = 0;

        // Listen to updates
        this.eventBus.on('tickets:changed', () => this.render());
    }

    resizeCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        if (rect.width === 0) return false; // Hidden view

        const dpr = window.devicePixelRatio || 1;
        
        // Lock CSS display dimensions
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';

        // Scale backing buffer
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.resetTransform();
        this.ctx.scale(dpr, dpr);
        
        this.displayWidth = rect.width;
        this.displayHeight = rect.height;
        return true;
    }

    render() {
        const totalTickets = this.service.getAllTickets().length;
        const splitContainer = document.querySelector('.chart-container-split');

        if (totalTickets === 0) {
            if (splitContainer) splitContainer.style.display = 'none';
            if (this.chartEmptyEl) this.chartEmptyEl.classList.add('visible');
            return;
        }

        if (splitContainer) splitContainer.style.display = '';
        if (this.chartEmptyEl) this.chartEmptyEl.classList.remove('visible');

        const isResized = this.resizeCanvas();
        if (!isResized) {
            // Cannot render yet (hidden view)
            return;
        }

        const distribution = this.service.getStatusDistribution();
        this.draw(distribution, totalTickets);
        this.renderProgressBars(distribution);
    }

    draw(data, total) {
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
        this.animationProgress = 0;
        this.centerValueEl.textContent = total;
        this._animate(data, total);
    }

    _animate(data, total) {
        this.animationProgress += 0.03;
        if (this.animationProgress > 1) this.animationProgress = 1;

        const ease = 1 - Math.pow(1 - this.animationProgress, 3); // ease-out cubic
        this._drawFrame(data, total, ease);

        if (this.animationProgress < 1) {
            this.animationFrame = requestAnimationFrame(() => this._animate(data, total));
        }
    }

    _drawFrame(data, total, progress) {
        const ctx = this.ctx;
        const cx = this.displayWidth / 2;
        const cy = this.displayHeight / 2;
        const radius = Math.min(cx, cy) - 8;
        const lineWidth = 24;
        const gapAngle = 0.04;

        ctx.clearRect(0, 0, this.displayWidth, this.displayHeight);

        const activeSegments = data.filter(d => d.count > 0);
        const totalAngle = Math.PI * 2 * progress;
        let startAngle = -Math.PI / 2;

        activeSegments.forEach((segment) => {
            const segmentAngle = (segment.count / total) * totalAngle;
            const gap = activeSegments.length > 1 ? gapAngle : 0;
            const drawAngle = Math.max(segmentAngle - gap, 0.01);

            ctx.beginPath();
            ctx.arc(cx, cy, radius - lineWidth / 2, startAngle + gap / 2, startAngle + gap / 2 + drawAngle);
            ctx.strokeStyle = segment.color;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Glow overlay
            ctx.beginPath();
            ctx.arc(cx, cy, radius - lineWidth / 2, startAngle + gap / 2, startAngle + gap / 2 + drawAngle);
            ctx.strokeStyle = segment.color + '20';
            ctx.lineWidth = lineWidth + 6;
            ctx.lineCap = 'round';
            ctx.stroke();

            startAngle += segmentAngle;
        });
    }

    renderProgressBars(data) {
        const maxCount = Math.max(...data.map(d => d.count), 1);

        this.statusDetailsEl.innerHTML = data.map(item => {
            const pctOfMax = (item.count / maxCount) * 100;
            return `
                <div class="bar-item">
                    <div class="bar-label-row">
                        <span class="bar-label">
                            <span class="bar-label-dot" style="background: ${item.color}"></span>
                            ${item.label}
                        </span>
                        <div class="bar-count-group">
                            <span class="bar-count">${item.count}</span>
                            <span class="bar-pct">${item.pct}%</span>
                        </div>
                    </div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: ${pctOfMax}%; background: ${item.color};"></div>
                    </div>
                </div>
            `;
        }).join('');

        // Trigger animations
        requestAnimationFrame(() => {
            this.statusDetailsEl.querySelectorAll('.bar-fill').forEach(bar => {
                const targetWidth = bar.style.width;
                bar.style.width = '0%';
                requestAnimationFrame(() => { bar.style.width = targetWidth; });
            });
        });
    }
}
