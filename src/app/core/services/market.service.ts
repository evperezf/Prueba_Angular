import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';
import {
  Constituent,
  InstrumentDetail,
  HistoryPayload,
  IndexInfo,
} from '../models/market.models';

@Injectable({ providedIn: 'root' })
export class MarketService {
  private http = inject(HttpClient);

  private base = 'assets/data/json-angular';

  
  loadIndexDetail(code: string) {
    return this.http
      .get<{
        success: boolean;
        code: number;
        data: { info: IndexInfo; constituents: Constituent[]; summary?: any };
      }>(`${this.base}/constituyentes/constituensList.json`)
      .pipe(
        map((r) => ({ info: r.data?.info, summary: r.data?.summary } as any)),
        catchError(() => of(null))
      );
  }

  loadIndexConstituents(indexCode = 'IPSA') {
    return this.http
      .get<{
        success: boolean;
        code: number;
        data: { info: IndexInfo; constituents: Constituent[] };
      }>(`${this.base}/constituyentes/constituensList.json`)
      .pipe(
        map((r) => r.data),
        catchError(() =>
          of({ info: {} as IndexInfo, constituents: [] as Constituent[] })
        )
      );
  }

  loadInstrumentDetail(codeInstrument: string) {
    return this.http
      .get<{
        success: boolean;
        code: number;
        data: InstrumentDetail;
      }>(`${this.base}/resumen/${codeInstrument}.json`)
      .pipe(
        map((r) => r.data),
        catchError(() => of({} as InstrumentDetail))
      );
  }


  loadHistory(code: string) {
    const file = `history-${code}.json`;
    const url = `${this.base}/history/${file}`;

    return this.http.get<any>(url).pipe(
      map(r => {
        const arr = Array.isArray(r) ? r
          : (Array.isArray(r?.data) ? r.data
          : (Array.isArray(r?.history) ? r.history : []));
        console.log('[HIST] url:', url, 'raw:', r, 'normalized:', arr);
        return { data: arr } as unknown as HistoryPayload;
      }),
      catchError(err => {
        console.warn('[HIST] not found:', url, err); 
        return of({ data: [] } as unknown as HistoryPayload);
      })
    );
  }

}
