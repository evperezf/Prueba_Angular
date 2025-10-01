import { Component, computed, effect, inject, signal } from '@angular/core';
import { DecimalPipe, NgClass } from '@angular/common';
import { TableModule } from 'primeng/table';
import { SortEvent } from 'primeng/api';
import { MarketStore } from '../../../core/state/market.store';
import { Constituent } from '../../../core/models/market.models';

@Component({
  selector: 'app-instrument-list',
  standalone: true,
  imports: [TableModule, DecimalPipe, NgClass],
  styles: [`
    :host ::ng-deep .p-datatable { background:#111827; color:#e5e7eb; }
    :host ::ng-deep .p-datatable th { background:#1f2937; color:#e5e7eb; font-weight:600; }
    .num { text-align:right }
    .up{color:#22c55e} .dn{color:#ef4444}
  `],
  template: `
  <p-table
    [value]="rows()"
    styleClass="p-datatable-sm"
    [scrollable]="true"
    scrollHeight="420px"
    [customSort]="true"
    sortMode="single"
    (sortFunction)="onSort($event)">

    <ng-template pTemplate="header">
      <tr>
        <th pSortableColumn="name">
          Nombre
          <p-sortIcon field="name"></p-sortIcon>
        </th>

        <th class="num" pSortableColumn="last">
          Último
          <p-sortIcon field="last"></p-sortIcon>
        </th>

        <th class="num" pSortableColumn="money">
          Monto (MM)
          <p-sortIcon field="money"></p-sortIcon>
        </th>

        <th class="num" pSortableColumn="pctDay">
          Var día
          <p-sortIcon field="pctDay"></p-sortIcon>
        </th>

        <th class="num" pSortableColumn="pct30">
          Var 30D
          <p-sortIcon field="pct30"></p-sortIcon>
        </th>

        <th class="num" pSortableColumn="ytd">
          Año Actual
          <p-sortIcon field="ytd"></p-sortIcon>
        </th>

        <th class="num" pSortableColumn="y12">
          12 Meses
          <p-sortIcon field="y12"></p-sortIcon>
        </th>
      </tr>
    </ng-template>

    <ng-template pTemplate="body" let-r>
      <tr (click)="onPick(r)" style="cursor:pointer">

        <td>
          {{ (r.name ?? r.shortName ?? '') }}
        </td>

        <td class="num">
          {{ pickLast(r) | number:'1.2-2' }}
        </td>

        <td class="num">
          {{ (pickMoney(r) / 1_000_000) | number:'1.0-0' }}
        </td>

        <td class="num" [ngClass]="cls(pickPctDay(r))">
          {{ pickPctDay(r) | number:'1.2-2' }}%
        </td>

        <td class="num" [ngClass]="cls(pickPct30(r))">
          {{ pickPct30(r) | number:'1.2-2' }}%
        </td>

        <td class="num" [ngClass]="cls(pickYTD(r))">
          {{ pickYTD(r) | number:'1.2-2' }}%
        </td>

        <td class="num" [ngClass]="cls(pick12M(r))">
          {{ pick12M(r) | number:'1.2-2' }}%
        </td>

      </tr>
    </ng-template>

  </p-table>
  `
})
export class InstrumentListComponent {
  private store = inject(MarketStore);

  private src = computed(() => this.store.filteredConstituents());

  rows = signal<Constituent[]>([]);

  constructor() {

    effect(() => {
      const base = this.src() ?? [];
      this.rows.set([...base]);
    });
  }


  num(v: any): number {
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

  pickLast(r: any): number {
    return this.num(r.lastPrice ?? r.ultimo ?? r.last ?? r.close ?? r.price ?? r.c);
  }
  pickMoney(r: any): number {
    return this.num(r.volumeMoney ?? r.tradedMoney ?? r.monto ?? r.volume);
  }
  pickPctDay(r: any): number {
    return this.num(r.pctDay ?? r.pct ?? r.variationPercent);
  }
  pickPct30(r: any): number {
    return this.num(r.pct30D ?? r.pct30d ?? r.m30);
  }
  pickYTD(r: any): number {
    return this.num(r.pctY ?? r.pctYTD ?? r.ytd ?? r.yearToDate ?? r.performanceYTD);
  }
  pick12M(r: any): number {
    return this.num(r.pct1Y ?? r.pct12M ?? r.pctYear ?? r.performance12M);
  }


  onSort(e: SortEvent) {
    const field = e.field ?? '';
    const order = e.order ?? 1;

    const getter = (row: any): string | number => {
      switch (field) {
        case 'name':  return (row.name ?? row.shortName ?? '').toString();
        case 'last':  return this.pickLast(row);
        case 'money': return this.pickMoney(row);
        case 'pctDay':return this.pickPctDay(row);
        case 'pct30': return this.pickPct30(row);
        case 'ytd':   return this.pickYTD(row);
        case 'y12':   return this.pick12M(row);
        default:      return 0;
      }
    };

    const sorted = [...this.rows()].sort((a, b) => {
      const va = getter(a);
      const vb = getter(b);


      if (typeof va === 'string' || typeof vb === 'string') {
        return order * String(va).localeCompare(String(vb));
      }
      return order * ((va as number) - (vb as number));
    });

    this.rows.set(sorted);
  }


  onPick(r: Constituent) {
    if (r) this.store.selectInstrument(r);
  }
  cls(n: number){ return (n ?? 0) >= 0 ? 'up' : 'dn'; }
}
