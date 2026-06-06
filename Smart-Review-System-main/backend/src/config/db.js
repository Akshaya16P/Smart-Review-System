import mongoose from 'mongoose';

/**
 * Database Connection Utility
 * Mandatory connection for production environments.
 */
const connectDB = async (uri) => {
  try {
    const conn = await mongoose.connect(uri, { 
      serverSelectionTimeoutMS: 5000,
      autoIndex: true 
    });
    console.log(`\n  ✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\n  ❌ Database connection failed: ${error.message}`);
    throw error; // Rethrow to prevent server from starting without DB
  }
};

export default connectDB;
