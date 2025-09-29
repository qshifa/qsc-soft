require('ts-node/register');
const migrate = require('./src/migrate').default;

async function runMigration() {
  try {
    await migrate();
    console.log('Migration script finished.');
    process.exit(0);
  } catch (error) {
    console.error('Migration script failed:', error);
    process.exit(1);
  }
}

runMigration();
