"use strict";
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
exports.makeApiCalls = makeApiCalls;
const axios_1 = __importDefault(require("axios"));
const logger_1 = __importDefault(require("../../config/logger"));
/**
 * Makes an API call to a given URL with a timeout.
 * @param apiLink - The API endpoint URL.
 * @param timeout - Timeout duration in milliseconds.
 * @returns The API response data or null if an error occurs.
 */
function makeApiCalls(apiLink_1) {
    return __awaiter(this, arguments, void 0, function* (apiLink, timeout = 10000) {
        try {
            const response = yield axios_1.default.get(apiLink, { timeout });
            logger_1.default.info(`✅ Successfully fetched data from: ${apiLink}`);
            logger_1.default.info(`Response data: ${JSON.stringify(response.data).substring(0, 500)}...`); // Log first 500 chars
            return response.data;
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                logger_1.default.error(`❌ API call failed: ${apiLink} | ${error.message}`);
                if (error.response) {
                    logger_1.default.error(`Response status: ${error.response.status}`);
                }
            }
            else {
                logger_1.default.error(`Unexpected error during API call: ${error}`);
            }
            return null;
        }
    });
}
