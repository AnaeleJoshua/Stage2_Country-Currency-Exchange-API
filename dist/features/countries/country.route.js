"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const country_controller_1 = __importDefault(require("./country.controller"));
const tsyringe_1 = require("tsyringe");
const router = express_1.default.Router();
const countroller = tsyringe_1.container.resolve(country_controller_1.default);
router.post('/refresh', countroller.countryRefresh);
router.get('/image', countroller.getSummaryImage);
router.get('/', countroller.getAllCountries);
router.get('/:name', countroller.getCountryByName);
router.delete('/:name', countroller.deleteCountryByName);
exports.default = router;
