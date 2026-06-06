import mongoose from 'mongoose';
import config from './src/config/index.js';

async function checkConnection() {
  console.log('🔗 Connecting to Production MongoDB Atlas...');
  console.log(`📍 URI: ${config.mongoUri.split('@')[1]} (Redacted)`);
  
  try {
    await mongoose.connect(config.mongoUri);
    console.log('✅ Connection Successful!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection Failed:', error.message);
    process.exit(1);
  }
}

checkConnection();
