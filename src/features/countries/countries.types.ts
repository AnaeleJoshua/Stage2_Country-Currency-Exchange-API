export interface countriesRefreshDto {
  name: string;
  capital?: string;
  region?: string;
  population: number;
  currency_code: string;
  exchange_rate: number | null;
  estimated_gdp: number | null;
  flag_url?: string;
  last_refreshed_at: Date;
}
