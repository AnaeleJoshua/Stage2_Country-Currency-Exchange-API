import dotenv from 'dotenv';
dotenv.config();

export const PORT = process.env.PORT || 3000;
export const DATABASE_URL = process.env.DATABASE_URL || '';
export const COUNTRY_API_URL = process.env.COUNTRY_API_URL || '';
export const EXCHANGE_API_URL = process.env.EXCHANGE_API_URL || '';
export const NODE_ENV = process.env.NODE_ENV || 'development';
