"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = require("winston");
const env_js_1 = require("./env.js"); // or use process.env.NODE_ENV if you prefer
const { combine, timestamp, printf, colorize, json, errors } = winston_1.format;
// --- Define a readable format for development ---
const devFormat = combine(colorize(), // adds color to levels (info, warn, error)
timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), printf(({ level, message, timestamp, stack }) => {
    return `[${timestamp}] ${level}: ${stack || message}`;
}));
// --- Define a structured format for production ---
const prodFormat = combine(timestamp(), errors({ stack: true }), // include stack traces
json());
const logger = (0, winston_1.createLogger)({
    level: 'info',
    format: env_js_1.NODE_ENV === 'production' ? prodFormat : devFormat,
    defaultMeta: { service: 'app-service' },
    transports: [
        // Save errors separately
        new winston_1.transports.File({ filename: 'logs/error.log', level: 'error' }),
        // Save all logs
        new winston_1.transports.File({ filename: 'logs/combined.log' }),
    ],
});
// --- Only log to console in development ---
if (env_js_1.NODE_ENV !== 'production') {
    logger.add(new winston_1.transports.Console({
        format: devFormat,
    }));
}
exports.default = logger;
