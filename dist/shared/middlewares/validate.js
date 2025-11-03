"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const appError_1 = __importDefault(require("../utils/appError"));
const errorTypes_1 = __importDefault(require("../constants/errorTypes"));
const validateRequest = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error)
        throw new appError_1.default(error.message, 400, errorTypes_1.default.VALIDATION_ERROR);
    req.body = value;
    next();
};
exports.default = validateRequest;
