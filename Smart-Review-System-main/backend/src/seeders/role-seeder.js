import User from '../models/user-model.js';
import connectDB from '../config/db.js';
import config from '../config/index.js';

const seedAdmin = async () => {
  try {
    await connectDB(config.mongoUri);
    
    const adminExists = await User.findOne({ role: 'SUPER_ADMIN' });
    if (!adminExists) {
      const superAdmin = new User({
        name: 'Super Administrator',
        email: 'superadmin@aditya.edu',
        password: 'Admin@123', // Will be hashed by pre-save hook
        role: 'SUPER_ADMIN',
        is_active: true
      });
      await superAdmin.save();
      console.log('✅ Super Admin seeded successfully');
    } else {
      console.log('ℹ️ Super Admin already exists');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
