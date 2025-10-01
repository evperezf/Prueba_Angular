import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Constituent } from '../../../core/models/market.models';

@Component({
  selector: 'app-instrument-item',
  standalone: true,
  imports: [DecimalPipe], 
  template: `
    <div class="flex justify-between items-center p-2" 
         style="border-radius:.5rem; cursor:pointer"
         onmouseover="this.style.backgroundColor='#f9fafb'"
         onmouseout="this.style.backgroundColor=''">
      <div>
        <div style="font-weight:600">{{ item.shortName }}</div>
        <div style="font-size:.8rem; opacity:.7">{{ item.name }}</div>
      </div>
      <div style="text-align:right">
        <div>{{ item.lastPrice | number:'1.2-2' }}</div>
        <div [style.color]="item.pctDay>=0 ? '#16a34a' : '#dc2626'">
          {{ item.pctDay | number:'1.2-2' }}%
        </div>
      </div>
    </div>
  `
})
export class InstrumentItemComponent {
  @Input({ required: true }) item!: Constituent;
}
