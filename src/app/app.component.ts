import { Component, inject } from '@angular/core';
import { MarketStore } from './core/state/market.store';
import { HeaderComponent } from './ui/header/header';
import { SummaryComponent } from './ui/summary/summary';
import { ChartComponent } from './ui/chart/chart';
import { TabComponent } from './ui/tabs/tabs';
import { SearchBarComponent } from './ui/search-bar/search-bar';
import { InstrumentListComponent } from './ui/instruments/instrument-list/instrument-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    HeaderComponent, SummaryComponent, ChartComponent,
    TabComponent, SearchBarComponent, InstrumentListComponent
  ],
  templateUrl: './app.component.html'
})
export class AppComponent {
  store = inject(MarketStore);
  constructor() {

    queueMicrotask(() => this.store.loadIndex('IPSA'));
  }
}