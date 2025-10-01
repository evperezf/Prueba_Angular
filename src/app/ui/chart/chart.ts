import { Component, inject, computed } from '@angular/core';
import { NgFor } from '@angular/common';
import { MarketStore } from '../../core/state/market.store';
import { ChartModule } from 'primeng/chart';
import { ChartOptions } from 'chart.js';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [ChartModule, NgFor],           
  template: `
    <div class="rounded-lg p-4 border" style="background:#111827">
      <div class="flex gap-2 mb-3">
        <button *ngFor="let p of periods"
                (click)="store.setPeriod(p)"
                class="px-3 py-1 rounded"
                [style.background]="store.period()===p ? '#374151' : '#1f2937'"
                [style.color]="'#e5e7eb'">
          {{ p }}
        </button>
      </div>

      <p-chart type="line" [data]="data()" [options]="options" style="height:300px"></p-chart>
    </div>
  `
})
export class ChartComponent {
  store = inject(MarketStore);
  periods: Array<'1M'|'3M'|'6M'|'1A'> = ['1M','3M','6M','1A'];

 
  private minMax(nums: number[]) {
    const nonZero = nums.filter(n => isFinite(n) && n !== 0);
    const vals = nonZero.length ? nonZero : nums.filter(n => isFinite(n));
    if (!vals.length) return { min: 0, max: 1 };
    const min = Math.min(...vals), max = Math.max(...vals);
    const pad = (max - min) * 0.03 || 1;
    return { min: min - pad, max: max + pad };
  }

  data = computed(() => {
    const hist = this.store.periodHistory();

    const labelOf = (p: any): string =>
      String(p.date ?? p.datetime ?? p.time ?? p.ts ?? p.timestamp ?? '');

    const closeOf = (p: any): number => {
      if (Array.isArray(p) && p.length > 1 && !isNaN(+p[1])) return +p[1];
      if (p?.c != null) return typeof p.c === 'string' ? +p.c : p.c;
      for (const k of ['close','closePrice','lastPrice','price','value','last']) {
        const v = p?.[k]; if (v != null) return typeof v === 'string' ? +v : v;
      }
      const skip = new Set(['time','ts','date','datetime','timestamp']);
      for (const [k, v] of Object.entries(p ?? {})) {
        if (skip.has(k)) continue;
        if (typeof v === 'number' && isFinite(v)) return v;
        if (typeof v === 'string' && !isNaN(+v)) return +v;
      }
      return 0;
    };

    let labels: string[] = [];
    let series: number[] = [];

    if (hist.length) {
      labels = hist.map(labelOf);
      series = hist.map(closeOf);
    } else {
     
      const sum = this.store.summaryForHeader();
      const last = Number(sum?.lastPrice || 0);
      if (last) {
        const n = 30;
        labels = Array.from({ length: n }, (_, i) => String(i + 1));
     
        series = labels.map((_, i) => last * (1 + (i - (n - 1)) / (n * 50)));
      }
    }

    const { min, max } = this.minMax(series);
    (this.options.scales as any)['y'].suggestedMin = min;
    (this.options.scales as any)['y'].suggestedMax = max;

    return {
      labels,
      datasets: [{
        data: series,
        fill: true, tension: .25, pointRadius: 0, borderWidth: 1,
        borderColor: 'rgb(59,130,246)',
        backgroundColor: 'rgba(59,130,246,.2)'
      }]
    };
  });

  options: ChartOptions<'line'> = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const v = ctx.parsed.y;
            return ` ${new Intl.NumberFormat('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v)}`;
          }
        }
      }
    },
    scales: {
      x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,.05)' } },
      y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,.05)' } }
    }
  };
}
