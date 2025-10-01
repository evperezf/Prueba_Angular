
import { TestBed } from '@angular/core/testing';
import { InstrumentListComponent } from '../instrument-list/instrument-list';
import { MarketStore } from '../../../core/state/market.store';

describe('InstrumentListComponent', () => {
  it('renderiza y hace select al click', () => {
    TestBed.configureTestingModule({
      imports: [InstrumentListComponent],
      providers: [MarketStore]
    });
    const fixture = TestBed.createComponent(InstrumentListComponent);
    const store = TestBed.inject(MarketStore);

  
    store.constituents.set([
      { codeInstrument:'CAP', name:'CAP', shortName:'CAP', pctDay:-0.5, pct30D:1, pctCY:2, pct1Y:3, lastPrice:8000, datetimeLastPrice:'2024-01-01' }
    ]);

    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('app-instrument-item');
    row.click();

    expect(store.selectedInstrument()?.codeInstrument).toBe('CAP');
  });
});
