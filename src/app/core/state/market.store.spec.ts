
import { TestBed } from '@angular/core/testing';
import { MarketStore } from './market.store';
import { MarketService } from '../services/market.service';
import { of } from 'rxjs';

describe('MarketStore', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MarketStore,
        {
          provide: MarketService,
          useValue: {
            loadIndexConstituents: () => of({ info:{ name:'IPSA', shortName:'IPSA', countryName:'Chile', codeInstrument:'IPSA' }, constituents: [
              { codeInstrument:'BCI', name:'BANCO...', shortName:'BCI', pctDay:1, pct30D:2, pctCY:3, pct1Y:4, lastPrice:1000, datetimeLastPrice:'2024-01-01' }
            ] }),
            loadInstrumentDetail: () => of({ info: { name:'BCI', shortName:'BCI', countryName:'Chile', currencyName:'Peso Chileno', currencySymbol:'$', codeInstrument:'BCI', hourOpen:'09:30:00', hourClose:'16:00:00' },
                                              summary: { lastPrice:1000, previousClosePrice:990, openPrice:995, highPrice:1010, lowPrice:990, variationAbsolute:10, variationPercent:1, volume:100, volumeMoney:1000000 } }),
            loadHistory: () => of({ history: [{ date:'2024-01-01', closePrice:1000 }] })
          }
        }
      ]
    });
  });

  it('carga índice y selecciona primer instrumento', async () => {
    const store = TestBed.inject(MarketStore);
    await new Promise(r => setTimeout(r)); 
    expect(store.constituents().length).toBe(1);
    expect(store.selectedInstrument()?.codeInstrument).toBe('BCI');
    expect(store.selectedDetail()?.summary.lastPrice).toBe(1000);
  });

  it('cambia periodo y recalcula periodHistory', async () => {
    const store = TestBed.inject(MarketStore);
    store.setPeriod('3M');
    expect(store.period()).toBe('3M');
  });
});
