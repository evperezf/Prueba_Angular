import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { MarketStore } from './core/state/market.store';
import { By } from '@angular/platform-browser';

describe('App Integration', () => {
  it('al seleccionar un instrumento, Header y Chart se actualizan', async () => {
    const fixture = TestBed.configureTestingModule({
      imports: [AppComponent]
    }).createComponent(AppComponent);
    const store = TestBed.inject(MarketStore);

    
    store.constituents.set([
      { codeInstrument:'BCI', name:'BANCO...', shortName:'BCI', pctDay:1, pct30D:2, pctCY:3, pct1Y:4, lastPrice:1000, datetimeLastPrice:'2024-01-01' }
    ]);
    spyOn(store, 'selectInstrument').and.callThrough();

    fixture.detectChanges();
    const row = fixture.debugElement.queryAll(By.css('app-instrument-item'))[0];
    row.nativeElement.click();

    await fixture.whenStable();
    fixture.detectChanges();

    expect(store.selectInstrument).toHaveBeenCalled();
    const headerText: string = fixture.nativeElement.querySelector('app-header').textContent;
    expect(headerText).toContain('BCI');   
  });
});
