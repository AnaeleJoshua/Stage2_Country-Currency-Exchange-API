import { Response } from 'express';

const successResponse = (
  res: Response,
  statusCode: number,
  data?: Record<string, any>,
) => {
  return res.status(statusCode).json({
    data,
  });
};
export default successResponse;
