import Joi from 'joi';
import { countriesRefreshDto } from './countries.types';

export const countriesRefreshSchema = Joi.object<countriesRefreshDto>({
  name: Joi.string().required(),
  capital: Joi.string().optional(),
  region: Joi.string().optional(),
  population: Joi.number().required(),
  currency_code: Joi.string().required(),
  exchange_rate: Joi.number().required(),
  estimated_gdp: Joi.number().required(),
  flag_url: Joi.string().uri().optional(),
});
