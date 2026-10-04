import { CollectionRequestDto } from '@eam-js/backend/api';

export interface ExchangeRateDto {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  date: string;
  rate: number;
  creator: string;
  created: string;
  updated: string;
}

export interface SetExchangeRateDto {
  fromCurrency: string;
  toCurrency: string;
  date: string;
  rate: number;
}

export interface ExchangeRateQueryParams extends CollectionRequestDto {
  fromCurrency?: string;
  toCurrency?: string;
}
