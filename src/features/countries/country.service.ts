import { injectable } from "tsyringe";
import { countriesRefreshDto } from "../countries/countries.types";
import AppError from "../../shared/utils/appError";
import ErrorTypes from "../../shared/constants/errorTypes";
import CountriesRepository from "../../shared/repositories/countriesRepo";
import logger from "../../config/logger";
import Database from "../../config/db";
import { makeApiCalls } from "../countries/countries.utils";
import { Prisma } from "../../../prisma/generated/prisma"; // adjust path if needed
import { createCanvas } from "canvas";
import fs from "fs/promises";
import path from "path";

@injectable()
class CountriesService {
  constructor(
    private readonly countriesRepository: CountriesRepository,
    private readonly db: Database
  ) {}

  /**
   * Fetch countries and exchange rates, compute GDP,
   * and upsert atomically.
   */
  async refreshCountries() {
    try {
      const countriesUrl =
        "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies";
      const exchangeUrl = "https://open.er-api.com/v6/latest/USD";

      const [countriesData, exchangeData] = await Promise.all([
        makeApiCalls(countriesUrl, 15000),
        makeApiCalls(exchangeUrl, 15000),
      ]);

      if (!countriesData || !exchangeData) {
        throw new AppError(
          ErrorTypes.EXTERNAL_API_ERROR,
          503,
          "Failed to fetch countries or exchange data."
        );
      }

      const exchangeRates = exchangeData.rates || {};
      const countriesToSave: countriesRefreshDto[] = [];

      await this.db.$transaction(async (txn: Prisma.TransactionClient) => {
        for (const c of countriesData) {
          const currencyObj = Array.isArray(c.currencies)
            ? c.currencies[0]
            : null;
          const currencyCode = currencyObj?.code || null;

          let exchangeRate: number | null = null;
          let estimatedGdp: number | null = null;

          if (currencyCode && typeof exchangeRates[currencyCode] === "number") {
            exchangeRate = exchangeRates[currencyCode];
            const randomFactor = Math.floor(Math.random() * 1001) + 1000;
            estimatedGdp = (c.population * randomFactor) / exchangeRate;
          } else if (!currencyCode) {
            estimatedGdp = 0;
          }

          const dto: countriesRefreshDto = {
            name: c.name ?? "Unknown",
            capital: c.capital ?? null,
            region: c.region ?? null,
            population: c.population ?? 0,
            flag_url: c.flag ?? null,
            currency_code: currencyCode ?? null,
            exchange_rate: exchangeRate ?? null,
            estimated_gdp: estimatedGdp ?? null,
            last_refreshed_at: new Date(),
          };

          await this.countriesRepository.countryUpsert(dto, txn);
          countriesToSave.push(dto);
        }
      });

      await this.generateSummaryImage(countriesToSave);

      return {
        message: "Countries refreshed and cached successfully.",
        count: countriesToSave.length,
      };
    } catch (error: any) {
      logger.error("❌ Transaction failed during country refresh:", error);
      throw new AppError(
        ErrorTypes.DATABASE_ERROR,
        500,
        "Failed to refresh countries"
      );
    }
  }

  /**
   * GET /countries/:name
   */
  async getCountryByName(name: string) {
    const country = await this.countriesRepository.findByName(name);
    if (!country) {
      throw new AppError(
        `Country '${name}' not found.`,
        404,
        ErrorTypes.NOT_FOUND
      );
    }
    return country;
  }

  /**
   * DELETE /countries/:name
   */
  async deleteCountryByName(name: string) {
    const country = await this.countriesRepository.findByName(name);
    if (!country) {
      throw new AppError(
        `Country '${name}' not found.`,
        404,
        ErrorTypes.NOT_FOUND
      );
    }

    await this.countriesRepository.deleteByName(name);
    logger.info(`Deleted country record: ${name}`);
    return { message: `Country '${name}' deleted successfully.` };
  }

  /**
   * GET /status
   */
  async getStatus() {
    const totalCountries = await this.countriesRepository.countAll();
    const lastRefreshed = await this.countriesRepository.getLastRefreshed();

    return {
      total_countries: totalCountries,
      last_refreshed: lastRefreshed,
    };
  }

  /**
   * GET /countries/image
   */
  async getSummaryImage() {
    try {
      const imagePath = path.resolve("cache", "summary.png");
      await fs.access(imagePath); // ensure exists
      const imageBuffer = await fs.readFile(imagePath);
      logger.info("Serving summary image.");
      return imageBuffer;
    } catch {
      throw new AppError(
        "Summary image not found. Run /countries/refresh to generate it.",
        404,
        ErrorTypes.NOT_FOUND
      );
    }
  }

  async getCountries(query: any) {
    const { region, currency, sort } = query;
    const filters: { region?: string; currency?: string } = {};
    if (region) filters.region = region;
    if (currency) filters.currency = currency;
    return this.countriesRepository.findAll(filters, sort);
  }

  /**
   * 🖼️ Generate Summary Image (Async, fs/promises)
   */
  private async generateSummaryImage(countries: countriesRefreshDto[]) {
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 800, 600);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 28px Arial";
    ctx.fillText("🌍 Country Data Summary", 200, 60);

    const totalCountries = countries.length;
    const topCountries = countries
      .filter((c) => c.estimated_gdp !== null)
      .sort((a, b) => (b.estimated_gdp || 0) - (a.estimated_gdp || 0))
      .slice(0, 5);

    ctx.font = "20px Arial";
    ctx.fillText(`Total Countries: ${totalCountries}`, 80, 120);

    ctx.fillText("Top 5 by Estimated GDP:", 80, 180);
    let y = 210;
    for (const country of topCountries) {
      ctx.fillText(
        `${country.name} - ${country.estimated_gdp?.toFixed(2)}`,
        100,
        y
      );
      y += 30;
    }

    const lastRefreshed = new Date().toLocaleString();
    ctx.font = "18px Arial";
    ctx.fillText(`Last Refreshed: ${lastRefreshed}`, 80, 420);

    // Ensure cache directory exists
    const dir = path.join(process.cwd(), "cache");
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }

    // Write summary image asynchronously
    const outPath = path.join(dir, "summary.png");
    const buffer = canvas.toBuffer("image/png");
    await fs.writeFile(outPath, buffer);

    logger.info(`Summary image saved to ${outPath}`);
  }
}

export default CountriesService;
