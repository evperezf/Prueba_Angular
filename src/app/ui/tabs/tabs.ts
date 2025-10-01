import { Component, Output, EventEmitter } from '@angular/core';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-tab',
  standalone: true,
  imports: [TabsModule],
  template: `
    <p-tabs [value]="active" (valueChange)="onChange($event)">
      <p-tablist>
        <p-tab value="IPSA">IPSA</p-tab>
        <p-tab value="IGPA" [disabled]="true">IGPA</p-tab>
        <p-tab value="NASDAQ" [disabled]="true">NASDAQ</p-tab>
      </p-tablist>
      <p-tabpanels>
        <p-tabpanel></p-tabpanel>
        <p-tabpanel></p-tabpanel>
        <p-tabpanel></p-tabpanel>
      </p-tabpanels>
    </p-tabs>
  `
})
export class TabComponent {
  @Output() indexChange = new EventEmitter<string>();
  active: string = 'IPSA';

  onChange(val: string | number | undefined) {
    if (val === undefined || val === null) return;                 
    const key = typeof val === 'string' ? val : ['IPSA','IGPA','NASDAQ'][val] ?? 'IPSA';
    this.active = key;
    this.indexChange.emit(key);
  }
  
}