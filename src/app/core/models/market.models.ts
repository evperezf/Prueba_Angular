export interface IndexInfo {
  name: string;
  shortName: string;       
  countryName: string;
  codeInstrument: string;  
  
}

export interface Constituent {
  codeInstrument: string; 
  name: string;
  shortName: string;
  pctDay: number;
  pct30D: number;
  pctCY: number;          
  pct1Y: number;
  lastPrice: number;
  datetimeLastPrice: string;
  volumeMoney?: number;
  volumeInstrument?: number;
  accumulatedVolumeInstrument?: number;
}

export interface InstrumentInfo {
  name: string;
  shortName: string;
  countryName: string;
  currencyName: string;
  currencySymbol: string;  
  codeInstrument: string;  
  hourOpen: string;        
  hourClose: string;      
}

export interface InstrumentSummary {
  prevClose: number;
  lastPrice: number;
  previousClosePrice: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  variationAbsolute: number;
  variationPercent: number;
  volume: number;
  volumeMoney: number;
  accumulatedVolumeInstrument?: number;
}

export interface InstrumentDetail {
  info: InstrumentInfo;
  summary: InstrumentSummary;
}

export interface HistoryPoint {
  time: any;
  datetime: any;
  date: string;
  closePrice: number;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  volume?: number;
  volumeMoney?: number;
}

export interface HistoryPayload {
  info?: InstrumentInfo;
  history: HistoryPoint[];
}
