import express, { ErrorRequestHandler } from 'express';
import routes from './routes/index';
import CountriesController from './features/countries/country.controller';
// import errorHandler from './shared/middlewares/errorHandler';

const app = express();
app.use(express.json());

// route

app.use('/', routes);


// error handler
// app.use(errorHandler as ErrorRequestHandler);

export default app;
