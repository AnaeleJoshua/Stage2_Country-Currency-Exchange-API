import { Request, Response, NextFunction } from 'express';
import successResponse from '../../shared/utils/apiResponse';
import { injectable } from 'tsyringe';
import CountryService from './country.service';
import logger from '../../config/logger';
import AppError from '../../shared/utils/appError';
import ErrorTypes from '../../shared/constants/errorTypes';

@injectable()
class CountryController {
  constructor(private readonly countryService: CountryService) {}

  countryRefresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.countryService.refreshCountries();
      logger.info('Country and exchange data cached successfully');
      successResponse(res, 201);
    } catch (err) {
      next(err);
    }
  };

  getAllCountries = async (req: Request, res: Response) => {
    try {
      const countries = await this.countryService.getCountries(req.query);
      return res.status(200).json({
        success: true,
        count: countries.length,
        data: countries,
      });
    } catch (error: any) {
      logger.error('Error fetching countries:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
  /**
   * GET /countries/:name
   * Retrieve a single country by name
   */
  getCountryByName = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = req.params;

      if (!name) throw new AppError(ErrorTypes.VALIDATION_ERROR,401,"Country name is required.");

      const country = await this.countryService.getCountryByName(name);
      return res.status(200).json({
        status: "success",
        data: country,
      });
    } catch (error) {
      logger.error(`Error in getCountryByName: ${(error as Error).message}`);
      return res.status(404).json({
        error: "Country not found",
        message: (error as Error).message,
      });
    }
  };

  /**
   * DELETE /countries/:name
   * Delete a country by name
   */
  deleteCountryByName = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = req.params;

      if (!name) throw new AppError(ErrorTypes.VALIDATION_ERROR,401,"Country name is required.");

      const result = await this.countryService.deleteCountryByName(name);
      return res.status(200).json({
        status: "success",
        message: result.message,
      });
    } catch (error) {
      logger.error(`Error in deleteCountryByName: ${(error as Error).message}`);
      next(error);
    }
  };

  /**
   * GET /status
   * Get total countries and last refresh timestamp
   */
  getStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = await this.countryService.getStatus();
      return res.status(200).json({
        status: "success",
        data: status,
      });
    } catch (error) {
      logger.error(`Error in getStatus: ${(error as Error).message}`);
      next(error);
    }
  };

  /**
   * GET /countries/image
   * Serve the summary image (cache/summary.png)
   */
  getSummaryImage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const imageBuffer = await this.countryService.getSummaryImage();

      res.setHeader("Content-Type", "image/png");
      res.status(200).send(imageBuffer);
    } catch (error) {
      logger.error(`Error in getSummaryImage: ${(error as Error).message}`);
      next(error);
    }
  };
}

export default CountryController;
