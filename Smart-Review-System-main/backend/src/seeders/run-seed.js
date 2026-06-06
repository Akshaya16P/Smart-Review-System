import seedDatabase from './index.js';
import connectDB from '../config/db.js';
import config from '../config/index.js';
import mongoose from 'mongoose';

(async () => {
  try {
    await connectDB(config.mongoUri);
    await seedDatabase();
    console.log('Seeder finished.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seeder failed:', err);
    process.exit(1);
  }
})();
