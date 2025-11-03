"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const index_1 = __importDefault(require("./routes/index"));
// import errorHandler from './shared/middlewares/errorHandler';
const app = (0, express_1.default)();
app.use(express_1.default.json());
// route
app.use('/', index_1.default);
// error handler
// app.use(errorHandler as ErrorRequestHandler);
exports.default = app;
