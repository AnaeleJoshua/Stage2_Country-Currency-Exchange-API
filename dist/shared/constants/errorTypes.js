"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ErrorTypes = {
    BAD_REQUEST: 'Bad Request',
    UNAUTHORIZED: 'UnauthorizedError',
    FORBIDDEN: 'ForbiddenError',
    NOT_FOUND: 'NotFoundError',
    DUPLICATE: 'DuplicateError',
    SERVER_ERROR: 'ServerError',
    VALIDATION_ERROR: 'ValidationError',
    AUTHENTICATION_ERROR: 'AuthenticationError',
    EXTERNAL_API_ERROR: 'ExternalApiError',
    DATABASE_ERROR: 'DatabaseError',
};
exports.default = ErrorTypes;
