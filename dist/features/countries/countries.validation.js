"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.countriesRefreshSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.countriesRefreshSchema = joi_1.default.object({
    name: joi_1.default.string().required(),
    capital: joi_1.default.string().optional(),
    region: joi_1.default.string().optional(),
    population: joi_1.default.number().required(),
    currency_code: joi_1.default.string().required(),
    exchange_rate: joi_1.default.number().required(),
    estimated_gdp: joi_1.default.number().required(),
    flag_url: joi_1.default.string().uri().optional(),
});
