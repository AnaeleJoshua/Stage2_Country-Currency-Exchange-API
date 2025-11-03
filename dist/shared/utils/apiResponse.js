"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const successResponse = (res, statusCode, data) => {
    return res.status(statusCode).json({
        data,
    });
};
exports.default = successResponse;
