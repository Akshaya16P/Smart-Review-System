import seedDatabase from './index.js';

(async () => {
  try {
    await seedDatabase();
    console.log('Seeder finished.');
    process.exit(0);
  } catch (err) {
    console.error('Seeder failed:', err);
    process.exit(1);
  }
})();
