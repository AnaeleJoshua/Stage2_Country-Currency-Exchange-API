"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NODE_ENV = exports.EXCHANGE_API_URL = exports.COUNTRY_API_URL = exports.DATABASE_URL = exports.PORT = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.PORT = process.env.PORT || 3000;
exports.DATABASE_URL = process.env.DATABASE_URL || '';
exports.COUNTRY_API_URL = process.env.COUNTRY_API_URL || '';
exports.EXCHANGE_API_URL = process.env.EXCHANGE_API_URL || '';
exports.NODE_ENV = process.env.NODE_ENV || 'development';
