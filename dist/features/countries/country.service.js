"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const tsyringe_1 = require("tsyringe");
const appError_1 = __importDefault(require("../../shared/utils/appError"));
const errorTypes_1 = __importDefault(require("../../shared/constants/errorTypes"));
const countriesRepo_1 = __importDefault(require("../../shared/repositories/countriesRepo"));
const logger_1 = __importDefault(require("../../config/logger"));
const db_1 = __importDefault(require("../../config/db"));
const countries_utils_1 = require("../countries/countries.utils");
const canvas_1 = require("canvas");
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
let CountriesService = class CountriesService {
    constructor(countriesRepository, db) {
        this.countriesRepository = countriesRepository;
        this.db = db;
    }
    /**
     * Fetch countries and exchange rates, compute GDP,
     * and upsert atomically.
     */
    refreshCountries() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const countriesUrl = "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies";
                const exchangeUrl = "https://open.er-api.com/v6/latest/USD";
                const [countriesData, exchangeData] = yield Promise.all([
                    (0, countries_utils_1.makeApiCalls)(countriesUrl, 15000),
                    (0, countries_utils_1.makeApiCalls)(exchangeUrl, 15000),
                ]);
                if (!countriesData || !exchangeData) {
                    throw new appError_1.default(errorTypes_1.default.EXTERNAL_API_ERROR, 503, "Failed to fetch countries or exchange data.");
                }
                const exchangeRates = exchangeData.rates || {};
                const countriesToSave = [];
                yield this.db.$transaction((txn) => __awaiter(this, void 0, void 0, function* () {
                    var _a, _b, _c, _d, _e;
                    for (const c of countriesData) {
                        const currencyObj = Array.isArray(c.currencies)
                            ? c.currencies[0]
                            : null;
                        const currencyCode = (currencyObj === null || currencyObj === void 0 ? void 0 : currencyObj.code) || null;
                        let exchangeRate = null;
                        let estimatedGdp = null;
                        if (currencyCode && typeof exchangeRates[currencyCode] === "number") {
                            exchangeRate = exchangeRates[currencyCode];
                            const randomFactor = Math.floor(Math.random() * 1001) + 1000;
                            estimatedGdp = (c.population * randomFactor) / exchangeRate;
                        }
                        else if (!currencyCode) {
                            estimatedGdp = 0;
                        }
                        const dto = {
                            name: (_a = c.name) !== null && _a !== void 0 ? _a : "Unknown",
                            capital: (_b = c.capital) !== null && _b !== void 0 ? _b : null,
                            region: (_c = c.region) !== null && _c !== void 0 ? _c : null,
                            population: (_d = c.population) !== null && _d !== void 0 ? _d : 0,
                            flag_url: (_e = c.flag) !== null && _e !== void 0 ? _e : null,
                            currency_code: currencyCode !== null && currencyCode !== void 0 ? currencyCode : null,
                            exchange_rate: exchangeRate !== null && exchangeRate !== void 0 ? exchangeRate : null,
                            estimated_gdp: estimatedGdp !== null && estimatedGdp !== void 0 ? estimatedGdp : null,
                            last_refreshed_at: new Date(),
                        };
                        yield this.countriesRepository.countryUpsert(dto, txn);
                        countriesToSave.push(dto);
                    }
                }));
                yield this.generateSummaryImage(countriesToSave);
                return {
                    message: "Countries refreshed and cached successfully.",
                    count: countriesToSave.length,
                };
            }
            catch (error) {
                logger_1.default.error("❌ Transaction failed during country refresh:", error);
                throw new appError_1.default(errorTypes_1.default.DATABASE_ERROR, 500, "Failed to refresh countries");
            }
        });
    }
    /**
     * GET /countries/:name
     */
    getCountryByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            const country = yield this.countriesRepository.findByName(name);
            if (!country) {
                throw new appError_1.default(`Country '${name}' not found.`, 404, errorTypes_1.default.NOT_FOUND);
            }
            return country;
        });
    }
    /**
     * DELETE /countries/:name
     */
    deleteCountryByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            const country = yield this.countriesRepository.findByName(name);
            if (!country) {
                throw new appError_1.default(`Country '${name}' not found.`, 404, errorTypes_1.default.NOT_FOUND);
            }
            yield this.countriesRepository.deleteByName(name);
            logger_1.default.info(`Deleted country record: ${name}`);
            return { message: `Country '${name}' deleted successfully.` };
        });
    }
    /**
     * GET /status
     */
    getStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            const totalCountries = yield this.countriesRepository.countAll();
            const lastRefreshed = yield this.countriesRepository.getLastRefreshed();
            return {
                total_countries: totalCountries,
                last_refreshed: lastRefreshed,
            };
        });
    }
    /**
     * GET /countries/image
     */
    getSummaryImage() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const imagePath = path_1.default.resolve("cache", "summary.png");
                yield promises_1.default.access(imagePath); // ensure exists
                const imageBuffer = yield promises_1.default.readFile(imagePath);
                logger_1.default.info("Serving summary image.");
                return imageBuffer;
            }
            catch (_a) {
                throw new appError_1.default("Summary image not found. Run /countries/refresh to generate it.", 404, errorTypes_1.default.NOT_FOUND);
            }
        });
    }
    getCountries(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { region, currency, sort } = query;
            const filters = {};
            if (region)
                filters.region = region;
            if (currency)
                filters.currency = currency;
            return this.countriesRepository.findAll(filters, sort);
        });
    }
    /**
     * 🖼️ Generate Summary Image (Async, fs/promises)
     */
    generateSummaryImage(countries) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const canvas = (0, canvas_1.createCanvas)(800, 600);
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
                ctx.fillText(`${country.name} - ${(_a = country.estimated_gdp) === null || _a === void 0 ? void 0 : _a.toFixed(2)}`, 100, y);
                y += 30;
            }
            const lastRefreshed = new Date().toLocaleString();
            ctx.font = "18px Arial";
            ctx.fillText(`Last Refreshed: ${lastRefreshed}`, 80, 420);
            // Ensure cache directory exists
            const dir = path_1.default.join(process.cwd(), "cache");
            try {
                yield promises_1.default.access(dir);
            }
            catch (_b) {
                yield promises_1.default.mkdir(dir, { recursive: true });
            }
            // Write summary image asynchronously
            const outPath = path_1.default.join(dir, "summary.png");
            const buffer = canvas.toBuffer("image/png");
            yield promises_1.default.writeFile(outPath, buffer);
            logger_1.default.info(`Summary image saved to ${outPath}`);
        });
    }
};
CountriesService = __decorate([
    (0, tsyringe_1.injectable)(),
    __metadata("design:paramtypes", [countriesRepo_1.default,
        db_1.default])
], CountriesService);
exports.default = CountriesService;
