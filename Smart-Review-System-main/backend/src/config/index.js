import { readFileSync } from 'fs';
import { randomBytes } from 'crypto';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env manually (no dotenv dependency)
try {
  const envPath = join(__dirname, '..', '..', '.env');
  const envContent = readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  });
} catch { }

const devFallbackSecret = () => randomBytes(32).toString('hex');
const defaultCorsOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  jwt: {
    secret: process.env.JWT_SECRET || devFallbackSecret(),
    refreshSecret: process.env.JWT_REFRESH_SECRET || devFallbackSecret(),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  corsOrigin: Array.from(new Set((process.env.CORS_ORIGIN || defaultCorsOrigins.join(',')).split(',').map((origin) => origin.trim()).filter(Boolean))),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-review',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'
};

export default config;
