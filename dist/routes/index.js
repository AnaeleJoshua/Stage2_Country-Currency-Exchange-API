"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const country_route_1 = __importDefault(require("../features/countries/country.route"));
const express_1 = __importDefault(require("express"));
const country_controller_1 = __importDefault(require("../features/countries/country.controller"));
const tsyringe_1 = require("tsyringe");
const router = express_1.default.Router();
const countroller = tsyringe_1.container.resolve(country_controller_1.default);
router.get('/status', countroller.getStatus);
router.use('/countries', country_route_1.default);
exports.default = router;
