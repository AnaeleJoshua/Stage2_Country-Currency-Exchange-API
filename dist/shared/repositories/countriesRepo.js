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
const db_1 = __importDefault(require("../../config/db"));
const logger_1 = __importDefault(require("../../config/logger"));
let CountriesRepository = class CountriesRepository {
    constructor(db) {
        this.db = db;
    }
    // async findById(id: number) {
    //   return await this.db.country.findUnique({
    //     where: { id },
    //   });
    // }
    countryUpsert(c, txn) {
        return __awaiter(this, void 0, void 0, function* () {
            const dbClient = txn || this.db;
            return yield dbClient.country.upsert({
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
        });
    }
    findAll(filters, sort) {
        return __awaiter(this, void 0, void 0, function* () {
            const where = {};
            if (filters.region)
                where.region = filters.region;
            if (filters.currency)
                where.currency_code = filters.currency;
            let orderBy;
            if (sort) {
                const [fieldRaw, directionRaw] = sort.split('_');
                const field = fieldRaw === null || fieldRaw === void 0 ? void 0 : fieldRaw.trim();
                const direction = (directionRaw === null || directionRaw === void 0 ? void 0 : directionRaw.toLowerCase()) === 'desc' ? 'desc' : 'asc';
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
            return yield this.db.country.findMany({
                where,
                orderBy,
            });
        });
    }
    /**
     * Find a country by name (case-insensitive)
     */
    findByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const country = yield this.db.country.findFirst({
                    where: {
                        name: {
                            equals: name.toLowerCase(),
                        },
                    },
                });
                return country;
            }
            catch (error) {
                logger_1.default.error(`Error finding country '${name}': ${error.message}`);
                throw error;
            }
        });
    }
    /**
     * Delete a country record by name (case-insensitive)
     */
    deleteByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const deleted = yield this.db.country.deleteMany({
                    where: {
                        name: {
                            equals: name.toLowerCase(),
                        },
                    },
                });
                return deleted.count; // returns how many were deleted
            }
            catch (error) {
                logger_1.default.error(`Error deleting country '${name}': ${error.message}`);
                throw error;
            }
        });
    }
    /**
     * Count total number of countries in the database
     */
    countAll() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const count = yield this.db.country.count();
                return count;
            }
            catch (error) {
                logger_1.default.error(`Error counting countries: ${error.message}`);
                throw error;
            }
        });
    }
    /**
     * Get the timestamp of the last refresh
     * Assumes all countries share the same `last_refreshed` timestamp (set during refresh)
     */
    getLastRefreshed() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const record = yield this.db.country.findFirst({
                    select: { last_refreshed_at: true },
                    orderBy: { last_refreshed_at: "desc" },
                });
                return (record === null || record === void 0 ? void 0 : record.last_refreshed_at) || null;
            }
            catch (error) {
                logger_1.default.error(`Error fetching last refresh timestamp: ${error.message}`);
                throw error;
            }
        });
    }
};
CountriesRepository = __decorate([
    (0, tsyringe_1.singleton)(),
    __metadata("design:paramtypes", [db_1.default])
], CountriesRepository);
exports.default = CountriesRepository;
