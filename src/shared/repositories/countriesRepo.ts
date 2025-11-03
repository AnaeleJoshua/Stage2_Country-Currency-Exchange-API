import { singleton } from 'tsyringe';
import Database from '../../config/db';
import { Prisma } from '../../../prisma/generated/prisma'; // adjust path if needed
import { countriesRefreshDto } from '../../features/countries/countries.types';
import logger from '../../config/logger';

@singleton()
class CountriesRepository {
  constructor(private readonly db: Database) {}

  // async findById(id: number) {
  //   return await this.db.country.findUnique({
  //     where: { id },
  //   });
  // }

  async countryUpsert(c: countriesRefreshDto, txn?: Prisma.TransactionClient) {
    const dbClient = txn || this.db;

    return await dbClient.country.upsert({
      where: { name: c.name },
      update: {
        capital: c.capital,
        region: c.region,
        population: c.population,
        flag_url: c.flag_url,
        currency_code: c.currency_code,
        exchange_rate: c.exchange_rate,
        estimated_gdp: c.estimated_gdp,
        last_refreshed_at: new Date(),
      },
      create: {
        name: c.name.toLowerCase(),
        capital: c.capital,
        region: c.region,
        population: c.population,
        flag_url: c.flag_url,
        currency_code: c.currency_code,
        exchange_rate: c.exchange_rate,
        estimated_gdp: c.estimated_gdp,
      },
    });
  }

  async findAll(
    filters: { region?: string; currency?: string },
    sort?: string,
  ) {
    const where: Record<string, any> = {};

    if (filters.region) where.region = filters.region;
    if (filters.currency) where.currency_code = filters.currency;

    let orderBy: Record<string, 'asc' | 'desc'> | undefined;

    if (sort) {
      const [fieldRaw, directionRaw] = sort.split('_');
      const field = fieldRaw?.trim();
      const direction: 'asc' | 'desc' =
        directionRaw?.toLowerCase() === 'desc' ? 'desc' : 'asc';

      // ✅ Only allow known sortable fields to avoid injection errors
      const validFields = [
        'name',
        'region',
        'population',
        'estimated_gdp',
        'last_refreshed_at',
      ];

      if (field && validFields.includes(field)) {
        orderBy = { [field]: direction };
      }
    }

    return await this.db.country.findMany({
      where,
      orderBy,
    });
  }

  /**
   * Find a country by name (case-insensitive)
   */
  async findByName(name: string) {
    try {
      const country = await this.db.country.findFirst({
        where: {
          name: {
            equals: name.toLowerCase(),
          },
        },
      });

      return country;
    } catch (error: any) {
      logger.error(`Error finding country '${name}': ${error.message}`);
      throw error;
    }
  }
  /**
   * Delete a country record by name (case-insensitive)
   */
  async deleteByName(name: string) {
    try {
      const deleted = await this.db.country.deleteMany({
        where: {
          name: {
            equals: name.toLowerCase(),
            
          },
        },
      });

      return deleted.count; // returns how many were deleted
    } catch (error: any) {
      logger.error(`Error deleting country '${name}': ${error.message}`);
      throw error;
    }
  }
  /**
   * Count total number of countries in the database
   */
  async countAll() {
    try {
      const count = await this.db.country.count();
      return count;
    } catch (error: any) {
      logger.error(`Error counting countries: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get the timestamp of the last refresh
   * Assumes all countries share the same `last_refreshed` timestamp (set during refresh)
   */
  async getLastRefreshed() {
    try {
      const record = await this.db.country.findFirst({
        select: { last_refreshed_at: true },
        orderBy: { last_refreshed_at: "desc" },
      });

      return record?.last_refreshed_at || null;
    } catch (error: any) {
      logger.error(`Error fetching last refresh timestamp: ${error.message}`);
      throw error;
    }
  }
}

export default CountriesRepository;
