import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { Chart, ChartConfiguration, ChartDataset, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

export const CHART_COLORS = [
  '#0d6efd', '#dc3545', '#198754', '#ffc107', '#6f42c1',
  '#fd7e14', '#20c997', '#d63384', '#0dcaf0', '#6c757d'
];

@Component({
  selector: 'app-chart-view',
  template: `
    <div class="chart-box">
      <canvas #canvas></canvas>
    </div>
  `,
  styles: [`
    .chart-box { position: relative; width: 100%; height: 320px; }
  `]
})
export class ChartView implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'bar';
  @Input() labels: string[] = [];
  @Input() datasets: ChartDataset[] = [];

  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.render();
  }

  ngOnChanges(): void {
    if (this.viewReady) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    if (!this.canvas) {
      return;
    }
    this.chart?.destroy();

    const isRound = this.type === 'pie' || this.type === 'doughnut';
    const config: ChartConfiguration = {
      type: this.type,
      data: { labels: this.labels, datasets: this.datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: isRound || this.datasets.length > 1 } },
        scales: isRound ? {} : { y: { beginAtZero: true } }
      }
    };

    this.chart = new Chart(this.canvas.nativeElement, config);
  }
}
