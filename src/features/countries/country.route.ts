import express from 'express';
import CountriesController from './country.controller';
import { container } from 'tsyringe';

const router = express.Router();
const countroller = container.resolve(CountriesController);

router.post('/refresh', countroller.countryRefresh);
router.get('/image', countroller.getSummaryImage);

router.get('/', countroller.getAllCountries);
router.get('/:name', countroller.getCountryByName);
router.delete('/:name', countroller.deleteCountryByName); 

export default router;
