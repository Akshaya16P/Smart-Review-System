import seedAllDemoData from './complete-seed.js';

export default async function seedDatabase() {
  try {
    // Delegate to the complete seeder which is idempotent and comprehensive
    await seedAllDemoData();
  } catch (error) {
    console.error('  ❌ Seeding failed:', error.message);
  }
}
