"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const errorTypes_1 = __importDefault(require("../../shared/constants/errorTypes"));
const logger_1 = __importDefault(require("../../config/logger"));
const errorHandler = (err, req, res, next) => {
    var _a;
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Something went wrong';
    let errorType = err.errorType || errorTypes_1.default.SERVER_ERROR;
    if (err.name === 'PrismaClientKnownRequestError') {
        if (err.code === 'P2002') {
            statusCode = 409;
            errorType = errorTypes_1.default.DUPLICATE;
            const duplicateField = (_a = err.meta) === null || _a === void 0 ? void 0 : _a.target[0];
            switch (duplicateField) {
                case 'email':
                    message = 'Email already used';
                    break;
                case 'phone':
                    message = 'Phone number already used';
                    break;
                default:
                    message = 'Duplicate value for a unique field.';
                    break;
            }
        }
    }
    logger_1.default.error(`${req.method} ${req.originalUrl} - ${err.message} ${err.stack}`);
    res.status(statusCode).json({
        success: false,
        error: {
            message,
            errorType,
        },
    });
};
exports.default = errorHandler;
