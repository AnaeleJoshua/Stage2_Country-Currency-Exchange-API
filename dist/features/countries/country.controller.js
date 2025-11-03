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
const apiResponse_1 = __importDefault(require("../../shared/utils/apiResponse"));
const tsyringe_1 = require("tsyringe");
const country_service_1 = __importDefault(require("./country.service"));
const logger_1 = __importDefault(require("../../config/logger"));
const appError_1 = __importDefault(require("../../shared/utils/appError"));
const errorTypes_1 = __importDefault(require("../../shared/constants/errorTypes"));
let CountryController = class CountryController {
    constructor(countryService) {
        this.countryService = countryService;
        this.countryRefresh = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.countryService.refreshCountries();
                logger_1.default.info('Country and exchange data cached successfully');
                (0, apiResponse_1.default)(res, 201);
            }
            catch (err) {
                next(err);
            }
        });
        this.getAllCountries = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const countries = yield this.countryService.getCountries(req.query);
                return res.status(200).json({
                    success: true,
                    count: countries.length,
                    data: countries,
                });
            }
            catch (error) {
                logger_1.default.error('Error fetching countries:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Internal server error',
                });
            }
        });
        /**
         * GET /countries/:name
         * Retrieve a single country by name
         */
        this.getCountryByName = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const { name } = req.params;
                if (!name)
                    throw new appError_1.default(errorTypes_1.default.VALIDATION_ERROR, 401, "Country name is required.");
                const country = yield this.countryService.getCountryByName(name);
                return res.status(200).json({
                    status: "success",
                    data: country,
                });
            }
            catch (error) {
                logger_1.default.error(`Error in getCountryByName: ${error.message}`);
                return res.status(404).json({
                    error: "Country not found",
                    message: error.message,
                });
            }
        });
        /**
         * DELETE /countries/:name
         * Delete a country by name
         */
        this.deleteCountryByName = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const { name } = req.params;
                if (!name)
                    throw new appError_1.default(errorTypes_1.default.VALIDATION_ERROR, 401, "Country name is required.");
                const result = yield this.countryService.deleteCountryByName(name);
                return res.status(200).json({
                    status: "success",
                    message: result.message,
                });
            }
            catch (error) {
                logger_1.default.error(`Error in deleteCountryByName: ${error.message}`);
                next(error);
            }
        });
        /**
         * GET /status
         * Get total countries and last refresh timestamp
         */
        this.getStatus = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const status = yield this.countryService.getStatus();
                return res.status(200).json({
                    status: "success",
                    data: status,
                });
            }
            catch (error) {
                logger_1.default.error(`Error in getStatus: ${error.message}`);
                next(error);
            }
        });
        /**
         * GET /countries/image
         * Serve the summary image (cache/summary.png)
         */
        this.getSummaryImage = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const imageBuffer = yield this.countryService.getSummaryImage();
                res.setHeader("Content-Type", "image/png");
                res.status(200).send(imageBuffer);
            }
            catch (error) {
                logger_1.default.error(`Error in getSummaryImage: ${error.message}`);
                next(error);
            }
        });
    }
};
CountryController = __decorate([
    (0, tsyringe_1.injectable)(),
    __metadata("design:paramtypes", [country_service_1.default])
], CountryController);
exports.default = CountryController;
