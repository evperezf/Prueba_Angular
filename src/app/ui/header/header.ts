import { Component, inject, computed } from '@angular/core';
import { NgIf, DecimalPipe } from '@angular/common';
import { MarketStore } from '../../core/state/market.store';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [NgIf, DecimalPipe],
  styles: [`
    .card { background:#1f2937; color:#e5e7eb }
    .muted { opacity:.7 }
    .big   { font-size:1.5rem; font-weight:700 }
    .pos   { color:#22c55e }
    .neg   { color:#ef4444 }
  `],
  template: `
    <div class="rounded-lg p-4 border card">
      <div style="font-weight:700; font-size:1.05rem">{{ title() }}, CHILE</div>
      <div class="muted" style="font-size:.85rem">Índice</div>

      <div class="grid md:grid-cols-3 gap-4 mt-4">
        <div>
          <div class="muted" style="font-size:.75rem">Valor Actual</div>
          <div class="big">
            {{ sum()?.lastPrice | number:'1.2-2' }}
          </div>
        </div>

        <div>
          <div class="muted" style="font-size:.75rem">Var. % Actual</div>
          <div [class.pos]="pct()>=0" [class.neg]="pct()<0">
            {{ pct() | number:'1.2-2' }}%
          </div>
        </div>

        <div>
          <div class="muted" style="font-size:.75rem">Var. Puntos Actual</div>
          <div [class.pos]="pts()>=0" [class.neg]="pts()<0">
            {{ pts() | number:'1.2-2' }}
          </div>
        </div>
      </div>
    </div>
  `
})
export class HeaderComponent {
  private store = inject(MarketStore);

  private toNum(v: any): number {
    if (v == null) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (typeof v === 'string')
      return Number(v.replace(/[%\s]/g,'').replace(/\./g,'').replace(',','.')) || 0;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  title = computed(() => {
    const d   = this.store.selectedDetail();
    const sel = this.store.selectedInstrument();
    return d?.info?.name ?? (sel?.name ?? sel?.shortName ?? '—');
  });

  sum = computed(() => this.store.summaryForHeader());

  pct(): number {
    const s = this.sum();
    if (!s) return 0;
    const last = this.toNum(s.lastPrice);
    const prev = this.toNum((s as any).previousClosePrice ?? (s as any).prevClose);
    if (prev) return ((last - prev) / prev) * 100;

    const fromSummary = this.toNum((s as any).variationPercent);
    if (fromSummary) return fromSummary;
    return this.toNum(this.store.selectedInstrument()?.pctDay);
  }

  pts(): number {
    const s = this.sum();
    if (!s) return 0;
    const last = this.toNum(s.lastPrice);
    const prev = this.toNum((s as any).previousClosePrice ?? (s as any).prevClose);
    return last - prev;
  }
}
