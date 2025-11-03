import axios, { AxiosResponse } from 'axios';
import logger from '../../config/logger';

/**
 * Makes an API call to a given URL with a timeout.
 * @param apiLink - The API endpoint URL.
 * @param timeout - Timeout duration in milliseconds.
 * @returns The API response data or null if an error occurs.
 */
export async function makeApiCalls<T = any>(
  apiLink: string,
  timeout = 10000,
): Promise<T | null> {
  try {
    const response: AxiosResponse<T> = await axios.get(apiLink, { timeout });
    logger.info(`✅ Successfully fetched data from: ${apiLink}`);
    logger.info(
      `Response data: ${JSON.stringify(response.data).substring(0, 500)}...`,
    ); // Log first 500 chars
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      logger.error(`❌ API call failed: ${apiLink} | ${error.message}`);
      if (error.response) {
        logger.error(`Response status: ${error.response.status}`);
      }
    } else {
      logger.error(`Unexpected error during API call: ${error}`);
    }
    return null;
  }
}
