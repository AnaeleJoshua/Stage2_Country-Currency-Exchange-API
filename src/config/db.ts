import { singleton } from 'tsyringe';
import { PrismaClient } from '../../prisma/generated/prisma';

@singleton()
class Database extends PrismaClient {
  constructor() {
    super({
      transactionOptions: {
        maxWait: 5000, // default: 2000
        timeout: 10000, // default: 5000
      },
    });
  }
  async connect() {
    try {
      await super.$connect();
      console.log('Database connected successfully.');
    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }
}

export default Database;
