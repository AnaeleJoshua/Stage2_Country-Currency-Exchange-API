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
    }
};
CountryController = __decorate([
    (0, tsyringe_1.injectable)(),
    __metadata("design:paramtypes", [country_service_1.default])
], CountryController);
exports.default = CountryController;
