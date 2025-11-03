import { createLogger, format, transports } from 'winston';
import { NODE_ENV } from './env.js'; // or use process.env.NODE_ENV if you prefer

const { combine, timestamp, printf, colorize, json, errors } = format;

// --- Define a readable format for development ---
const devFormat = combine(
  colorize(), // adds color to levels (info, warn, error)
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  printf(({ level, message, timestamp, stack }) => {
    return `[${timestamp}] ${level}: ${stack || message}`;
  }),
);

// --- Define a structured format for production ---
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }), // include stack traces
  json(),
);

const logger = createLogger({
  level: 'info',
  format: NODE_ENV === 'production' ? prodFormat : devFormat,
  defaultMeta: { service: 'app-service' },
  transports: [
    // Save errors separately
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    // Save all logs
    new transports.File({ filename: 'logs/combined.log' }),
  ],
});

// --- Only log to console in development ---
if (NODE_ENV !== 'production') {
  logger.add(
    new transports.Console({
      format: devFormat,
    }),
  );
}

export default logger;
