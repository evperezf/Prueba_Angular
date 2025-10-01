import { Component, inject, computed, signal } from '@angular/core';
import { NgIf, DecimalPipe } from '@angular/common';
import { MarketStore } from '../../core/state/market.store';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [NgIf, DecimalPipe],
  styles: [`
    :host { display:block; }

    .tabs {
      display: flex;
      gap: 8px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 8px;
    }
    .tab {
      background: transparent;
      border: 0;
      color: var(--muted);
      padding: 8px 10px;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      font-weight: 600;
    }
    .tab:hover { color: var(--text); }
    .tab.active {
      color: var(--text);
      border-bottom-color: #60a5fa; /* marca la pestaña activa */
    }

    .section-title { font-size: .8rem; color: var(--muted); margin-bottom: 4px; }
    .big          { font-size: 1.4rem; font-weight: 700; }

    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 12px;
    }
    .row {
      display:flex; justify-content:space-between; gap:8px; font-size:.9rem;
      border-bottom: 1px dashed rgba(255,255,255,.05);
      padding: 4px 0;
    }
    .muted { color: var(--muted); }
    .pos   { color: #22c55e; }
    .neg   { color: #ef4444; }
  `],
  template: `
    <div class="tabs">
      <button class="tab" [class.active]="tab()==='summary'" (click)="tab.set('summary')">Resumen</button>
      <button class="tab" [class.active]="tab()==='details'" (click)="tab.set('details')">Detalle</button>
    </div>

    <!-- RESUMEN -->
    <ng-container *ngIf="tab()==='summary'">
      <div class="section-title">Valor Actual</div>
      <div class="big">{{ sum()?.lastPrice | number:'1.2-2' }}</div>

      <div class="grid-2" style="margin-top:8px">
        <div class="row">
          <span class="muted">Var. % Actual</span>
          <span [class.pos]="pct()>=0" [class.neg]="pct()<0">
            {{ pct() | number:'1.2-2' }}%
          </span>
        </div>
        <div class="row">
          <span class="muted">Var. Puntos Actual</span>
          <span [class.pos]="pts()>=0" [class.neg]="pts()<0">
            {{ pts() | number:'1.2-2' }}
          </span>
        </div>
      </div>
    </ng-container>

    <!-- DETALLE -->
    <ng-container *ngIf="tab()==='details'">
      <div class="section-title">Detalles</div>

      <div class="grid-2">
        <div class="row"><span class="muted">Anterior</span>   <span>{{ prev()  | number:'1.2-2' }}</span></div>
        <div class="row"><span class="muted">Apertura</span>   <span>{{ open()  | number:'1.2-2' }}</span></div>

        <div class="row"><span class="muted">Mín. diario</span><span>{{ minD() | number:'1.2-2' }}</span></div>
        <div class="row"><span class="muted">Máx. diario</span><span>{{ maxD() | number:'1.2-2' }}</span></div>

        <div class="row"><span class="muted">Mín. 52 sem.</span><span>{{ min52() | number:'1.2-2' }}</span></div>
        <div class="row"><span class="muted">Máx. 52 sem.</span><span>{{ max52() | number:'1.2-2' }}</span></div>
      </div>
    </ng-container>
  `
})
export class SummaryComponent {
  private store = inject(MarketStore);

  
  tab = signal<'summary' | 'details'>('summary');

  sum = computed(() => this.store.summaryForHeader());

  
  private sel = computed(() => this.store.selectedInstrument());

 
  private toNum(v: any): number {
    if (v == null) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (typeof v === 'string') {
      const cleaned = v.replace(/[%\s]/g, '').replace(/\./g, '').replace(',', '.');
      const n = Number(cleaned);
      return isNaN(n) ? 0 : n;
    }
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }


  pct(): number {
    const s = this.sum();
    const p = this.toNum((s as any)?.variationPercent);
    if (p) return p;

 
    const last = this.toNum(s?.lastPrice);
    const prev = this.toNum((s as any)?.previousClosePrice ?? (s as any)?.prevClose);
    return prev ? ((last - prev) / prev) * 100 : 0;
  }

  pts(): number {
    const s = this.sum();
    const last = this.toNum(s?.lastPrice);
    const prev = this.toNum((s as any)?.previousClosePrice ?? (s as any)?.prevClose);
    return last - prev;
  }

  prev = () =>
    this.toNum(
      (this.sum() as any)?.previousClosePrice ??
      (this.sum() as any)?.prevClose ??
      (this.sel() as any)?.lastPrice ??
      (this.sel() as any)?.last ??
      (this.sel() as any)?.close ??
      (this.sel() as any)?.price
    );
  open  = () => this.toNum((this.sum() as any)?.openPrice ?? (this.sel() as any)?.open);
  minD  = () => this.toNum((this.sum() as any)?.lowPrice  ?? (this.sel() as any)?.low);
  maxD  = () => this.toNum((this.sum() as any)?.highPrice ?? (this.sel() as any)?.high);
  min52 = () => this.toNum((this.sum() as any)?.low52w   ?? (this.sel() as any)?.low52w);
  max52 = () => this.toNum((this.sum() as any)?.high52w  ?? (this.sel() as any)?.high52w);
}
