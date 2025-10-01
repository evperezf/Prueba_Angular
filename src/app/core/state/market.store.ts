import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MarketService } from '../services/market.service';
import { Constituent } from '../models/market.models';

type Period = '1M' | '3M' | '6M' | '1A';

@Injectable({ providedIn: 'root' })
export class MarketStore {
  private api = inject(MarketService);

  private _filterText = signal<string>('');
  private _period = signal<Period>('1M');
  private _constituents = signal<Constituent[]>([]);
  private _selectedInstrument = signal<Constituent | null>(null);
  private _selectedDetail = signal<any | null>(null);
  private _history = signal<any[]>([]);

  filterText = () => this._filterText();
  period = () => this._period();
  constituents = () => this._constituents();
  selectedInstrument = () => this._selectedInstrument();
  selectedDetail = () => this._selectedDetail();
  private parseHistDate(p: any): Date | null {
  const v = p?.date ?? p?.datetime ?? p?.time ?? p?.ts ?? p?.timestamp;
  if (v == null) return null;
  if (typeof v === 'number') {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? null : d;
}

private approxTradingDays(months: number) {

  return Math.max(5, Math.round(months * 21));
}

periodHistory = computed(() => {
  const raw = this._history();           
  const p = this._period();            
  if (!Array.isArray(raw) || !raw.length) return [];

 
  const lastDate =
    [...raw].reverse().map(x => this.parseHistDate(x)).find(d => !!d) ?? null;


  const months =
    p === '1M' ? 1 :
    p === '3M' ? 3 :
    p === '6M' ? 6 : 12;

  
  if (lastDate) {
    const cutoff = new Date(lastDate);
    cutoff.setMonth(cutoff.getMonth() - months);

    const filtered = raw.filter(x => {
      const d = this.parseHistDate(x);
      return d ? d >= cutoff : true; 
    });

    
    if (filtered.length) return filtered;
  }


  const N = this.approxTradingDays(months);
  return raw.slice(-N);
});   

  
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

  private getCode(x: any): string {
    return x?.codeInstrument ?? x?.code ?? x?.ticker ?? x?.symbol ?? x?.id ?? '';
  }

  private getLastLike(x: any): number {
    const cand = x?.lastPrice ?? x?.last ?? x?.close ?? x?.price ?? x?.c;
    return this.toNum(cand);
  }

  private getPctDay(x: any): number {
    const cand = x?.pctDay ?? x?.pct ?? x?.variationPercent;
    return this.toNum(cand);
  }

  private normalizeHistory(hist: any): any[] {
    if (Array.isArray(hist)) return hist;
    if (Array.isArray(hist?.data)) return hist.data;
    if (Array.isArray(hist?.history)) return hist.history;
    return [];
  }


  setFilter(q: string) { this._filterText.set(q ?? ''); }
  setPeriod(p: Period) { this._period.set(p); }

  async loadIndex(code: string) {

    const data = await firstValueFrom(this.api.loadIndexConstituents(code));
    this._selectedDetail.set(data ?? null);              
    const rows = data?.constituents ?? [];
    this._constituents.set(Array.isArray(rows) ? rows : []);
    if (rows.length) await this.selectInstrument(rows[0]);  
    else {
      this._history.set([]);
      this._selectedInstrument.set(null);
    }
  }

  async selectInstrument(c: Constituent) {
    this._selectedInstrument.set(c);

    const code = this.getCode(c);
    const [detail, hist] = await Promise.all([
      firstValueFrom(this.api.loadInstrumentDetail(code)),
      firstValueFrom(this.api.loadHistory(code)),
    ]);

    this._selectedDetail.set(detail ?? null);
    this._history.set(this.normalizeHistory(hist));
  }

 
  filteredConstituents = computed(() => {
    const q = this._filterText().trim().toLowerCase();
    const rows = this._constituents();
    if (!q) return rows;
    return rows.filter((x: any) => {
      const a = (x?.name ?? '').toLowerCase();
      const b = (x?.shortName ?? '').toLowerCase();
      const c = this.getCode(x).toLowerCase();
      return a.includes(q) || b.includes(q) || c.includes(q);
    });
  });


  summaryForHeader = computed(() => {
    const d = this._selectedDetail();
    const s = (d as any)?.summary;
    if (s && (s.lastPrice ?? s.prevClose ?? s.previousClosePrice)) return s;

    const sel: any = this._selectedInstrument();
    if (!sel) return null;

    const last = this.getLastLike(sel);
    const pctDay = this.getPctDay(sel);
    const prev = last ? last / (1 + pctDay / 100) : 0;

    return { lastPrice: last, previousClosePrice: prev, variationPercent: pctDay } as any;
  });

  detailForPanel = computed(() => {

    const d: any = this._selectedDetail() ?? {};
    const s: any = d?.summary ?? {};
    const m: any = d?.metrics ?? d; 

    const toNum = (v: any) => {
      if (v == null) return 0;
      if (typeof v === 'number') return isFinite(v) ? v : 0;
      if (typeof v === 'string') {
        const cleaned = v.replace(/[%\s]/g, '').replace(/\./g, '').replace(',', '.');
        const n = Number(cleaned);
        return isNaN(n) ? 0 : n;
      }
      const n = Number(v);
      return isNaN(n) ? 0 : n;
    };

    const pick = (obj: any, keys: string[], def = 0) => {
      for (const k of keys) {
        const v = obj?.[k];
        if (v !== undefined && v !== null) return toNum(v);
      }
      return def;
    };

    const previous = pick(s, ['previousClosePrice','prevClose','prev','previous']);
    const open     = pick(m, ['open','openPrice','open_day','openValue']);
    const minDay   = pick(m, ['minDay','min','dayMin','minPrice','low']);
    const maxDay   = pick(m, ['maxDay','max','dayMax','maxPrice','high']);
    const low52w   = pick(m, ['low52w','low52W','min52w','min52W','week52Low']);
    const high52w  = pick(m, ['high52w','high52W','max52w','max52W','week52High']);

    return { previous, open, minDay, maxDay, low52w, high52w };
  });

}
