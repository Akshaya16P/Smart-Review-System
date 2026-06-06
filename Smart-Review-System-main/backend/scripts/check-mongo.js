import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is not set in backend/.env');
  process.exit(1);
}

console.log('Attempting to connect to MongoDB...');

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('✅ Connected to MongoDB successfully');
  await mongoose.disconnect();
  process.exit(0);
} catch (err) {
  console.error('❌ Connection error:');
  console.error(err && err.message ? err.message : err);
  process.exit(2);
}
