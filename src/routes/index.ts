import router1 from "../features/countries/country.route";
import express from 'express';
import CountriesController from '../features/countries/country.controller';
import { container } from 'tsyringe';

const router = express.Router();
const countroller = container.resolve(CountriesController);

router.get('/status', countroller.getStatus);
router.use('/countries',router1)
export default router;